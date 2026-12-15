import { createClient } from '@supabase/supabase-js';

interface ApiReq {
  query?: { id?: string };
  headers: Record<string, string | string[] | undefined>;
}

interface ApiRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { send: (body: string) => void };
}

export default async function handler(req: ApiReq, res: ApiRes) {
  const id = String(req.query?.id || '');
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:5173';
  const proto = String(host).includes('localhost') ? 'http' : 'https';
  const origin = `${proto}://${host}`;

  let annualText = '$0';
  let monthlyText = '$0';

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && supabaseKey && id) {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data } = await supabase
      .from('reports')
      .select('report_json')
      .eq('id', id)
      .single();

    const rep = data?.report_json as {
      totalAnnualSavings?: number;
      totalMonthlySavings?: number;
    } | null;
    if (rep?.totalAnnualSavings !== undefined) {
      annualText = `$${Math.round(rep.totalAnnualSavings).toLocaleString('en-US')}`;
      monthlyText = `$${Math.round(rep.totalMonthlySavings || 0).toLocaleString('en-US')}`;
    }
  }

  const ogImageUrl = `${origin}/api/og?annual=${encodeURIComponent(annualText)}&monthly=${encodeURIComponent(monthlyText)}`;
  const metaTags = `
    <title>Saved ${annualText}/yr on LLM APIs — Meterline Cost Optimizer</title>
    <meta property="og:title" content="Potential LLM Savings: ${annualText}/year" />
    <meta property="og:description" content="Cut monthly AI API spend by ${monthlyText}/mo using smart model routing, prompt caching, and batch pricing." />
    <meta property="og:image" content="${ogImageUrl}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Potential LLM Savings: ${annualText}/year" />
    <meta name="twitter:description" content="Cut monthly AI API spend by ${monthlyText}/mo." />
    <meta name="twitter:image" content="${ogImageUrl}" />
  `;

  try {
    const htmlRes = await fetch(`${origin}/index.html`);
    let html = await htmlRes.text();
    html = html.replace('</head>', `${metaTags}</head>`);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(`<!doctype html><html><head>${metaTags}</head><body><p>Loading report...</p></body></html>`);
  }
}