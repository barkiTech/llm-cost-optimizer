import { useState, useEffect, useMemo } from 'react';
import { PlainEnglishIntake } from './components/PlainEnglishIntake';
import { WorkloadForm, createDefaultLine } from './components/WorkloadForm';
import { ResultsView } from './components/ResultsView';
import { calculateTotalReport, type WorkloadLine } from './lib/costEngine';

const STORAGE_KEY = 'meterline_workloads_v1';

function loadInitialLines(): WorkloadLine[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore invalid localStorage data
  }
  return [
    {
      ...createDefaultLine(),
      name: 'Customer Support Chat',
      currentModelId: 'anthropic-flagship',
      monthlyRequests: 40_000,
      avgInputTokens: 1_200,
      avgOutputTokens: 400,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 0.5,
      asyncShare: 0.1,
    },
  ];
}

export default function App() {
  const [lines, setLines] = useState<WorkloadLine[]>(loadInitialLines);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage quota errors
    }
  }, [lines]);

  const report = useMemo(() => calculateTotalReport(lines), [lines]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Meterline
            </span>
            <h1 className="text-xl font-bold text-slate-900">
              LLM Cost Optimizer
            </h1>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            Free • No Login Required
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 space-y-10">
        <PlainEnglishIntake onApplyWorkloads={setLines} />
        <WorkloadForm lines={lines} onChange={setLines} />
        <ResultsView report={report} />
      </main>
    </div>
  );
}