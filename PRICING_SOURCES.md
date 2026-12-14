# PRICING_SOURCES.md

**Project:** TokenLens — LLM Cost Optimizer  
**Currency:** USD  
**Pricing unit:** Per 1 million tokens unless otherwise specified  
**Last checked:** 2026-12-15

> All prices below refer to published provider pricing. Pricing can vary by API surface, region, context length, processing tier and model version. Where a price or cache-write rate is not published, it is explicitly marked as unavailable rather than estimated.

---

## OpenAI

**Official pricing URL:** https://developers.openai.com/api/docs/pricing  
**Checked:** 2026-12-15

### Model pricing

- GPT-6.3 Astra (`gpt-6.3-astra`): input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-6.2 Sol (`gpt-6.2-sol`): input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-6.1 Terra (`gpt-6.1-terra`): input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-6 Luna (`gpt-6-luna`): input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-4.1 mini: input $0.40 / output $1.60 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15

### Prompt caching

- GPT-6.3 Astra: 30-minute write $10.00 / 12-hour write $20.00 / read $0.40 per 1M tokens.
- GPT-6.2 Sol: 30-minute write $2.50 / 12-hour write $5.00 / read $0.10 per 1M tokens.
- GPT-6.1 Terra: 30-minute write $1.25 / 12-hour write $2.50 / read $0.05 per 1M tokens.
- GPT-6 Luna: 30-minute write $0.125 / 12-hour write $0.25 / read $0.01 per 1M tokens.

Source: https://developers.openai.com/api/docs/pricing — checked 2026-12-15.

### Batch pricing

- Eligible Batch API requests receive model-specific batch pricing.
- For the models above, the published Batch rates are listed separately from standard rates on the official pricing page.
- Batch rates must not be confused with standard rates or prompt-cache write rates.

Source: https://developers.openai.com/api/docs/pricing — checked 2026-12-15.

---

## Anthropic

**Official pricing URL:** https://platform.claude.com/docs/en/about-claude/pricing  
**Checked:** 2026-12-15

### Model pricing

- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Opus 5.5: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Sonnet 5.5: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens for prompts up to 100K tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15

### Prompt caching

- Claude Fable 5.2: 5-minute write $10.00 / 1-hour write $16.00 / read $0.20 per 1M tokens.
- Claude Opus 5.5: 5-minute write $5.00 / 1-hour write $8.00 / read $0.20 per 1M tokens.
- Claude Sonnet 5.5: 5-minute write $2.50 / 1-hour write $4.00 / read $0.10 per 1M tokens.
- Claude Haiku 5.5: 5-minute write $0.125 / 1-hour write $0.20 / read $0.01 per 1M tokens for prompts up to 100K tokens.

Source: https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15.

### Batch pricing

- Anthropic publishes separate Batch API rates.
- Eligible batch requests receive a 50% discount on standard input and output rates.
- Cache pricing and batch pricing are separate billing modifiers; their interaction must follow Anthropic's published rules.

Source: https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15.

---

## Google Gemini

**Official pricing URL:** https://cloud.google.com/model-garden/pricing  
**Caching documentation:** https://docs.cloud.google.com/gemini/platform/models/capabilities/context-caching  
**Checked:** 2026-12-15

### Model pricing

- Gemini 3.1 Pro Preview: input $2.00 / output $12.00 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-15
- Gemini 3.8 Flash: input $0.75 / output $3.75 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-15
- Gemini 3.1 Flash-Lite: input $0.125 / output $0.75 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-15

### Prompt caching

- Gemini 3.1 Pro Preview: cache write is billed at standard input pricing for cache creation; cached read receives the published Gemini 3 caching discount.
- Gemini 3.8 Flash: cache write is billed at standard input pricing for cache creation; cached read receives the published Gemini 3 caching discount.
- Gemini 3.1 Flash-Lite: cache write is billed at standard input pricing for cache creation; cached read receives the published Gemini 3 caching discount.

For Gemini 3 models, implicit and explicit cached input receives a 90% discount from standard input pricing.

**Illustrative cached-read rates using the standard prices above:**
- Gemini 3.1 Pro Preview: $0.20 per 1M cached input tokens.
- Gemini 3.8 Flash: $0.075 per 1M cached input tokens.
- Gemini 3.1 Flash-Lite: $0.0125 per 1M cached input tokens.

Explicit context caching can also incur storage charges based on cached token-hours and cache duration. These storage charges are separate from input-token write and read prices.

Sources:
- https://cloud.google.com/model-garden/pricing
- https://docs.cloud.google.com/gemini/platform/models/capabilities/context-caching

Checked: 2026-12-15.

### Batch pricing

- No batch price is configured in the current TokenLens catalog for these Gemini entries.
- Do not assume a generic batch discount.

---

## Mistral

**Official pricing URL:** https://docs.mistral.ai/inference/pricing  
**Checked:** 2026-12-15

### Model pricing

- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Ministral 3 14B: input $0.20 / output $0.20 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Ministral 3 8B: input $0.15 / output $0.15 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Ministral 3 3B: input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15

### Prompt caching

- Mistral Large 4: published cached input $0.07 per 1M tokens.
- Mistral Small 4: published cached input $0.015 per 1M tokens.
- Ministral 3 14B: published cached input $0.02 per 1M tokens.
- Ministral 3 8B: published cached input $0.015 per 1M tokens.
- Ministral 3 3B: published cached input $0.01 per 1M tokens.

Source: https://docs.mistral.ai/inference/pricing — checked 2026-12-15.

**Cache-write note:** The referenced pricing table publishes cached-input prices, not separate cache-write prices. A separate write rate is therefore not listed here.

### Batch pricing

- No batch price is configured in the current TokenLens catalog for these entries.

---

## DeepSeek

**Official pricing URL:** https://api-docs.deepseek.com/quick_start/pricing/  
**Checked:** 2026-12-15

### Model pricing

- DeepSeek V4 Pro (`deepseek-v4-pro`): off-peak input $0.66 / output $1.98 per 1M tokens; peak input $1.32 / output $3.96 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-15
- DeepSeek V4.1 Flash (`deepseek-flash`): off-peak input $0.15 / output $0.60 per 1M tokens; peak input $0.30 / output $1.20 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-15

### Prompt caching

- DeepSeek V4 Pro: cache write is billed at the cache-miss input rate; cache read is $0.022 off-peak / $0.044 peak per 1M tokens.
- DeepSeek V4.1 Flash: cache write is billed at the cache-miss input rate; cache read is $0.003 off-peak / $0.006 peak per 1M tokens.

Source: https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-15.

**Cache-write note:** DeepSeek uses automatic prefix caching. The official rate card distinguishes cache-hit and cache-miss input pricing rather than publishing a separate cache-creation write fee.

**Peak pricing note:** Peak hours are 01:00–04:00 and 06:00–10:00 UTC, Monday through Friday, excluding Chinese public holidays. Other hours are off-peak.

### Batch pricing

- No batch price is configured in the current TokenLens catalog for these entries.

---

## Together AI

**Official pricing URL:** https://www.together.ai/pricing  
**Checked:** 2026-12-15

### Model pricing

- GLM-5.3: input $1.26 / output $3.96 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Kimi K3.1 Pro: input $2.00 / output $10.00 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Qwen4 Max: input $1.50 / output $4.50 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- DeepSeek V4.1 Flash: input $0.30 / output $1.20 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Qwen3.8 Flash: input $0.15 / output $0.47 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- MiniMax M3.1 Flash: input $0.15 / output $0.60 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- GLM-5.3 Flash: input $0.15 / output $0.50 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- GLM-5.2: input $1.40 / output $4.40 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15

### Prompt caching

- GLM-5.3: cached input $0.234 per 1M tokens.
- Kimi K3.1 Pro: cached input $0.20 per 1M tokens.
- Qwen4 Max: cached input $0.075 per 1M tokens.
- DeepSeek V4.1 Flash: cached input $0.006 per 1M tokens.
- Qwen3.8 Flash: no cached-input rate listed.
- MiniMax M3.1 Flash: cached input $0.015 per 1M tokens.
- GLM-5.3 Flash: cached input $0.03 per 1M tokens.
- Qwen3.5 9B: no cached-input rate listed.
- GLM-5.2: cached input $0.26 per 1M tokens.

Source: https://www.together.ai/pricing — checked 2026-12-15.

**Cache-write note:** The pricing page lists cached-input rates but does not provide separate cache-write prices for these entries. No separate write rate is assumed.

### Batch pricing

- The Together pricing page provides a separate Batch API pricing column.
- Batch rates must be recorded per model only after verifying the exact displayed batch price.
- No generic batch discount is assumed in TokenLens.

---

## Groq

**Official model pricing URL:** https://console.groq.com/docs/models  
**Prompt caching URL:** https://console.groq.com/docs/prompt-caching  
**Checked:** 2026-12-15

### Model pricing

- GPT-OSS 120B (`openai/gpt-oss-120b`): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-120b — checked 2026-12-15
- GPT-OSS 20B (`openai/gpt-oss-20b`): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-20b — checked 2026-12-15
- Qwen 3.8 27B: input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-15

### Prompt caching

- GPT-OSS 120B: cached input $0.17 per 1M tokens.
- GPT-OSS 20B: cached input $0.09 per 1M tokens.
- Qwen 3.8 27B: prompt caching is not listed as supported in the current supported-model documentation.

Source: https://console.groq.com/docs/prompt-caching — checked 2026-12-15.

**Cache-write note:** Groq prompt caching is automatic and provided at no additional cache-write cost. Cached input receives the published discount on supported models.

### Batch pricing

- No batch price is configured in the current TokenLens catalog for these entries.

---

## Pricing Calculation Rules Used by TokenLens

### Standard cost

```text
Monthly Input Cost =
Requests per Month × Input Tokens per Request
× Input Price per Million ÷ 1,000,000

Monthly Output Cost =
Requests per Month × Output Tokens per Request
× Output Price per Million ÷ 1,000,000

Baseline Monthly Cost =
Monthly Input Cost + Monthly Output Cost
```

### Prompt caching savings

```text
Cache Savings =
Repeated Input Tokens
× (Standard Input Price - Cached Input Price)
÷ 1,000,000
```

Cache savings are calculated only when a valid cached-input price is available.

### Batch savings

```text
Batch Savings =
Batch Input Savings + Batch Output Savings
```

Batch savings are calculated only when valid batch input and output rates are configured.

### Double-counting prevention

- Batch traffic is excluded from the prompt-caching savings cohort.
- Cache savings are not calculated when cached pricing is unavailable.
- Batch savings are not calculated when batch pricing is unavailable.
- Committed-capacity savings are calculated separately after other optimization levers.

---

## Known Pricing Limitations

1. Provider pricing may change without notice.
2. Cache-write charges are not modeled separately in the current TokenLens cost engine.
3. Google explicit context-cache storage charges are separate from cached-token read pricing.
4. Some providers publish cached-input rates but do not publish a separate cache-write rate.
5. DeepSeek pricing varies by peak and off-peak execution time.
6. Regional and long-context pricing may differ from the standard rates.
7. The current model catalog contains some names, IDs and prices that require reconciliation with the official pricing tables. In particular, OpenAI model names and rates must be aligned with the currently published model IDs before those entries are treated as verified.
8. Catalog values must not be described as verified solely because a provider pricing page exists. The exact model, API surface and rate must match.

**Maintenance rule:** Whenever a model price changes, update both `src/lib/pricing/model-catalog.ts` and this document. Then run TypeScript checks, automated tests and the production build.

**Final review date:** 2026-12-15