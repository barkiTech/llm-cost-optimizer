import { Plus, Trash2 } from 'lucide-react';
import {
  MODELS,
  type TaskType,
  type QualityRequirement,
} from '../data/models';
import type { WorkloadLine } from '../lib/costEngine';

interface WorkloadFormProps {
  lines: WorkloadLine[];
  onChange: (lines: WorkloadLine[]) => void;
}

const TASK_LABELS: Record<TaskType, string> = {
  chat: 'Chat / Support Assistant',
  classification: 'Classification / Extraction',
  summarisation: 'Summarisation',
  code: 'Code Generation',
  rag: 'RAG / Q&A',
  agentic: 'Agentic / Multi-step',
};

const QUALITY_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: 'Must stay frontier',
  good_enough: 'Good enough is fine',
  cheapest_that_works: 'Cheapest that works',
};

export function createDefaultLine(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    name: 'New Workload',
    currentModelId: 'openai-flagship',
    monthlyRequests: 50_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 400,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 0.4,
    asyncShare: 0.2,
  };
}

export function WorkloadForm({ lines, onChange }: WorkloadFormProps) {
  const updateLine = (id: string, patch: Partial<WorkloadLine>) => {
    onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const addLine = () => {
    onChange([...lines, createDefaultLine()]);
  };

  const removeLine = (id: string) => {
    if (lines.length === 1) return;
    onChange(lines.filter((l) => l.id !== id));
  };

  return (
    <section aria-label="LLM Workload Configuration" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Your LLM Workloads ({lines.length})
        </h2>
        <button
          type="button"
          onClick={addLine}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Workload Line
        </button>
      </div>

      {lines.map((line, index) => (
        <div
          key={line.id}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
            <div className="flex-1">
              <label
                htmlFor={`name-${line.id}`}
                className="sr-only"
              >
                Workload Name
              </label>
              <input
                id={`name-${line.id}`}
                type="text"
                value={line.name}
                onChange={(e) => updateLine(line.id, { name: e.target.value })}
                placeholder={`Workload #${index + 1}`}
                className="w-full text-base font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-1"
              />
            </div>
            {lines.length > 1 && (
              <button
                type="button"
                onClick={() => removeLine(line.id)}
                aria-label={`Remove ${line.name}`}
                className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Current Model */}
            <div>
              <label
                htmlFor={`model-${line.id}`}
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Current Provider & Model
              </label>
              <select
                id={`model-${line.id}`}
                value={line.currentModelId}
                onChange={(e) =>
                  updateLine(line.id, { currentModelId: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.provider} — {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Task Type */}
            <div>
              <label
                htmlFor={`task-${line.id}`}
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Task Type
              </label>
              <select
                id={`task-${line.id}`}
                value={line.taskType}
                onChange={(e) =>
                  updateLine(line.id, { taskType: e.target.value as TaskType })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {(Object.keys(TASK_LABELS) as TaskType[]).map((key) => (
                  <option key={key} value={key}>
                    {TASK_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            {/* Quality Requirement */}
            <div>
              <label
                htmlFor={`quality-${line.id}`}
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Quality Requirement
              </label>
              <select
                id={`quality-${line.id}`}
                value={line.qualityRequirement}
                onChange={(e) =>
                  updateLine(line.id, {
                    qualityRequirement: e.target.value as QualityRequirement,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {(Object.keys(QUALITY_LABELS) as QualityRequirement[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {QUALITY_LABELS[key]}
                    </option>
                  )
                )}
              </select>
            </div>

            {/* Monthly Requests */}
            <div>
              <label
                htmlFor={`requests-${line.id}`}
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Requests / Month
              </label>
              <input
                id={`requests-${line.id}`}
                type="number"
                min={1}
                value={line.monthlyRequests}
                onChange={(e) =>
                  updateLine(line.id, {
                    monthlyRequests: Math.max(0, Number(e.target.value)),
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            {/* Avg Input Tokens */}
            <div>
              <label
                htmlFor={`input-${line.id}`}
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Avg Input Tokens / Request
              </label>
              <input
                id={`input-${line.id}`}
                type="number"
                min={1}
                value={line.avgInputTokens}
                onChange={(e) =>
                  updateLine(line.id, {
                    avgInputTokens: Math.max(0, Number(e.target.value)),
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            {/* Avg Output Tokens */}
            <div>
              <label
                htmlFor={`output-${line.id}`}
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Avg Output Tokens / Request
              </label>
              <input
                id={`output-${line.id}`}
                type="number"
                min={1}
                value={line.avgOutputTokens}
                onChange={(e) =>
                  updateLine(line.id, {
                    avgOutputTokens: Math.max(0, Number(e.target.value)),
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          {/* Sliders for Caching & Batching */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
            <div>
              <label
                htmlFor={`cache-${line.id}`}
                className="flex justify-between text-xs font-medium text-slate-600 mb-1"
              >
                <span>Repeated Prefix (System Prompt / Context)</span>
                <span className="font-semibold text-indigo-600">
                  {Math.round(line.repeatedPrefixShare * 100)}%
                </span>
              </label>
              <input
                id={`cache-${line.id}`}
                type="range"
                min={0}
                max={95}
                step={5}
                value={Math.round(line.repeatedPrefixShare * 100)}
                onChange={(e) =>
                  updateLine(line.id, {
                    repeatedPrefixShare: Number(e.target.value) / 100,
                  })
                }
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <label
                htmlFor={`batch-${line.id}`}
                className="flex justify-between text-xs font-medium text-slate-600 mb-1"
              >
                <span>Can Wait 24h (Batchable Traffic)</span>
                <span className="font-semibold text-indigo-600">
                  {Math.round(line.asyncShare * 100)}%
                </span>
              </label>
              <input
                id={`batch-${line.id}`}
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(line.asyncShare * 100)}
                onChange={(e) =>
                  updateLine(line.id, {
                    asyncShare: Number(e.target.value) / 100,
                  })
                }
                className="w-full accent-indigo-600"
              />
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}