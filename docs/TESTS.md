# Testing & Verification Guide

## Automated Unit Tests (Vitest)
Run locally with `npm test`:
* **`src/lib/costEngine.test.ts`:** Verifies million-token cost math, `must_stay_frontier` tier locks, prompt caching, 50% batch discounts, and `$0` floor on optimal workloads.
* **`src/lib/intakeSchema.test.ts`:** Validates manual and AI-extracted payloads and rejects negative tokens, zero volumes, or invalid quality bars.

## Continuous Integration
`.github/workflows/ci.yml` runs `npm ci`, `npm run build`, and `npm test` on every push and pull request to `main`.

## Production Smoke Checklist
1. Submit the example workload on `https://llm-cost-optimizer-xi.vercel.app` and verify extraction.
2. Confirm per-task and total annual/monthly savings calculations.
3. Save a report and open `/report/<id>` in Incognito to verify PII (email and company name) is stripped.
4. Verify `/api/og?annual=$12,000&monthly=$1,000` returns a 1200x630 PNG preview card.
