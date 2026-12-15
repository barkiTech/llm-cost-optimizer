import { useState } from 'react';
import { Mail, Share2, Check, Copy } from 'lucide-react';
import type { WorkloadLine, TotalReport } from '../lib/costEngine';

interface SaveReportFormProps {
  lines: WorkloadLine[];
  report: TotalReport;
}

export function SaveReportForm({ lines, report }: SaveReportFormProps) {
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [spendBand, setSpendBand] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSaving(true);
    setError(null);

    try {
      const res = await fetch('/api/save-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          companyName,
          role,
          spendBand,
          workload: lines,
          report,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.shareUrl) {
        setError(data?.error || 'Could not save report right now.');
        return;
      }
      setShareUrl(data.shareUrl);
    } catch {
      setError('Network error while saving your report.');
    } finally {
      setSaving(false);
    }
  };

  const copyLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="save-report"
      aria-label="Save and Share Report"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Email & Share This Breakdown
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Get a permanent link emailed to you. Your email and company name are automatically stripped from the public share URL.
        </p>
      </div>

      {!shareUrl ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-email" className="block text-xs font-medium text-slate-700 mb-1">
                Work Email *
              </label>
              <input
                id="lead-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="lead-company" className="block text-xs font-medium text-slate-700 mb-1">
                Company Name (optional, kept private)
              </label>
              <input
                id="lead-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Acme AI"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="lead-role" className="block text-xs font-medium text-slate-700 mb-1">
                Role (optional)
              </label>
              <select
                id="lead-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Select role...</option>
                <option value="Founder / CTO">Founder / CTO</option>
                <option value="Engineering Lead">Engineering Lead</option>
                <option value="Software / AI Engineer">Software / AI Engineer</option>
                <option value="Product Manager">Product Manager</option>
              </select>
            </div>

            <div>
              <label htmlFor="lead-spend" className="block text-xs font-medium text-slate-700 mb-1">
                Monthly LLM Spend Band (optional)
              </label>
              <select
                id="lead-spend"
                value={spendBand}
                onChange={(e) => setSpendBand(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Select monthly spend...</option>
                <option value="<$500/mo">&lt; $500 / mo</option>
                <option value="$500-$2,500/mo">$500 – $2,500 / mo</option>
                <option value="$2,500-$10,000/mo">$2,500 – $10,000 / mo</option>
                <option value="$10,000+/mo">$10,000+ / mo</option>
              </select>
            </div>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving Report...' : 'Email Report & Get Share Link'}
          </button>
        </form>
      ) : (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
            <Share2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            Report saved! Share your public link (email & company stripped):
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs text-slate-800"
            />
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}