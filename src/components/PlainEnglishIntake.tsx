import { useState } from 'react';
import { Sparkles, AlertCircle, Check } from 'lucide-react';
import { MODELS } from '../data/models';
import type { WorkloadLine } from '../lib/costEngine';
import type { ParsedWorkloadLine } from '../lib/intakeSchema';

interface PlainEnglishIntakeProps {
  onApplyWorkloads: (lines: WorkloadLine[]) => void;
}

const EXAMPLE_PROMPT =
  'We run a support bot on GPT-4-class models, about 40k chats a month with a long system prompt, and a nightly job on Claude Sonnet that classifies 200k tickets.';

export function PlainEnglishIntake({ onApplyWorkloads }: PlainEnglishIntakeProps) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<ParsedWorkloadLine[] | null>(null);

  const handleExtract = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    setDrafts(null);

    try {
      const res = await fetch('/api/parse-workload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.workloads) {
        setError(
          data?.error ||
            'AI intake is unavailable right now. Please fill in your workload manually below.'
        );
        return;
      }

      setDrafts(data.workloads);
    } catch {
      setError(
        'Could not reach the AI intake service. Falling back to the manual form below.'
      );
    } finally {
      setLoading(false);
    }
  };

  const updateDraft = (idx: number, patch: Partial<ParsedWorkloadLine>) => {
    if (!drafts) return;
    setDrafts(drafts.map((d, i) => (i === idx ? { ...d, ...patch } : d)));
  };

  const confirmAndCalculate = () => {
    if (!drafts) return;
    const confirmed: WorkloadLine[] = drafts.map((d) => ({
      id: crypto.randomUUID(),
      name: d.name,
      currentModelId: d.currentModelId,
      monthlyRequests: d.monthlyRequests,
      avgInputTokens: d.avgInputTokens,
      avgOutputTokens: d.avgOutputTokens,
      taskType: d.taskType,
      qualityRequirement: d.qualityRequirement,
      repeatedPrefixShare: d.repeatedPrefixShare,
      asyncShare: d.asyncShare,
    }));
    onApplyWorkloads(confirmed);
    setDrafts(null);
  };

  const isInferred = (draft: ParsedWorkloadLine, field: string) =>
    draft.inferredFields.includes(field);

  return (
    <section
      aria-label="Plain-English Workload Intake"
      className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="inline-flex items-center gap-1.5 text-base font-semibold text-slate-900">
            <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            Describe Your Workload in Plain English
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Don&apos;t know your exact token counts? Describe your setup and we&apos;ll extract the fields for you to review.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setText(EXAMPLE_PROMPT)}
          className="self-start text-xs font-medium text-indigo-700 underline hover:text-indigo-900"
        >
          Fill example
        </button>
      </div>

      <div className="space-y-2">
        <label htmlFor="plain-english-input" className="sr-only">
          Describe your LLM workload
        </label>
        <textarea
          id="plain-english-input"
          rows={3}
          maxLength={1500}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={EXAMPLE_PROMPT}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">{text.length} / 1,500 chars</span>
          <button
            type="button"
            onClick={handleExtract}
            disabled={loading || !text.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Extracting...' : 'Extract Workload'}
          </button>
        </div>
      </div>

      {/* Fallback Banner */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Review & Edit Extracted Fields Before Calculating */}
      {drafts && (
        <div className="rounded-lg border border-indigo-300 bg-white p-4 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Review Extracted Fields Before Calculating
              </h3>
              <p className="text-xs text-slate-500">
                Fields tagged <span className="rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-800">Inferred</span> were estimated by AI—edit anything before applying.
              </p>
            </div>
          </div>

          {drafts.map((draft, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 p-3 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => updateDraft(idx, { name: e.target.value })}
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Model{' '}
                    {isInferred(draft, 'currentModelId') && (
                      <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <select
                    value={draft.currentModelId}
                    onChange={(e) =>
                      updateDraft(idx, {
                        currentModelId: e.target.value as ParsedWorkloadLine['currentModelId'],
                      })
                    }
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.provider} — {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Requests / Mo{' '}
                    {isInferred(draft, 'monthlyRequests') && (
                      <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    value={draft.monthlyRequests}
                    onChange={(e) =>
                      updateDraft(idx, { monthlyRequests: Number(e.target.value) })
                    }
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Avg Input Tokens{' '}
                    {isInferred(draft, 'avgInputTokens') && (
                      <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    value={draft.avgInputTokens}
                    onChange={(e) =>
                      updateDraft(idx, { avgInputTokens: Number(e.target.value) })
                    }
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Avg Output Tokens{' '}
                    {isInferred(draft, 'avgOutputTokens') && (
                      <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    value={draft.avgOutputTokens}
                    onChange={(e) =>
                      updateDraft(idx, { avgOutputTokens: Number(e.target.value) })
                    }
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Prefix Cache %{' '}
                    {isInferred(draft, 'repeatedPrefixShare') && (
                      <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={95}
                    value={Math.round(draft.repeatedPrefixShare * 100)}
                    onChange={(e) =>
                      updateDraft(idx, {
                        repeatedPrefixShare: Number(e.target.value) / 100,
                      })
                    }
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDrafts(null)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmAndCalculate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Confirm & Calculate Savings
            </button>
          </div>
        </div>
      )}
    </section>
  );
}