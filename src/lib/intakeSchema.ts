import { z } from 'zod';

export const ParsedWorkloadLineSchema = z.object({
  name: z.string().min(1).default('AI Workload'),
  currentModelId: z.enum([
    'openai-flagship', 'openai-mid', 'openai-small',
    'anthropic-flagship', 'anthropic-mid', 'anthropic-small',
    'google-flagship', 'google-mid', 'google-small',
    'mistral-flagship', 'mistral-mid', 'mistral-small',
    'deepseek-flagship', 'deepseek-mid', 'deepseek-small',
    'groq-flagship', 'groq-mid', 'groq-small',
  ]),
  monthlyRequests: z.number().int().positive(),
  avgInputTokens: z.number().int().positive(),
  avgOutputTokens: z.number().int().positive(),
  taskType: z.enum([
    'chat', 'classification', 'summarisation', 'code', 'rag', 'agentic',
  ]),
  qualityRequirement: z.enum([
    'must_stay_frontier', 'good_enough', 'cheapest_that_works',
  ]),
  repeatedPrefixShare: z.number().min(0).max(0.95),
  asyncShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string()).default([]),
});

export const IntakeResponseSchema = z.object({
  workloads: z.array(ParsedWorkloadLineSchema).min(1),
});

export type ParsedWorkloadLine = z.infer<typeof ParsedWorkloadLineSchema>;
export type IntakeResponse = z.infer<typeof IntakeResponseSchema>;

export function validateIntakeOutput(raw: unknown): {
  success: true;
  data: IntakeResponse;
} | {
  success: false;
  error: string;
} {
  const result = IntakeResponseSchema.safeParse(raw);
  if (!result.success) {
    return {
      success: false,
      error: 'AI response did not match the expected workload format. Please use the manual form.',
    };
  }
  return { success: true, data: result.data };
}