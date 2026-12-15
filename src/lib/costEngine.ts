import {
  MODELS,
  type LLMModel,
  type TaskType,
  type QualityRequirement,
} from '../data/models';

export interface WorkloadLine {
  id: string;
  name: string;
  currentModelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  asyncShare: number;
}

export interface LeverBreakdown {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  meterline: number;
}

export interface ModelOption {
  model: LLMModel;
  monthlyCost: number;
  qualityTier: 1 | 2 | 3;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  lineName: string;
  currentModel: LLMModel;
  recommendedModel: LLMModel;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  totalMonthlySavings: number;
  levers: LeverBreakdown;
  reason: string;
  topOptions: ModelOption[];
}

export interface TotalReport {
  lines: LineResult[];
  currentMonthlySpend: number;
  optimizedMonthlySpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  totalLevers: LeverBreakdown;
}

export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  classification: 0.7,
  summarisation: 0.5,
  chat: 0.5,
  rag: 0.4,
  code: 0.25,
  agentic: 0.2,
};

export const METERLINE_DISCOUNT = 0.2;

function minQualityScore(req: QualityRequirement): 1 | 2 | 3 {
  if (req === 'must_stay_frontier') return 3;
  if (req === 'good_enough') return 2;
  return 1;
}

export function calculateBaseMonthlyCost(
  model: LLMModel,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const totalInputM = (monthlyRequests * avgInputTokens) / 1_000_000;
  const totalOutputM = (monthlyRequests * avgOutputTokens) / 1_000_000;
  return totalInputM * model.inputPer1M + totalOutputM * model.outputPer1M;
}

export function analyzeWorkloadLine(line: WorkloadLine): LineResult {
  const currentModel = MODELS.find((m) => m.id === line.currentModelId) ?? MODELS[0];
  const currentMonthlyCost = calculateBaseMonthlyCost(
    currentModel,
    line.monthlyRequests,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  // 1. Model Downgrade
  const requiredQuality = minQualityScore(line.qualityRequirement);
  const eligibleModels = MODELS.filter(
    (m) => m.taskQuality[line.taskType] >= requiredQuality
  ).sort(
    (a, b) =>
      calculateBaseMonthlyCost(a, line.monthlyRequests, line.avgInputTokens, line.avgOutputTokens) -
      calculateBaseMonthlyCost(b, line.monthlyRequests, line.avgInputTokens, line.avgOutputTokens)
  );

  const cheapestEligible = eligibleModels[0] ?? currentModel;
  const cheapestEligibleCost = calculateBaseMonthlyCost(
    cheapestEligible,
    line.monthlyRequests,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  const recommendedModel =
    cheapestEligibleCost < currentMonthlyCost ? cheapestEligible : currentModel;
  const costAfterDowngrade = Math.min(currentMonthlyCost, cheapestEligibleCost);
  const downgradeSavings = Math.max(0, currentMonthlyCost - costAfterDowngrade);

  // 2. Smart Routing
  const smallModels = MODELS.filter((m) => m.tier === 'small').sort(
    (a, b) =>
      calculateBaseMonthlyCost(a, line.monthlyRequests, line.avgInputTokens, line.avgOutputTokens) -
      calculateBaseMonthlyCost(b, line.monthlyRequests, line.avgInputTokens, line.avgOutputTokens)
  );
  const cheapestSmall = smallModels[0];
  const easyShare = recommendedModel.tier === 'small' ? 0 : ROUTING_EASY_SHARE[line.taskType];

  const smallModelFullCost = calculateBaseMonthlyCost(
    cheapestSmall,
    line.monthlyRequests,
    line.avgInputTokens,
    line.avgOutputTokens
  );
  const costAfterRouting =
    easyShare > 0 && smallModelFullCost < costAfterDowngrade
      ? costAfterDowngrade * (1 - easyShare) + smallModelFullCost * easyShare
      : costAfterDowngrade;
  const routingSavings = Math.max(0, costAfterDowngrade - costAfterRouting);

  // 3. Prompt Caching
  let cachingSavings = 0;
  if (line.repeatedPrefixShare > 0 && recommendedModel.cacheReadPer1M !== null) {
    const remainingMainShare = 1 - (routingSavings > 0 ? easyShare : 0);
    const repeatedInputM =
      ((line.monthlyRequests * remainingMainShare * line.avgInputTokens) / 1_000_000) *
      line.repeatedPrefixShare;
    const priceDiff = Math.max(
      0,
      recommendedModel.inputPer1M - recommendedModel.cacheReadPer1M
    );
    cachingSavings = repeatedInputM * priceDiff;
  }
  const costAfterCaching = Math.max(0, costAfterRouting - cachingSavings);

  // 4. Batch Pricing
  const batchSavings =
    line.asyncShare > 0 && recommendedModel.batchDiscount > 0
      ? costAfterCaching * line.asyncShare * recommendedModel.batchDiscount
      : 0;
  const costAfterBatch = Math.max(0, costAfterCaching - batchSavings);

  // 5. Meterline Committed Capacity (flat 20% off remaining subtotal)
  const meterlineSavings = costAfterBatch * METERLINE_DISCOUNT;
  const optimizedMonthlyCost = Math.max(0, costAfterBatch - meterlineSavings);
  const totalMonthlySavings = Math.max(0, currentMonthlyCost - optimizedMonthlyCost);

  const topOptions: ModelOption[] = eligibleModels.slice(0, 3).map((m, idx) => ({
    model: m,
    monthlyCost: calculateBaseMonthlyCost(
      m,
      line.monthlyRequests,
      line.avgInputTokens,
      line.avgOutputTokens
    ),
    qualityTier: m.taskQuality[line.taskType],
    tradeoff:
      idx === 0
        ? 'Lowest cost meeting your quality bar.'
        : m.cacheReadPer1M !== null
        ? 'Supports prompt caching for repeated system prompts.'
        : 'Strong alternative with different provider latency/rate limits.',
  }));

  const reason =
    recommendedModel.id !== currentModel.id
      ? `Switching from ${currentModel.name} to ${recommendedModel.name} meets your ${line.qualityRequirement.replace(/_/g, ' ')} bar for ${line.taskType} at a much lower token rate.`
      : `${currentModel.name} is already the most cost-effective choice for your quality bar; savings come from caching, batching, routing, and committed capacity.`;

  return {
    lineId: line.id,
    lineName: line.name,
    currentModel,
    recommendedModel,
    currentMonthlyCost,
    optimizedMonthlyCost,
    totalMonthlySavings,
    levers: {
      downgrade: downgradeSavings,
      routing: routingSavings,
      caching: cachingSavings,
      batch: batchSavings,
      meterline: meterlineSavings,
    },
    reason,
    topOptions,
  };
}

export function calculateTotalReport(lines: WorkloadLine[]): TotalReport {
  const results = lines.map(analyzeWorkloadLine);
  const currentMonthlySpend = results.reduce((sum, r) => sum + r.currentMonthlyCost, 0);
  const optimizedMonthlySpend = results.reduce((sum, r) => sum + r.optimizedMonthlyCost, 0);
  const totalMonthlySavings = results.reduce((sum, r) => sum + r.totalMonthlySavings, 0);

  const totalLevers: LeverBreakdown = results.reduce(
    (acc, r) => ({
      downgrade: acc.downgrade + r.levers.downgrade,
      routing: acc.routing + r.levers.routing,
      caching: acc.caching + r.levers.caching,
      batch: acc.batch + r.levers.batch,
      meterline: acc.meterline + r.levers.meterline,
    }),
    { downgrade: 0, routing: 0, caching: 0, batch: 0, meterline: 0 }
  );

  return {
    lines: results,
    currentMonthlySpend,
    optimizedMonthlySpend,
    totalMonthlySavings,
    totalAnnualSavings: totalMonthlySavings * 12,
    totalLevers,
  };
}