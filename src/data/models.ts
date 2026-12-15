export type Provider =
  | 'OpenAI'
  | 'Anthropic'
  | 'Google'
  | 'Mistral'
  | 'DeepSeek'
  | 'Groq';

export type TaskType =
  | 'chat'
  | 'classification'
  | 'summarisation'
  | 'code'
  | 'rag'
  | 'agentic';

export type QualityRequirement =
  | 'must_stay_frontier'
  | 'good_enough'
  | 'cheapest_that_works';

export type ModelTier = 'flagship' | 'mid' | 'small';

export interface LLMModel {
  id: string;
  name: string;
  provider: Provider;
  tier: ModelTier;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M: number | null;
  batchDiscount: number;
  taskQuality: Record<TaskType, 1 | 2 | 3>;
}

export const MODELS: LLMModel[] = [
  // 1. OpenAI
  {
    id: 'openai-flagship',
    name: 'GPT-4o (Flagship)',
    provider: 'OpenAI',
    tier: 'flagship',
    inputPer1M: 2.5,
    outputPer1M: 10.0,
    cacheReadPer1M: 1.25,
    batchDiscount: 0.5,
    taskQuality: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 3, agentic: 3 },
  },
  {
    id: 'openai-mid',
    name: 'GPT-4o-mini (Mid)',
    provider: 'OpenAI',
    tier: 'mid',
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheReadPer1M: 0.075,
    batchDiscount: 0.5,
    taskQuality: { chat: 2, classification: 3, summarisation: 2, code: 2, rag: 2, agentic: 2 },
  },
  {
    id: 'openai-small',
    name: 'GPT-4.1-nano (Smallest)',
    provider: 'OpenAI',
    tier: 'small',
    inputPer1M: 0.1,
    outputPer1M: 0.4,
    cacheReadPer1M: 0.025,
    batchDiscount: 0.5,
    taskQuality: { chat: 1, classification: 2, summarisation: 2, code: 1, rag: 1, agentic: 1 },
  },

  // 2. Anthropic
  {
    id: 'anthropic-flagship',
    name: 'Claude Opus (Flagship)',
    provider: 'Anthropic',
    tier: 'flagship',
    inputPer1M: 15.0,
    outputPer1M: 75.0,
    cacheReadPer1M: 1.5,
    batchDiscount: 0.5,
    taskQuality: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 3, agentic: 3 },
  },
  {
    id: 'anthropic-mid',
    name: 'Claude Sonnet (Mid)',
    provider: 'Anthropic',
    tier: 'mid',
    inputPer1M: 3.0,
    outputPer1M: 15.0,
    cacheReadPer1M: 0.3,
    batchDiscount: 0.5,
    taskQuality: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 3, agentic: 3 },
  },
  {
    id: 'anthropic-small',
    name: 'Claude Haiku (Smallest)',
    provider: 'Anthropic',
    tier: 'small',
    inputPer1M: 0.8,
    outputPer1M: 4.0,
    cacheReadPer1M: 0.08,
    batchDiscount: 0.5,
    taskQuality: { chat: 2, classification: 3, summarisation: 2, code: 2, rag: 2, agentic: 1 },
  },

  // 3. Google (Gemini)
  {
    id: 'google-flagship',
    name: 'Gemini Pro (Flagship)',
    provider: 'Google',
    tier: 'flagship',
    inputPer1M: 1.25,
    outputPer1M: 10.0,
    cacheReadPer1M: 0.31,
    batchDiscount: 0.5,
    taskQuality: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 3, agentic: 3 },
  },
  {
    id: 'google-mid',
    name: 'Gemini Flash (Mid)',
    provider: 'Google',
    tier: 'mid',
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheReadPer1M: 0.0375,
    batchDiscount: 0.5,
    taskQuality: { chat: 2, classification: 3, summarisation: 3, code: 2, rag: 2, agentic: 2 },
  },
  {
    id: 'google-small',
    name: 'Gemini Flash-Lite (Smallest)',
    provider: 'Google',
    tier: 'small',
    inputPer1M: 0.075,
    outputPer1M: 0.3,
    cacheReadPer1M: 0.01875,
    batchDiscount: 0.5,
    taskQuality: { chat: 1, classification: 2, summarisation: 2, code: 1, rag: 1, agentic: 1 },
  },

  // 4. Mistral
  {
    id: 'mistral-flagship',
    name: 'Mistral Large (Flagship)',
    provider: 'Mistral',
    tier: 'flagship',
    inputPer1M: 2.0,
    outputPer1M: 6.0,
    cacheReadPer1M: null,
    batchDiscount: 0.5,
    taskQuality: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 3, agentic: 2 },
  },
  {
    id: 'mistral-mid',
    name: 'Mistral Small (Mid)',
    provider: 'Mistral',
    tier: 'mid',
    inputPer1M: 0.1,
    outputPer1M: 0.3,
    cacheReadPer1M: null,
    batchDiscount: 0.5,
    taskQuality: { chat: 2, classification: 2, summarisation: 2, code: 2, rag: 2, agentic: 1 },
  },
  {
    id: 'mistral-small',
    name: 'Ministral 3B (Smallest)',
    provider: 'Mistral',
    tier: 'small',
    inputPer1M: 0.04,
    outputPer1M: 0.04,
    cacheReadPer1M: null,
    batchDiscount: 0,
    taskQuality: { chat: 1, classification: 2, summarisation: 1, code: 1, rag: 1, agentic: 1 },
  },

  // 5. DeepSeek
  {
    id: 'deepseek-flagship',
    name: 'DeepSeek R1 (Flagship)',
    provider: 'DeepSeek',
    tier: 'flagship',
    inputPer1M: 0.55,
    outputPer1M: 2.19,
    cacheReadPer1M: 0.14,
    batchDiscount: 0,
    taskQuality: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 3, agentic: 3 },
  },
  {
    id: 'deepseek-mid',
    name: 'DeepSeek V3 (Mid)',
    provider: 'DeepSeek',
    tier: 'mid',
    inputPer1M: 0.27,
    outputPer1M: 1.1,
    cacheReadPer1M: 0.07,
    batchDiscount: 0,
    taskQuality: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 2, agentic: 2 },
  },
  {
    id: 'deepseek-small',
    name: 'DeepSeek Chat Lite (Smallest)',
    provider: 'DeepSeek',
    tier: 'small',
    inputPer1M: 0.14,
    outputPer1M: 0.28,
    cacheReadPer1M: 0.014,
    batchDiscount: 0,
    taskQuality: { chat: 2, classification: 2, summarisation: 2, code: 1, rag: 2, agentic: 1 },
  },

  // 6. Groq (Hosted Open-Weight Llama)
  {
    id: 'groq-flagship',
    name: 'Llama 3.3 70B on Groq (Flagship)',
    provider: 'Groq',
    tier: 'flagship',
    inputPer1M: 0.59,
    outputPer1M: 0.79,
    cacheReadPer1M: null,
    batchDiscount: 0.25,
    taskQuality: { chat: 2, classification: 3, summarisation: 3, code: 2, rag: 2, agentic: 2 },
  },
  {
    id: 'groq-mid',
    name: 'Llama 4 Scout on Groq (Mid)',
    provider: 'Groq',
    tier: 'mid',
    inputPer1M: 0.11,
    outputPer1M: 0.34,
    cacheReadPer1M: null,
    batchDiscount: 0.25,
    taskQuality: { chat: 2, classification: 2, summarisation: 2, code: 2, rag: 2, agentic: 1 },
  },
  {
    id: 'groq-small',
    name: 'Llama 3.1 8B on Groq (Smallest)',
    provider: 'Groq',
    tier: 'small',
    inputPer1M: 0.05,
    outputPer1M: 0.08,
    cacheReadPer1M: null,
    batchDiscount: 0.25,
    taskQuality: { chat: 1, classification: 2, summarisation: 1, code: 1, rag: 1, agentic: 1 },
  },
];