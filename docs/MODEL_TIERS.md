# Model Tiers & Routing Policy

## Capability Tiers
| Tier | Label | Typical Use Cases | Representative Models |
| :--- | :--- | :--- | :--- |
| **Tier 1** | Frontier | Complex multi-step reasoning, code synthesis, nuanced RAG | GPT-4o, Claude Sonnet, Gemini Pro |
| **Tier 2** | Mid-Tier | Structured extraction, summarization, conversational support | GPT-4o mini, Mistral Small, Llama 4 Scout |
| **Tier 3** | Smallest / Fast | Classification, intent routing, PII redaction, formatting | Ministral 3B, Gemini Flash-Lite, Llama 3.1 8B |

## User Quality Bar Mapping
* **`must_stay_frontier`:** Restricts recommendations to Tier 1 models.
* **`good_enough`:** Allows routing down to Tier 2 (and Tier 3 for narrow classification/extraction).
* **`cheapest_that_works`:** Evaluates all tiers including Tier 3 micro-models.
