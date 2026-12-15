import { ArrowRight, CheckCircle2, PhoneCall, Bell } from 'lucide-react';
import type { TotalReport } from '../lib/costEngine';

interface ResultsViewProps {
  report: TotalReport;
}

function fmt(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export function ResultsView({ report }: ResultsViewProps) {
  const {
    currentMonthlySpend,
    optimizedMonthlySpend,
    totalMonthlySavings,
    totalAnnualSavings,
    totalLevers,
    lines,
  } = report;

  const isHighSavings = totalMonthlySavings > 1000;
  const isAlreadyLean = totalMonthlySavings < 50;

  const leverItems = [
    { label: 'Model Downgrade', value: totalLevers.downgrade, color: 'bg-indigo-600' },
    { label: 'Smart Routing', value: totalLevers.routing, color: 'bg-sky-500' },
    { label: 'Prompt Caching', value: totalLevers.caching, color: 'bg-emerald-500' },
    { label: 'Batch Pricing (24h)', value: totalLevers.batch, color: 'bg-amber-500' },
    { label: 'Meterline Committed (20%)', value: totalLevers.meterline, color: 'bg-purple-600' },
  ];

  const maxLever = Math.max(...leverItems.map((l) => l.value), 1);

  return (
    <section aria-label="Cost Optimization Results" className="space-y-6">
      {/* Headline Numbers */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Current Monthly Spend
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {fmt(currentMonthlySpend)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Optimized Monthly Spend
          </p>
          <p className="mt-2 text-3xl font-bold text-indigo-600">
            {fmt(optimizedMonthlySpend)}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
            Potential Annual Savings
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            {fmt(totalAnnualSavings)}
          </p>
          <p className="mt-1 text-xs text-emerald-700">
            ({fmt(totalMonthlySavings)} / month)
          </p>
        </div>
      </div>

      {/* Conditional CTA Banner */}
      {isHighSavings && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl bg-slate-900 p-6 text-white shadow-md">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              High-Impact Savings Detected
            </p>
            <h3 className="mt-1 text-lg font-bold">
              Capture {fmt(totalAnnualSavings)}/year with Meterline
            </h3>
            <p className="mt-1 text-sm text-slate-300">
              Lock in 20% committed-capacity discounts and automated routing with zero code rewrites.
            </p>
          </div>
          <a
            href="#save-report"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400"
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            Book a Meterline Call
          </a>
        </div>
      )}

      {isAlreadyLean && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Your stack is already very lean!
              </h3>
              <p className="mt-0.5 text-sm text-slate-600">
                Switching models right now would save under $50/month. We won&apos;t invent fake savings—leave your email below and we&apos;ll notify you when providers drop prices for your stack.
              </p>
            </div>
          </div>
          <a
            href="#save-report"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            Price Drop Alerts
          </a>
        </div>
      )}

      {/* Lever Breakdown Chart (Lightweight Tailwind Bars) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900">
          Where Your Monthly Savings Come From
        </h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-4">
          Applied sequentially (Downgrade → Routing → Caching → Batch → Meterline) so savings are never double-counted.
        </p>
        <div className="space-y-3">
          {leverItems.map((item) => {
            const widthPct = Math.max(0, Math.min(100, (item.value / maxLever) * 100));
            return (
              <div key={item.label}>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <span>{item.label}</span>
                  <span className="font-semibold">{fmt(item.value)}/mo</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-Line Breakdown & Top 3 Options */}
      <div className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900">
          Per-Workload Breakdown
        </h3>
        {lines.map((line) => (
          <div
            key={line.lineId}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-semibold text-slate-900">{line.lineName}</h4>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                  <span>{line.currentModel.name}</span>
                  <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span className="font-semibold text-indigo-700">
                    {line.recommendedModel.name}
                  </span>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-slate-500">
                  {fmt(line.currentMonthlyCost)} → {fmt(line.optimizedMonthlyCost)}/mo
                </p>
                <p className="text-sm font-bold text-emerald-700">
                  Save {fmt(line.totalMonthlySavings)}/mo
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-700">{line.reason}</p>

            {/* Top 3 Model Options Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4 font-medium">Top Model Option</th>
                    <th className="py-2 pr-4 font-medium">Base Monthly Cost</th>
                    <th className="py-2 pr-4 font-medium">Quality Tier</th>
                    <th className="py-2 font-medium">Trade-off</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {line.topOptions.map((opt) => (
                    <tr key={opt.model.id}>
                      <td className="py-2 pr-4 font-medium text-slate-900">
                        {opt.model.provider} — {opt.model.name}
                      </td>
                      <td className="py-2 pr-4 text-slate-700">
                        {fmt(opt.monthlyCost)}
                      </td>
                      <td className="py-2 pr-4 text-slate-700">
                        Tier {opt.qualityTier} / 3
                      </td>
                      <td className="py-2 text-slate-600">{opt.tradeoff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}