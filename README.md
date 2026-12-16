# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
## Documentation

Detailed technical notes, pricing formulas, and testing guides live in the [`docs/`](./docs) folder:

* **[Architecture (`docs/ARCHITECTURE.md`)](./docs/ARCHITECTURE.md)** — System overview, probabilistic extraction vs. deterministic math boundary, and Supabase/Vercel request flow.
* **[Pricing Sources (`docs/PRICING_SOURCES.md`)](./docs/PRICING_SOURCES.md)** — Normalized token rate methodology, monthly spend formulas, prompt caching discounts, and batch multipliers.
* **[Model Tiers (`docs/MODEL_TIERS.md`)](./docs/MODEL_TIERS.md)** — Tier 1–3 capability definitions, quality bar routing rules, and recommendation ranking.
* **[Extraction Prompts (`docs/PROMPTS.md`)](./docs/PROMPTS.md)** — Plain-English intake prompt strategy, estimation rules, and Zod validation guardrails.
* **[Testing & Verification (`docs/TESTS.md`)](./docs/TESTS.md)** — Vitest unit test suites, GitHub Actions CI checks, and production smoke checklist.
* **[Retrospective (`docs/RETRO.md`)](./docs/RETRO.md)** — Engineering trade-offs, deployment hurdles resolved, and planned next iterations.
