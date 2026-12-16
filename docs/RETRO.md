# Engineering Retrospective

## What Worked Well
* **Decoupling AI Parsing from Cost Math:** Keeping LLM usage confined to unstructured intake (`api/parse-workload.ts`) while computing dollar figures deterministically in TypeScript prevented arithmetic hallucinations.
* **Privacy-First Share Links:** Storing lead metadata in Supabase while stripping PII from public `/report/:id` responses enabled safe link sharing.
* **Dynamic Social Previews:** Injecting server-side Open Graph tags in `api/report-page.ts` paired with `/api/og` enabled rich link previews for a Vite SPA.

## Key Challenges & Resolutions
* **Preview Protection on Share Links:** Standardizing share URLs on `PUBLIC_SITE_URL` and adding a production `index.html` fallback in `api/report-page.ts` resolved blank preview renders.
* **Supabase Key Rotation:** Migrating to `sb_secret_` server keys and reloading PostgREST schema cache stabilized database writes.

## Future Improvements
* Add scheduled price syncing against OpenRouter live model rates.
* Support CSV/JSON log uploads from LLM gateways to compute empirical token distributions.
