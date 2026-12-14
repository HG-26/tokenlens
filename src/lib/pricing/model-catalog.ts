
import type { Provider } from "@/types/workload";

export type ModelTier = "flagship" | "mid" | "small";

export interface ModelPricing {
  id: string;
  name: string;
  provider: Provider;
  tier: ModelTier;

  // USD per 1 million tokens
  inputPricePerMillion: number;
  outputPricePerMillion: number;

  // Only published cache-read prices are included.
  cachedInputPricePerMillion?: number;

  // Only published batch prices are included.
  batchInputPricePerMillion?: number;
  batchOutputPricePerMillion?: number;

  // DeepSeek peak-hour pricing.
  peakInputPricePerMillion?: number;
  peakOutputPricePerMillion?: number;
  peakCachedInputPricePerMillion?: number;

  sourceUrl: string;
  pricingNotes?: string;
}

const OPENAI_PRICING =
  "https://developers.openai.com/api/docs/pricing";

const ANTHROPIC_PRICING =
  "https://platform.claude.com/docs/en/about-claude/pricing";

const GOOGLE_PRICING =
  "https://ai.google.dev/gemini-api/docs/pricing";

const MISTRAL_PRICING =
  "https://docs.mistral.ai/inference/pricing";

const DEEPSEEK_PRICING =
  "https://api-docs.deepseek.com/quick_start/pricing/";

const TOGETHER_PRICING =
  "https://www.together.ai/pricing";

const GROQ_PRICING =
  "https://console.groq.com/docs/models";

export const MODEL_CATALOG: ModelPricing[] = [
  // ==================================================
  // OPENAI
  // ==================================================

  {
    id: "gpt-6-astra",
    name: "GPT-6 Astra",
    provider: "OpenAI",
    tier: "flagship",
    inputPricePerMillion: 5,
    outputPricePerMillion: 25,
    cachedInputPricePerMillion: 0.5,
    batchInputPricePerMillion: 2.5,
    batchOutputPricePerMillion: 12.5,
    sourceUrl: OPENAI_PRICING,
    pricingNotes:
      "Standard short-context pricing. Batch pricing uses the published 50% discount.",
  },
  {
    id: "gpt-6.1-sol",
    name: "GPT-6.1 Sol",
    provider: "OpenAI",
    tier: "mid",
    inputPricePerMillion: 1,
    outputPricePerMillion: 5,
    cachedInputPricePerMillion: 0.05,
    batchInputPricePerMillion: 0.5,
    batchOutputPricePerMillion: 2.5,
    sourceUrl: OPENAI_PRICING,
    pricingNotes: "Standard pricing.",
  },
  {
    id: "gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    provider: "OpenAI",
    tier: "mid",
    inputPricePerMillion: 0.5,
    outputPricePerMillion: 2.5,
    cachedInputPricePerMillion: 0.025,
    batchInputPricePerMillion: 0.25,
    batchOutputPricePerMillion: 1.25,
    sourceUrl: OPENAI_PRICING,
    pricingNotes: "Efficient model for visual reasoning and writing.",
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "OpenAI",
    tier: "small",
    inputPricePerMillion: 0.05,
    outputPricePerMillion: 0.25,
    cachedInputPricePerMillion: 0.005,
    batchInputPricePerMillion: 0.025,
    batchOutputPricePerMillion: 0.125,
    sourceUrl: OPENAI_PRICING,
    pricingNotes: "Cost-sensitive, high-volume workloads.",
  },
  {
    id: "gpt-4.1-mini",
    name: "GPT-4.1 mini",
    provider: "OpenAI",
    tier: "small",
    inputPricePerMillion: 0.4,
    outputPricePerMillion: 1.6,
    cachedInputPricePerMillion: 0.1,
    batchInputPricePerMillion: 0.2,
    batchOutputPricePerMillion: 0.8,
    sourceUrl: OPENAI_PRICING,
    pricingNotes:
      "Earlier-generation model. Verify availability before production use.",
  },

  // ==================================================
  // ANTHROPIC
  // ==================================================

  {
    id: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    provider: "Anthropic",
    tier: "flagship",
    inputPricePerMillion: 8,
    outputPricePerMillion: 40,
    cachedInputPricePerMillion: 0.2,
    batchInputPricePerMillion: 4,
    batchOutputPricePerMillion: 20,
    sourceUrl: ANTHROPIC_PRICING,
    pricingNotes: "Cache-read price. Cache-write pricing is not modeled.",
  },
  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    provider: "Anthropic",
    tier: "flagship",
    inputPricePerMillion: 4,
    outputPricePerMillion: 20,
    cachedInputPricePerMillion: 0.2,
    batchInputPricePerMillion: 2,
    batchOutputPricePerMillion: 10,
    sourceUrl: ANTHROPIC_PRICING,
    pricingNotes: "Cache-read price. Cache-write pricing is not modeled.",
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "Anthropic",
    tier: "mid",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.1,
    batchInputPricePerMillion: 1,
    batchOutputPricePerMillion: 5,
    sourceUrl: ANTHROPIC_PRICING,
    pricingNotes: "Cache-read price. Cache-write pricing is not modeled.",
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "Anthropic",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.01,
    batchInputPricePerMillion: 0.05,
    batchOutputPricePerMillion: 0.25,
    sourceUrl: ANTHROPIC_PRICING,
    pricingNotes:
      "Rates apply to prompts up to 100K tokens. Higher rates apply above 100K tokens.",
  },

  // ==================================================
  // GOOGLE GEMINI
  // ==================================================

  {
    id: "gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro Preview",
    provider: "Google",
    tier: "flagship",
    inputPricePerMillion: 2,
    outputPricePerMillion: 12,
    cachedInputPricePerMillion: 0.2,
    sourceUrl: GOOGLE_PRICING,
    pricingNotes:
      "Global standard pricing for prompts up to 200K tokens. Preview model.",
  },
  {
    id: "gemini-3.8-flash",
    name: "Gemini 3.8 Flash",
    provider: "Google",
    tier: "mid",
    inputPricePerMillion: 0.75,
    outputPricePerMillion: 3.75,
    cachedInputPricePerMillion: 0.075,
    sourceUrl: GOOGLE_PRICING,
    pricingNotes:
      "Global standard pricing through December 31, 2026. Pricing changes January 1, 2027.",
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash-Lite",
    provider: "Google",
    tier: "small",
    inputPricePerMillion: 0.125,
    outputPricePerMillion: 0.75,
    cachedInputPricePerMillion: 0.0125,
    sourceUrl: GOOGLE_PRICING,
    pricingNotes: "Global standard text pricing.",
  },

  // ==================================================
  // MISTRAL
  // ==================================================

  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "Mistral",
    tier: "flagship",
    inputPricePerMillion: 0.7,
    outputPricePerMillion: 2.1,
    cachedInputPricePerMillion: 0.07,
    sourceUrl: MISTRAL_PRICING,
  },
  {
    id: "mistral-small-4",
    name: "Mistral Small 4",
    provider: "Mistral",
    tier: "mid",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.6,
    cachedInputPricePerMillion: 0.015,
    sourceUrl: MISTRAL_PRICING,
  },
  {
    id: "ministral-3-14b",
    name: "Ministral 3 14B",
    provider: "Mistral",
    tier: "mid",
    inputPricePerMillion: 0.2,
    outputPricePerMillion: 0.2,
    cachedInputPricePerMillion: 0.02,
    sourceUrl: MISTRAL_PRICING,
  },
  {
    id: "ministral-3-8b",
    name: "Ministral 3 8B",
    provider: "Mistral",
    tier: "small",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.15,
    cachedInputPricePerMillion: 0.015,
    sourceUrl: MISTRAL_PRICING,
  },
  {
    id: "ministral-3-3b",
    name: "Ministral 3 3B",
    provider: "Mistral",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.1,
    cachedInputPricePerMillion: 0.01,
    sourceUrl: MISTRAL_PRICING,
  },

  // ==================================================
  // DEEPSEEK
  // ==================================================

  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "DeepSeek",
    tier: "flagship",
    inputPricePerMillion: 0.66,
    outputPricePerMillion: 1.98,
    cachedInputPricePerMillion: 0.022,
    peakInputPricePerMillion: 1.32,
    peakOutputPricePerMillion: 3.96,
    peakCachedInputPricePerMillion: 0.044,
    sourceUrl: DEEPSEEK_PRICING,
    pricingNotes:
      "Off-peak rates. Peak rates apply during provider-defined UTC hours. Official API currently lists two model families.",
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "DeepSeek",
    tier: "small",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.6,
    cachedInputPricePerMillion: 0.003,
    peakInputPricePerMillion: 0.3,
    peakOutputPricePerMillion: 1.2,
    peakCachedInputPricePerMillion: 0.006,
    sourceUrl: DEEPSEEK_PRICING,
    pricingNotes:
      "Off-peak rates. Peak rates apply during provider-defined UTC hours.",
  },

  // ==================================================
  // TOGETHER AI
  // Hosted open-weight and third-party models
  // ==================================================

  {
    id: "glm-5.3",
    name: "GLM-5.3",
    provider: "Together",
    tier: "flagship",
    inputPricePerMillion: 1.26,
    outputPricePerMillion: 3.96,
    cachedInputPricePerMillion: 0.234,
    sourceUrl: TOGETHER_PRICING,
  },
  {
    id: "kimi-k3.1-pro",
    name: "Kimi K3.1 Pro",
    provider: "Together",
    tier: "flagship",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.2,
    sourceUrl: TOGETHER_PRICING,
  },
  {
    id: "qwen4-max",
    name: "Qwen4 Max",
    provider: "Together",
    tier: "flagship",
    inputPricePerMillion: 1.5,
    outputPricePerMillion: 4.5,
    cachedInputPricePerMillion: 0.075,
    sourceUrl: TOGETHER_PRICING,
  },
  {
    id: "deepseek-v4.1-flash-together",
    name: "DeepSeek V4.1 Flash (Together)",
    provider: "Together",
    tier: "mid",
    inputPricePerMillion: 0.3,
    outputPricePerMillion: 1.2,
    cachedInputPricePerMillion: 0.006,
    sourceUrl: TOGETHER_PRICING,
  },
  {
    id: "qwen3.8-flash",
    name: "Qwen3.8 Flash",
    provider: "Together",
    tier: "small",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.47,
    sourceUrl: TOGETHER_PRICING,
  },
  {
    id: "minimax-m3.1-flash",
    name: "MiniMax M3.1 Flash",
    provider: "Together",
    tier: "small",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.6,
    cachedInputPricePerMillion: 0.015,
    sourceUrl: TOGETHER_PRICING,
  },
  {
    id: "glm-5.3-flash",
    name: "GLM-5.3 Flash",
    provider: "Together",
    tier: "small",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.03,
    sourceUrl: TOGETHER_PRICING,
  },
  {
    id: "qwen3.5-9b",
    name: "Qwen3.5 9B",
    provider: "Together",
    tier: "small",
    inputPricePerMillion: 0.17,
    outputPricePerMillion: 0.25,
    sourceUrl: TOGETHER_PRICING,
  },
  {
    id: "glm-5.2",
    name: "GLM-5.2",
    provider: "Together",
    tier: "mid",
    inputPricePerMillion: 1.4,
    outputPricePerMillion: 4.4,
    cachedInputPricePerMillion: 0.26,
    sourceUrl: TOGETHER_PRICING,
  },

  // ==================================================
  // GROQ
  // Hosted open-weight models
  // ==================================================

  {
    id: "openai/gpt-oss-120b",
    name: "GPT-OSS 120B",
    provider: "Groq",
    tier: "flagship",
    inputPricePerMillion: 0.33,
    outputPricePerMillion: 0.71,
    sourceUrl: GROQ_PRICING,
    pricingNotes:
      "Production model. No batch or cached-input rate assumed.",
  },
  {
    id: "qwen/qwen3.8-27b",
    name: "Qwen 3.8 27B",
    provider: "Groq",
    tier: "mid",
    inputPricePerMillion: 0.8,
    outputPricePerMillion: 4,
    sourceUrl: GROQ_PRICING,
    pricingNotes:
      "Preview model. Evaluation use only; availability may change.",
  },
  {
    id: "openai/gpt-oss-20b",
    name: "GPT-OSS 20B",
    provider: "Groq",
    tier: "small",
    inputPricePerMillion: 0.17,
    outputPricePerMillion: 0.36,
    sourceUrl: GROQ_PRICING,
    pricingNotes:
      "Production model. No batch or cached-input rate assumed.",
  },
];

// ==================================================
// HELPER FUNCTIONS
// ==================================================

export function getModelsByProvider(provider: Provider) {
  return MODEL_CATALOG.filter(
    (model) => model.provider === provider
  );
}

export function getModelById(modelId: string) {
  const normalizedId = modelId.trim().toLowerCase();

  return MODEL_CATALOG.find(
    (model) =>
      model.id.toLowerCase() === normalizedId ||
      model.name.trim().toLowerCase() === normalizedId
  );
}
