import { createClient } from '@supabase/supabase-js';

interface ApiReq {
  query?: { id?: string };
}

interface ApiRes {
  status: (code: number) => { json: (data: unknown) => void };
}

export default async function handler(req: ApiReq, res: ApiRes) {
  const id = req.query?.id;
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Missing report ID' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return res.status(503).json({ error: 'Database not configured' });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  const { data, error } = await supabase
    .from('reports')
    .select('id, role, spend_band, workload_json, report_json, created_at')
    .eq('id', id)
    .single();

  if (error || !data) {
    return res.status(404).json({ error: 'Report not found' });
  }

  return res.status(200).json({
    id: data.id,
    role: data.role,
    spendBand: data.spend_band,
    workload: data.workload_json,
    report: data.report_json,
    createdAt: data.created_at,
  });
}