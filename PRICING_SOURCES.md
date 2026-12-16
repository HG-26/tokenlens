# PRICING_SOURCES.md

**Project:** TokenLens — LLM Cost Optimizer  
**Currency:** USD  
**Pricing unit:** Per 1 million tokens unless otherwise specified  
**Last catalog audit:** 2026-12-16

> This document reflects the pricing values currently configured in `src/lib/pricing/model-catalog.ts`. It documents catalog consistency and pricing assumptions; it does not claim that every value has been independently reverified against live provider pricing.

---

## 1. Pricing Source of Truth

TokenLens maintains its model pricing in:

`src/lib/pricing/model-catalog.ts`

Each model entry can contain:

- Model ID and display name
- Provider and model tier
- Standard input and output prices
- Cached-input price, where configured
- Batch input and output prices, where configured
- Peak-hour prices for DeepSeek
- Provider pricing source URL
- Pricing notes and special conditions

### Pricing status definitions

| Status | Meaning |
|---|---|
| Configured | A value exists in the current model catalog. |
| Not configured | No value exists in the current model catalog. |
| Requires verification | The exact model ID, API surface or published price still needs independent provider-side confirmation. |

**Important:** A pricing value being configured does not automatically mean it has been independently verified against the latest provider pricing.

---

## 2. Provider Pricing

All values below are copied from the current TokenLens model catalog.

### OpenAI

**Source:** https://developers.openai.com/api/docs/pricing

#### Standard model pricing

| Model | Catalog ID | Tier | Input / 1M | Output / 1M |
|---|---|---|---:|---:|
| GPT-6 Astra | `gpt-6-astra` | Flagship | $5.00 | $25.00 |
| GPT-6.1 Sol | `gpt-6.1-sol` | Mid | $1.00 | $5.00 |
| GPT-6.1 Terra | `gpt-6.1-terra` | Mid | $0.50 | $2.50 |
| GPT-6 Luna | `gpt-6-luna` | Small | $0.05 | $0.25 |
| GPT-4.1 mini | `gpt-4.1-mini` | Small | $0.40 | $1.60 |

#### Cached-input pricing

| Model | Cached input / 1M |
|---|---:|
| GPT-6 Astra | $0.50 |
| GPT-6.1 Sol | $0.05 |
| GPT-6.1 Terra | $0.025 |
| GPT-6 Luna | $0.005 |
| GPT-4.1 mini | $0.10 |

These are the cached-input rates configured in the catalog. Separate cache-write charges and cache-duration options are not represented in the current model pricing interface.

#### Batch pricing

| Model | Batch input / 1M | Batch output / 1M |
|---|---:|---:|
| GPT-6 Astra | $2.50 | $12.50 |
| GPT-6.1 Sol | $0.50 | $2.50 |
| GPT-6.1 Terra | $0.25 | $1.25 |
| GPT-6 Luna | $0.025 | $0.125 |
| GPT-4.1 mini | $0.20 | $0.80 |

The catalog contains separate batch input and output rates for these models. These values must be checked against the applicable published Batch API rates before production use.

---

### Anthropic

**Source:** https://platform.claude.com/docs/en/about-claude/pricing

#### Standard model pricing

| Model | Catalog ID | Tier | Input / 1M | Output / 1M |
|---|---|---|---:|---:|
| Claude Fable 5.2 | `claude-fable-5-2` | Flagship | $8.00 | $40.00 |
| Claude Opus 5.5 | `claude-opus-5-5` | Flagship | $4.00 | $20.00 |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | Mid | $2.00 | $10.00 |
| Claude Haiku 5.5 | `claude-haiku-5-5` | Small | $0.10 | $0.50 |

The recorded Haiku pricing note applies to prompts up to 100K tokens. Higher rates may apply above that limit.

#### Cached-input pricing

| Model | Cached input / 1M |
|---|---:|
| Claude Fable 5.2 | $0.20 |
| Claude Opus 5.5 | $0.20 |
| Claude Sonnet 5.5 | $0.10 |
| Claude Haiku 5.5 | $0.01 |

The catalog records cached-input prices only. Separate cache-write pricing is not modeled.

#### Batch pricing

| Model | Batch input / 1M | Batch output / 1M |
|---|---:|---:|
| Claude Fable 5.2 | $4.00 | $20.00 |
| Claude Opus 5.5 | $2.00 | $10.00 |
| Claude Sonnet 5.5 | $1.00 | $5.00 |
| Claude Haiku 5.5 | $0.05 | $0.25 |

These are the batch rates currently configured in the catalog. Verify the exact model-specific Batch API rates and eligibility before production use.

---

### Google Gemini

**Source:** https://ai.google.dev/gemini-api/docs/pricing

#### Standard model pricing

| Model | Catalog ID | Tier | Input / 1M | Output / 1M |
|---|---|---|---:|---:|
| Gemini 3.1 Pro Preview | `gemini-3.1-pro-preview` | Flagship | $2.00 | $12.00 |
| Gemini 3.8 Flash | `gemini-3.8-flash` | Mid | $0.75 | $3.75 |
| Gemini 3.1 Flash-Lite | `gemini-3.1-flash-lite` | Small | $0.125 | $0.75 |

#### Cached-input pricing

| Model | Cached input / 1M |
|---|---:|
| Gemini 3.1 Pro Preview | $0.20 |
| Gemini 3.8 Flash | $0.075 |
| Gemini 3.1 Flash-Lite | $0.0125 |

These are the cached-input prices configured in the catalog.

The catalog does not separately model:

- Cache creation charges
- Explicit context-cache storage charges
- Cache duration or token-hour costs

The Gemini 3.8 Flash entry includes a pricing note stating that its recorded global standard pricing applies through December 31, 2026, with a change scheduled from January 1, 2027. This date-sensitive rate should be reviewed before 2027 usage.

#### Batch pricing

No batch input or output prices are configured for these models.

TokenLens must not assume a generic Google batch discount.

---

### Mistral

**Source:** https://docs.mistral.ai/inference/pricing

#### Standard model pricing

| Model | Catalog ID | Tier | Input / 1M | Output / 1M |
|---|---|---|---:|---:|
| Mistral Large 4 | `mistral-large-4` | Flagship | $0.70 | $2.10 |
| Mistral Small 4 | `mistral-small-4` | Mid | $0.15 | $0.60 |
| Ministral 3 14B | `ministral-3-14b` | Mid | $0.20 | $0.20 |
| Ministral 3 8B | `ministral-3-8b` | Small | $0.15 | $0.15 |
| Ministral 3 3B | `ministral-3-3b` | Small | $0.10 | $0.10 |

#### Cached-input pricing

| Model | Cached input / 1M |
|---|---:|
| Mistral Large 4 | $0.07 |
| Mistral Small 4 | $0.015 |
| Ministral 3 14B | $0.02 |
| Ministral 3 8B | $0.015 |
| Ministral 3 3B | $0.01 |

These are the cached-input values configured in the catalog.

Separate cache-write prices are not represented.

#### Batch pricing

No batch input or output prices are configured for these models.

No generic batch discount is assumed.

---

### DeepSeek

**Source:** https://api-docs.deepseek.com/quick_start/pricing/

#### Standard and peak-hour model pricing

| Model | Catalog ID | Tier | Off-peak input | Off-peak output | Peak input | Peak output |
|---|---|---|---:|---:|---:|---:|
| DeepSeek V4 Pro | `deepseek-v4-pro` | Flagship | $0.66 | $1.98 | $1.32 | $3.96 |
| DeepSeek V4.1 Flash | `deepseek-flash` | Small | $0.15 | $0.60 | $0.30 | $1.20 |

#### Cached-input pricing

| Model | Off-peak cached input / 1M | Peak cached input / 1M |
|---|---:|---:|
| DeepSeek V4 Pro | $0.022 | $0.044 |
| DeepSeek V4.1 Flash | $0.003 | $0.006 |

The catalog uses off-peak prices as the standard input, output and cached-input rates. Separate peak-hour fields are available for the higher rates.

The catalog notes that cache writes are billed at the applicable cache-miss input rate. No separate cache-creation write price is configured.

#### Peak-hour conditions

The recorded pricing notes specify provider-defined peak hours:

- 01:00–04:00 UTC
- 06:00–10:00 UTC
- Monday through Friday
- Excluding Chinese public holidays

The calculator should not imply that it detects real-time peak pricing unless execution time and the applicable rate are explicitly modeled.

#### Batch pricing

No batch input or output prices are configured for these models.

---

### Together AI

**Source:** https://www.together.ai/pricing

Together AI entries represent hosted models and their Together-specific pricing. They should not automatically be treated as equivalent to pricing from the original model provider.

#### Standard model pricing

| Model | Catalog ID | Tier | Input / 1M | Output / 1M |
|---|---|---|---:|---:|
| GLM-5.3 | `glm-5.3` | Flagship | $1.26 | $3.96 |
| Kimi K3.1 Pro | `kimi-k3.1-pro` | Flagship | $2.00 | $10.00 |
| Qwen4 Max | `qwen4-max` | Flagship | $1.50 | $4.50 |
| DeepSeek V4.1 Flash (Together) | `deepseek-v4.1-flash-together` | Mid | $0.30 | $1.20 |
| Qwen3.8 Flash | `qwen3.8-flash` | Small | $0.15 | $0.47 |
| MiniMax M3.1 Flash | `minimax-m3.1-flash` | Small | $0.15 | $0.60 |
| GLM-5.3 Flash | `glm-5.3-flash` | Small | $0.15 | $0.50 |
| Qwen3.5 9B | `qwen3.5-9b` | Small | $0.17 | $0.25 |
| GLM-5.2 | `glm-5.2` | Mid | $1.40 | $4.40 |

#### Cached-input pricing

| Model | Cached input / 1M |
|---|---:|
| GLM-5.3 | $0.234 |
| Kimi K3.1 Pro | $0.20 |
| Qwen4 Max | $0.075 |
| DeepSeek V4.1 Flash (Together) | $0.006 |
| Qwen3.8 Flash | Not configured |
| MiniMax M3.1 Flash | $0.015 |
| GLM-5.3 Flash | $0.03 |
| Qwen3.5 9B | Not configured |
| GLM-5.2 | $0.26 |

The catalog contains cached-input rates only for the listed models. Separate cache-write prices are not configured.

#### Batch pricing

No batch input or output prices are configured for these Together AI entries.

Although Together AI provides Batch API pricing information, TokenLens must not assume a generic batch discount. Model-specific rates should be added only after verification.

---

### Groq

**Source:** https://console.groq.com/docs/models  
**Prompt caching reference:** https://console.groq.com/docs/prompt-caching

#### Standard model pricing

| Model | Catalog ID | Tier | Input / 1M | Output / 1M |
|---|---|---|---:|---:|
| GPT-OSS 120B | `openai/gpt-oss-120b` | Flagship | $0.33 | $0.71 |
| Qwen 3.8 27B | `qwen/qwen3.8-27b` | Mid | $0.80 | $4.00 |
| GPT-OSS 20B | `openai/gpt-oss-20b` | Small | $0.17 | $0.36 |

#### Cached-input pricing

No cached-input prices are configured for these Groq models in the current TokenLens catalog.

Even if provider documentation describes prompt caching for a model, TokenLens does not calculate caching savings for that model until a corresponding cached-input rate is added to the catalog.

#### Batch pricing

No batch input or output prices are configured for these models.

---

## 3. Pricing Calculation Rules Used by TokenLens

All standard prices are expressed in USD per one million tokens.

### Standard cost

```text
Monthly Input Tokens =
Requests per Month × Input Tokens per Request

Monthly Output Tokens =
Requests per Month × Output Tokens per Request

Monthly Input Cost =
Monthly Input Tokens × Input Price per Million / 1,000,000

Monthly Output Cost =
Monthly Output Tokens × Output Price per Million / 1,000,000

Baseline Monthly Cost =
Monthly Input Cost + Monthly Output Cost
```

### Prompt caching savings

```text
Repeated Input Tokens =
Monthly Input Tokens × Repeated Prefix Percentage

Cache Savings =
Repeated Input Tokens
× (Standard Input Price - Cached Input Price)
÷ 1,000,000
```

Cache savings are calculated only when a cached-input price is configured.

**Limitation:** The current `ModelPricing` interface stores cached-input prices but does not store separate cache-write charges, cache duration or cache storage costs. The resulting estimate may therefore differ from actual provider billing.

### Batch savings

```text
Batch Input Savings =
Eligible Batch Input Tokens
× (Standard Input Price - Batch Input Price)
÷ 1,000,000

Batch Output Savings =
Eligible Batch Output Tokens
× (Standard Output Price - Batch Output Price)
÷ 1,000,000

Batch Savings =
Batch Input Savings + Batch Output Savings
```

Batch savings are calculated only when both batch input and output prices are configured.

### DeepSeek peak pricing

The catalog includes separate peak input, output and cached-input fields.

The standard fields represent the recorded off-peak prices. Peak pricing should be applied only when the calculation explicitly selects the peak scenario.

The current catalog does not itself provide automatic real-time scheduling or peak-period detection.

---

## 4. Optimization Assumptions

Some TokenLens optimization recommendations are based on simulation assumptions rather than guaranteed provider discounts.

### Model routing

- The routing engine evaluates model tiers and workload quality requirements.
- The current routing assumption sends 70% of eligible easy workload traffic to a cheaper small model.
- The remaining 30% stays on the original model.
- Actual quality, latency and reliability must be validated before production routing.

This is an optimization scenario, not a guaranteed production outcome.

### Committed capacity

- Committed capacity is optional.
- The current calculation uses an assumed flat 20% discount when enabled.
- This is an illustrative assumption, not a guaranteed provider discount.
- Actual committed-use pricing depends on provider contracts, model, region and commitment terms.

Reports should clearly identify this as an assumed scenario.

---

## 5. Double-Counting Prevention

TokenLens separates optimization cohorts to avoid calculating savings more than once on the same token usage.

- Batch traffic is excluded from the prompt-caching savings cohort.
- Cache savings are not calculated when cached pricing is unavailable.
- Batch savings are not calculated when batch pricing is unavailable.
- Committed-capacity savings are calculated separately after other optimization levers.
- Overlapping discounts must not be combined unless the provider's billing rules explicitly allow the combination.

---

## 6. Known Pricing Limitations

1. Provider prices can change without notice.
2. Catalog values require periodic reconciliation against exact model IDs and API surfaces.
3. Cache-write charges are not modeled separately.
4. Google explicit context-cache storage charges are not included in the current cost calculation.
5. Some providers publish cached-input rates without a separate cache-write rate.
6. DeepSeek prices vary between peak and off-peak execution periods.
7. Regional, long-context and processing-tier pricing may differ from standard rates.
8. Batch prices are configured only for selected OpenAI and Anthropic models.
9. The catalog does not configure batch pricing for Google, Mistral, DeepSeek, Together AI or Groq entries.
10. Groq cached-input prices are not configured in the current catalog.
11. Together AI hosted model prices should not be assumed to match the original model provider's direct API pricing.
12. Committed-capacity savings use an assumed 20% discount.
13. Routing savings use a 70/30 traffic allocation assumption for eligible workloads.
14. A pricing source URL does not prove that the exact model ID and price have been independently verified.
15. The catalog's model names and IDs should be checked against provider documentation before production use.

---

## 7. Pricing Maintenance Workflow

Whenever a model is added or its pricing changes:

1. Open the provider's official pricing documentation.
2. Confirm the exact model name and model ID.
3. Confirm the provider and API surface.
4. Verify standard input and output rates.
5. Verify cached-input pricing, where available.
6. Verify cache-write charges separately, where applicable.
7. Verify batch input and output rates separately, where applicable.
8. Check regional, context-length and time-based pricing conditions.
9. Update `src/lib/pricing/model-catalog.ts`.
10. Update this `PRICING_SOURCES.md` document.
11. Run TypeScript checks.
12. Run automated tests.
13. Run the production build.
14. Confirm that the calculator and optimization engine use the updated catalog values.

### Pricing verification checklist

- [ ] Exact model ID confirmed
- [ ] Provider and API surface confirmed
- [ ] Standard input price confirmed
- [ ] Standard output price confirmed
- [ ] Cached-input price confirmed or marked unavailable
- [ ] Cache-write price confirmed or marked unavailable
- [ ] Batch input price confirmed or marked unavailable
- [ ] Batch output price confirmed or marked unavailable
- [ ] Peak-hour pricing checked, where applicable
- [ ] Pricing conditions documented
- [ ] Model catalog updated
- [ ] Pricing source document updated
- [ ] TypeScript check completed
- [ ] Automated tests completed
- [ ] Production build completed

---

## 8. Final Review

**Catalog consistency audit:** 2026-12-16

**Catalog file:** `src/lib/pricing/model-catalog.ts`

**Pricing reference document:** `PRICING_SOURCES.md`

**Important:** This document is aligned with the values present in the supplied model catalog. It does not certify that all provider prices are currently accurate or independently verified. Provider-side verification is still required before presenting these values as live or guaranteed pricing.