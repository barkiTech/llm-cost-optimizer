import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

interface ApiReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

interface ApiRes {
  status: (code: number) => { json: (data: unknown) => void };
}

const LeadSchema = z.object({
  email: z.string().email().max(200),
  companyName: z.string().max(120).optional().default(''),
  role: z.string().max(100).optional().default(''),
  spendBand: z.string().max(60).optional().default(''),
  workload: z.unknown(),
  report: z.unknown(),
});

const ipSaves = new Map<string, { count: number; resetAt: number }>();

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const ip = Array.isArray(forwarded)
    ? forwarded[0]
    : forwarded?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';

  const now = Date.now();
  const record = ipSaves.get(ip);
  if (record && now < record.resetAt) {
    if (record.count >= 5) {
      return res.status(429).json({ error: 'Too many report submissions. Try again later.' });
    }
    record.count += 1;
  } else {
    ipSaves.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
  }

  const parsed = LeadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return res.status(503).json({ error: 'Database not configured yet.' });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const { email, companyName, role, spendBand, workload, report } = parsed.data;

  const { data, error } = await supabase
    .from('reports')
    .insert({
      email,
      company_name: companyName || null,
      role: role || null,
      spend_band: spendBand || null,
      workload_json: workload,
      report_json: report,
    })
    .select('id')
    .single();

  if (error || !data) {
    console.error('Supabase insert error:', error);
    return res.status(500).json({
      error: `Failed to save report: ${error?.message || 'No data returned'}`,
    });
  }

  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:5173';
  const isLocal = String(host).includes('localhost');
  const baseUrl = isLocal
    ? `http://${host}`
    : process.env.PUBLIC_SITE_URL || 'https://llm-cost-optimizer-xi.vercel.app';
  const shareUrl = `${baseUrl}/report/${data.id}`;

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || 'Meterline <onboarding@resend.dev>',
        to: [email],
        subject: 'Your Meterline LLM Cost Optimization Report',
        html: `<p>Your LLM cost breakdown is ready.</p><p><a href="${shareUrl}">View and share your report</a></p>`,
      }),
    }).catch(() => {});
  }

  return res.status(200).json({ id: data.id, shareUrl });
}