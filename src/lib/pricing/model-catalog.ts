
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

  // Optional provider-specific pricing
  cachedInputPricePerMillion?: number;
  batchInputPricePerMillion?: number;
  batchOutputPricePerMillion?: number;

  // Time-dependent pricing (DeepSeek)
  peakInputPricePerMillion?: number;
  peakOutputPricePerMillion?: number;
  peakCachedInputPricePerMillion?: number;

  sourceUrl: string;
  pricingNotes?: string;
}

const OPENAI_PRICING =
  "https://platform.openai.com/pricing";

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

export const MODEL_CATALOG: ModelPricing[] = [
  // --------------------------------------------------
  // OPENAI
  // --------------------------------------------------

  {
    id: "gpt-6.2-astra",
    name: "GPT-6.2 Astra",
    provider: "OpenAI",
    tier: "flagship",
    inputPricePerMillion: 8,
    outputPricePerMillion: 40,
    cachedInputPricePerMillion: 0.4,
    sourceUrl: OPENAI_PRICING,
    pricingNotes: "Standard short-context pricing.",
  },
  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "OpenAI",
    tier: "mid",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.1,
    sourceUrl: OPENAI_PRICING,
    pricingNotes: "Standard short-context pricing.",
  },
  {
    id: "gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    provider: "OpenAI",
    tier: "small",
    inputPricePerMillion: 0.5,
    outputPricePerMillion: 2.5,
    cachedInputPricePerMillion: 0.025,
    sourceUrl: OPENAI_PRICING,
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "OpenAI",
    tier: "small",
    inputPricePerMillion: 0.05,
    outputPricePerMillion: 0.25,
    cachedInputPricePerMillion: 0.005,
    sourceUrl: OPENAI_PRICING,
  },

  // --------------------------------------------------
  // ANTHROPIC
  // --------------------------------------------------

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
    pricingNotes: "Pricing shown for prompts up to 100K tokens. Higher rates apply above 100K.",
  },

  // --------------------------------------------------
  // GOOGLE GEMINI
  // --------------------------------------------------

  {
    id: "gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro Preview",
    provider: "Google",
    tier: "flagship",
    inputPricePerMillion: 2,
    outputPricePerMillion: 12,
    cachedInputPricePerMillion: 0.2,
    batchInputPricePerMillion: 1,
    batchOutputPricePerMillion: 6,
    sourceUrl: GOOGLE_PRICING,
    pricingNotes: "Pricing for prompts up to 200K tokens.",
  },
  {
    id: "gemini-3-flash-preview",
    name: "Gemini 3 Flash Preview",
    provider: "Google",
    tier: "mid",
    inputPricePerMillion: 0.5,
    outputPricePerMillion: 3,
    cachedInputPricePerMillion: 0.05,
    batchInputPricePerMillion: 0.25,
    batchOutputPricePerMillion: 1.5,
    sourceUrl: GOOGLE_PRICING,
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash-Lite",
    provider: "Google",
    tier: "small",
    inputPricePerMillion: 0.25,
    outputPricePerMillion: 1.5,
    cachedInputPricePerMillion: 0.025,
    batchInputPricePerMillion: 0.125,
    batchOutputPricePerMillion: 0.75,
    sourceUrl: GOOGLE_PRICING,
  },

  // --------------------------------------------------
  // MISTRAL
  // --------------------------------------------------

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
    id: "ministral-3-3b",
    name: "Ministral 3 3B",
    provider: "Mistral",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.1,
    cachedInputPricePerMillion: 0.01,
    sourceUrl: MISTRAL_PRICING,
  },

  // --------------------------------------------------
  // DEEPSEEK
  // --------------------------------------------------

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
    pricingNotes: "Base rates are off-peak. Peak rates apply during provider-defined UTC hours.",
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
    pricingNotes: "Base rates are off-peak. Peak rates apply during provider-defined UTC hours.",
  },

  // --------------------------------------------------
  // TOGETHER AI
  // --------------------------------------------------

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
    id: "qwen3.8-flash",
    name: "Qwen3.8 Flash",
    provider: "Together",
    tier: "mid",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.47,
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
];

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

export function getModelsByProvider(provider: Provider) {
  return MODEL_CATALOG.filter(
    (model) => model.provider === provider
  );
}

export function getModelById(modelId: string) {
  return MODEL_CATALOG.find(
    (model) => model.id === modelId
  );
}
