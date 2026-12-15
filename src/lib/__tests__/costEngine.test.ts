import { describe, it, expect } from 'vitest';
import {
  analyzeWorkloadLine,
  calculateTotalReport,
  type WorkloadLine,
} from '../costEngine';

const sampleLine: WorkloadLine = {
  id: '1',
  name: 'Support Chat',
  currentModelId: 'anthropic-flagship',
  monthlyRequests: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 500,
  taskType: 'chat',
  qualityRequirement: 'good_enough',
  repeatedPrefixShare: 0.5,
  asyncShare: 0.4,
};

describe('Deterministic Cost Engine', () => {
  it('1. Calculates accurate baseline monthly spend from token prices', () => {
    const res = analyzeWorkloadLine(sampleLine);
    expect(res.currentMonthlyCost).toBeCloseTo(5250, 2);
  });

  it('2. Recommends a cheaper model when quality requirement allows downgrade', () => {
    const res = analyzeWorkloadLine(sampleLine);
    expect(res.recommendedModel.id).not.toBe('anthropic-flagship');
    expect(res.levers.downgrade).toBeGreaterThan(0);
  });

  it('3. Proves levers are NEVER double-counted (sum of levers equals total savings)', () => {
    const res = analyzeWorkloadLine(sampleLine);
    const leverSum =
      res.levers.downgrade +
      res.levers.routing +
      res.levers.caching +
      res.levers.batch +
      res.levers.meterline;

    expect(leverSum).toBeCloseTo(res.totalMonthlySavings, 6);
    expect(res.optimizedMonthlyCost).toBeGreaterThanOrEqual(0);
    expect(res.currentMonthlyCost - leverSum).toBeCloseTo(res.optimizedMonthlyCost, 6);
  });

  it('4. Respects "must_stay_frontier" by only picking tier-3 quality models', () => {
    const frontierLine: WorkloadLine = {
      ...sampleLine,
      qualityRequirement: 'must_stay_frontier',
    };
    const res = analyzeWorkloadLine(frontierLine);
    expect(res.recommendedModel.taskQuality[frontierLine.taskType]).toBe(3);
  });

  it('5. Produces zero caching and batch savings when shares are 0', () => {
    const noExtras: WorkloadLine = {
      ...sampleLine,
      repeatedPrefixShare: 0,
      asyncShare: 0,
    };
    const res = analyzeWorkloadLine(noExtras);
    expect(res.levers.caching).toBe(0);
    expect(res.levers.batch).toBe(0);
  });

  it('6. Aggregates multiple workload lines accurately in total report', () => {
    const report = calculateTotalReport([
      sampleLine,
      { ...sampleLine, id: '2', name: 'Nightly Tagging', taskType: 'classification' },
    ]);
    expect(report.lines).toHaveLength(2);
    expect(report.totalAnnualSavings).toBeCloseTo(report.totalMonthlySavings * 12, 2);
  });
});