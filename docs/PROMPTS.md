# LLM Extraction Prompt Design & Guardrails

## Purpose
`api/parse-workload.ts` converts plain-English descriptions of LLM usage into structured `WorkloadItem[]` JSON payloads.

## Prompt Engineering Strategy
1. **Strict JSON Contract:** Instructs the extraction model to return only valid JSON matching the workload schema without markdown wrappers.
2. **Conservative Estimation Rules:** Preserves explicit user numbers verbatim and applies conservative task-based defaults when token counts are omitted.
3. **Batch & Caching Inference:** Flags `isBatchEligible` for offline/asynchronous tasks and `supportsCaching` for repeated system prompts.

## Security & Validation Guardrails
* **Input Size Cap:** Caps plain-English prompt length before calling OpenRouter.
* **IP Rate Limiting:** Enforces per-IP hourly request limits in `api/parse-workload.ts`.
* **Post-LLM Zod Validation:** Validates raw model output against `src/lib/intakeSchema.ts` before cost calculation.
