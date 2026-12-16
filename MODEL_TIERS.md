# MODEL_TIERS.md

## 1. Purpose

This document defines how TokenLens groups available LLMs into three capability tiers for workload recommendations:

- **Flagship:** Models assigned to demanding reasoning, complex coding, and multi-step tasks.
- **Mid-tier:** Models balancing capability, speed, and cost for everyday production workloads.
- **Small:** Lower-cost models intended for simpler, repetitive, high-volume tasks.

These tiers are recommendation categories, not universal quality rankings. A model's suitability depends on the task, prompt, evaluation criteria, latency requirements, and actual workload data.

TokenLens currently includes **31 model entries across 7 providers**.

## 2. Tiering Methodology

TokenLens uses the following evidence:

1. Official provider model descriptions and recommended use cases.
2. Published model cards and benchmark results, where available.
3. Relative model positioning within each provider's model family.
4. Engineering judgment for cross-provider comparisons where equivalent benchmark evidence is unavailable.

**Important:** TokenLens does not claim to have independently benchmarked every model. Recommendations should be validated against a team's own prompts and evaluation dataset before production use.

## 3. Provider Model Tiers

### 3.1 OpenAI

| Tier | Models | Intended workloads |
|---|---|---|
| Flagship | GPT-6 Astra | Complex reasoning, coding, agentic workflows |
| Mid-tier | GPT-6.1 Sol, GPT-6.1 Terra | Everyday coding, visual understanding, structured work |
| Small | GPT-6 Luna, GPT-4.1 mini | Extraction, classification, simple summaries |

**Source:** https://developers.openai.com/api/docs/models

The catalog places Astra in the flagship tier, Sol and Terra in the mid-tier, and Luna and GPT-4.1 mini in the small tier.

GPT-4.1 mini is an earlier-generation model. Its availability should be verified before production use.

### 3.2 Anthropic

| Tier | Models | Intended workloads |
|---|---|---|
| Flagship | Claude Fable 5.2, Claude Opus 5.5 | Demanding reasoning, long-horizon agents, complex coding |
| Mid-tier | Claude Sonnet 5.5 | Coding, content generation, data analysis, tool use |
| Small | Claude Haiku 5.5 | Classification, extraction, routing, high-volume tasks |

**Sources:**
- https://platform.claude.com/docs/en/models/overview
- https://platform.claude.com/docs/en/about-claude/models/choosing-a-model

The catalog uses three capability tiers for Anthropic models. These assignments are intended as recommendation categories rather than independently measured performance rankings.

### 3.3 Google Gemini

| Tier | Models | Intended workloads |
|---|---|---|
| Flagship | Gemini 3.1 Pro Preview | Complex reasoning and high-complexity workflows |
| Mid-tier | Gemini 3.8 Flash | Coding, agentic workflows, multi-step tasks |
| Small | Gemini 3.1 Flash-Lite | Cost-sensitive, high-volume processing |

**Sources:**
- https://docs.cloud.google.com/gemini/platform/models/google-models
- https://docs.cloud.google.com/gemini/platform/models/guides/gemini-3-8-flash
- https://docs.cloud.google.com/gemini/platform/models/gemini/3-1-flash-lite

The catalog places Pro Preview in the flagship tier, Flash in the mid-tier, and Flash-Lite in the small tier.

Preview model availability and pricing should be checked before production use.

### 3.4 Mistral

| Tier | Models | Intended workloads |
|---|---|---|
| Flagship | Mistral Large 4 | Complex reasoning, coding, demanding general-purpose tasks |
| Mid-tier | Mistral Small 4, Ministral 3 14B | General-purpose tasks, coding, structured processing |
| Small | Ministral 3 8B, Ministral 3 3B | Simple extraction, classification, repetitive tasks |

**Source:** https://docs.mistral.ai/models

The relative placement of Small 4 and Ministral 3 14B is a catalog-level engineering judgment, not a claim that they have identical benchmark performance.

### 3.5 DeepSeek

| Tier | Models | Intended workloads |
|---|---|---|
| Flagship | DeepSeek V4 Pro | Complex reasoning and demanding multi-step work |
| Mid-tier | No model currently assigned | Not represented in the current catalog |
| Small | DeepSeek V4.1 Flash | High-throughput chat, agents, tool use, and cost-sensitive workloads |

**Sources:**
- https://api-docs.deepseek.com/updates/
- https://deepseek.com/en/news/deepseek-v4-1-flash/

The current TokenLens catalog contains two DeepSeek entries: V4 Pro and V4.1 Flash.

No artificial mid-tier model is added simply to make the provider appear to have three tiers.

### 3.6 Together AI

Together hosts models developed by different organizations. The following tiers represent TokenLens's classification of the models included in its catalog.

| Tier | Models | Intended workloads |
|---|---|---|
| Flagship | GLM-5.3, Kimi K3.1 Pro, Qwen4 Max | Complex reasoning, advanced coding, multi-step work |
| Mid-tier | DeepSeek V4.1 Flash (Together), GLM-5.2 | General-purpose reasoning and production workloads |
| Small | Qwen3.8 Flash, MiniMax M3.1 Flash, GLM-5.3 Flash, Qwen3.5 9B | High-volume and cost-sensitive tasks |

**Sources:**
- https://www.together.ai/models
- https://www.together.ai/compare
- https://www.together.ai/pricing

Together hosts models developed by different organizations. The tier placement is an engineering classification based on model family, published positioning, and intended workload.

It is not a claim that every model in one tier performs equally or that all models have been compared using the same benchmark.

### 3.7 Groq

| Tier | Models | Intended workloads |
|---|---|---|
| Flagship | GPT-OSS 120B | More demanding reasoning and general-purpose tasks |
| Mid-tier | Qwen 3.8 27B | General-purpose processing and coding |
| Small | GPT-OSS 20B | High-volume, cost-sensitive processing |

**Source:** https://console.groq.com/docs/models

Groq provides hosted inference for models developed by other organizations. The tiers represent the model choices in TokenLens, not a proprietary Groq model-quality ranking.

The Qwen 3.8 27B entry is marked as a preview model in the catalog. Availability may change.

## 4. Task-Specific Quality Requirements

TokenLens supports six workload categories. The following table describes the default minimum tier to consider for each task.

| Task type | Flagship required | Good enough | Cheapest to evaluate |
|---|---|---|---|
| Chat | Flagship | Mid-tier | Small |
| Classification / Extraction | Mid-tier | Small | Small |
| Summarisation | Mid-tier | Small | Small |
| Code Generation | Flagship | Mid-tier | Small |
| RAG / Q&A | Flagship | Mid-tier | Small |
| Agentic / Multi-step | Flagship | Mid-tier | Small |

These are starting points, not fixed quality guarantees.

For example, a simple FAQ chatbot may work well with a small model, while a RAG workload involving complex reasoning may need a flagship model.

Similarly, code generation can range from simple boilerplate to complex multi-file changes. The required tier depends on the difficulty and the quality expectations.

## 5. Quality Requirement Interpretation

TokenLens uses three quality preferences:

### Must Stay Frontier

- Preserve the current model's capability level.
- Do not recommend a lower tier merely because it is cheaper.
- Prioritize quality over estimated savings.

### Good Enough

- Consider models at the same or a lower tier.
- Prefer a lower-cost model when its intended capabilities fit the workload.
- Highlight the capability trade-off.

### Cheapest That Works

- Consider the lowest-cost eligible model.
- Allow routing of simpler requests to a smaller model.
- Clearly disclose that quality must be validated using actual workload examples.

## 6. Where Engineering Judgment Is Used

The following decisions are explicit assumptions in TokenLens:

1. Provider tiers are based primarily on each provider's own model positioning.
2. Cross-provider tiers are approximate. A flagship from one provider is not guaranteed to outperform another provider's mid-tier model.
3. Task-to-tier mappings are initial heuristics, not measured quality thresholds.
4. Small models may be suitable for classification and extraction, but accuracy must be tested on real examples.
5. RAG quality depends on retrieval quality, context construction, and answer generation—not only the model.
6. Agentic performance depends on tool reliability, prompt design, context management, and the number of reasoning steps.
7. The cheapest model is not automatically the best choice if it causes more retries, corrections, or failed requests.
8. A provider may have no model assigned to a particular tier. TokenLens does not invent catalog entries to fill tier gaps.

## 7. Benchmark and Evaluation Strategy

TokenLens uses official model documentation and published benchmark information as supporting evidence. It does not currently run a standardized benchmark suite across every catalog model.

For a production deployment, teams should evaluate candidate models on the same representative workload.

Suggested evaluation dimensions:

| Dimension | What to measure |
|---|---|
| Accuracy | Correctness against expected answers |
| Task completion | Whether the requested task was completed |
| Code quality | Test pass rate and functional correctness |
| RAG quality | Groundedness and answer relevance |
| Classification | Precision, recall, and F1 score |
| Latency | Median and p95 response time |
| Cost | Actual cost per successful task |

A lower-cost model should replace the current model only when it meets the team's minimum quality requirements.

## 8. Recommendation Limitations

- Model capabilities and API availability change over time.
- Provider benchmark results may use different datasets and evaluation methods.
- Preview models may change before general availability.
- TokenLens does not guarantee that a tier assignment predicts performance on a specific customer's data.
- The current tiering system is deterministic and rule-based; it does not independently execute model evaluations.
- The catalog's tier assignments describe the models currently included in TokenLens, not every model offered by each provider.

**Future improvement:** Add customer-specific evaluation datasets and measured quality scores so recommendations can move from general model-family heuristics to workload-specific evidence.

## 9. Review Process

Review this document whenever:

- A provider releases or retires a model.
- Official model positioning changes.
- New benchmark or model-card evidence becomes available.
- A model's API identifier changes.
- Internal evaluation results show that a model belongs in a different tier.

After changing a tier assignment, update the model catalog and run:

```bash
npx tsc --noEmit
npm test
npm run build
```

**Last reviewed:** December 16, 2026