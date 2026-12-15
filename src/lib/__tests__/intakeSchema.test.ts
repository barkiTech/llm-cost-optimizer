import { describe, it, expect } from 'vitest';
import { validateIntakeOutput } from '../intakeSchema';

describe('LLM Intake Schema Validation', () => {
  it('1. Accepts valid structured JSON returned by the LLM', () => {
    const validPayload = {
      workloads: [
        {
          name: 'Support Bot',
          currentModelId: 'openai-flagship',
          monthlyRequests: 40000,
          avgInputTokens: 1500,
          avgOutputTokens: 400,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 0.6,
          asyncShare: 0,
          inferredFields: ['avgInputTokens', 'avgOutputTokens', 'repeatedPrefixShare'],
        },
      ],
    };

    const result = validateIntakeOutput(validPayload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.workloads[0].inferredFields).toContain('avgInputTokens');
    }
  });

  it('2. Rejects malformed or hallucinated LLM output so the UI falls back safely', () => {
    const invalidPayload = {
      workloads: [
        {
          name: 'Broken Output',
          currentModelId: 'fake-model-999', // Invalid model ID
          monthlyRequests: -500, // Negative requests
        },
      ],
    };

    const result = validateIntakeOutput(invalidPayload);
    expect(result.success).toBe(false);
  });
});