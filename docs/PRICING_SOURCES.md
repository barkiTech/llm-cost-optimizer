# Pricing Sources & Calculation Methodology

## Token Rate Normalization
All model rates in `src/data/models.ts` are normalized to **USD per 1,000,000 tokens** (`inputPerMillion` and `outputPerMillion`) across OpenAI, Anthropic, Google, Mistral, Groq, and DeepSeek.

## Base Monthly Spend Formula
For a workload with `requestsPerMonth`, `avgInputTokens`, and `avgOutputTokens`:

$$\text{Monthly Input Tokens} = \text{requestsPerMonth} \times \text{avgInputTokens}$$

$$\text{Monthly Output Tokens} = \text{requestsPerMonth} \times \text{avgOutputTokens}$$

$$\text{Base Cost} = \left(\frac{\text{Monthly Input Tokens}}{1{,}000{,}000} \times \text{inputPerMillion}\right) + \left(\frac{\text{Monthly Output Tokens}}{1{,}000{,}000} \times \text{outputPerMillion}\right)$$

## Optimization Multipliers
1. **Model Routing:** Evaluates candidate models meeting the quality bar and selects the lowest-cost primary option plus runner-up alternatives.
2. **Prompt Caching:** Applies provider cached-read multipliers when `supportsCaching` is enabled.
3. **Batch API Discount:** Applies a 50% token rate discount for asynchronous workloads (`isBatchEligible = true`).
