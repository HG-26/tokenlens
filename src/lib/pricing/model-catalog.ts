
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

  cachedInputPricePerMillion?: number;
  batchInputPricePerMillion?: number;
  batchOutputPricePerMillion?: number;

  peakInputPricePerMillion?: number;
  peakOutputPricePerMillion?: number;
  peakCachedInputPricePerMillion?: number;

  sourceUrl: string;
  pricingNotes?: string;
}

const OPENAI_PRICING = "https://platform.openai.com/pricing";
const ANTHROPIC_PRICING =
  "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE_PRICING = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL_PRICING = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK_PRICING =
  "https://api-docs.deepseek.com/quick_start/pricing/";
const TOGETHER_PRICING = "https://www.together.ai/pricing";
const GROQ_PRICING = "https://console.groq.com/docs/models";

export const MODEL_CATALOG: ModelPricing[] = [
  // --------------------------------------------------
  // OPENAI
  // --------------------------------------------------

  {
    id: "gpt-6-astra",
    name: "GPT-6 Astra",
    provider: "OpenAI",
    tier: "flagship",
    inputPricePerMillion: 5,
    outputPricePerMillion: 25,
    cachedInputPricePerMillion: 0.5,
    sourceUrl: OPENAI_PRICING,
    pricingNotes: "Standard short-context pricing.",
  },
  {
    id: "gpt-6.1-sol",
    name: "GPT-6.1 Sol",
    provider: "OpenAI",
    tier: "mid",
    inputPricePerMillion: 1,
    outputPricePerMillion: 5,
    cachedInputPricePerMillion: 0.05,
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
    pricingNotes: "Standard short-context pricing.",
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
    pricingNotes: "Standard short-context pricing.",
  },
  {
    id: "gpt-4.1-mini",
    name: "GPT-4.1 mini",
    provider: "OpenAI",
    tier: "small",
    inputPricePerMillion: 0.4,
    outputPricePerMillion: 1.6,
    cachedInputPricePerMillion: 0.1,
    sourceUrl: OPENAI_PRICING,
    pricingNotes:
      "Legacy model pricing. Verify current API availability before production use.",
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
    pricingNotes:
      "Rates shown for prompts up to 100K tokens. Higher rates apply above 100K.",
  },

  // --------------------------------------------------
  // GOOGLE GEMINI
  // --------------------------------------------------

  {
    id: "gemini-3.8-flash",
    name: "Gemini 3.8 Flash",
    provider: "Google",
    tier: "flagship",
    inputPricePerMillion: 0.75,
    outputPricePerMillion: 3.75,
    cachedInputPricePerMillion: 0.075,
    sourceUrl: GOOGLE_PRICING,
    pricingNotes:
      "Standard pricing through December 31, 2026. Prices change January 1, 2027.",
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash-Lite",
    provider: "Google",
    tier: "mid",
    inputPricePerMillion: 0.25,
    outputPricePerMillion: 1.5,
    cachedInputPricePerMillion: 0.025,
    batchInputPricePerMillion: 0.125,
    batchOutputPricePerMillion: 0.75,
    sourceUrl: GOOGLE_PRICING,
    pricingNotes: "Standard text pricing.",
  },
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    provider: "Google",
    tier: "small",
    inputPricePerMillion: 0.3,
    outputPricePerMillion: 2.5,
    cachedInputPricePerMillion: 0.03,
    sourceUrl: GOOGLE_PRICING,
    pricingNotes: "Standard pricing.",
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
    pricingNotes:
      "Off-peak rates. Peak rates apply during provider-defined UTC hours.",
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
    id: "deepseek-v4.1-flash-together",
    name: "DeepSeek V4.1 Flash (Together)",
    provider: "Together",
    tier: "small",
    inputPricePerMillion: 0.3,
    outputPricePerMillion: 1.2,
    cachedInputPricePerMillion: 0.006,
    sourceUrl: TOGETHER_PRICING,
  },

  // --------------------------------------------------
  // GROQ
  // --------------------------------------------------

  {
    id: "openai/gpt-oss-120b",
    name: "GPT-OSS 120B",
    provider: "Groq",
    tier: "flagship",
    inputPricePerMillion: 0.33,
    outputPricePerMillion: 0.71,
    batchInputPricePerMillion: 0.165,
    batchOutputPricePerMillion: 0.355,
    sourceUrl: GROQ_PRICING,
    pricingNotes:
      "Production model. Batch API pricing is 50% lower than synchronous pricing.",
  },
  {
    id: "openai/gpt-oss-20b",
    name: "GPT-OSS 20B",
    provider: "Groq",
    tier: "mid",
    inputPricePerMillion: 0.17,
    outputPricePerMillion: 0.36,
    batchInputPricePerMillion: 0.085,
    batchOutputPricePerMillion: 0.18,
    sourceUrl: GROQ_PRICING,
    pricingNotes:
      "Production model. Batch API pricing is 50% lower than synchronous pricing.",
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
  const normalizedId = modelId.trim().toLowerCase();

  return MODEL_CATALOG.find(
    (model) =>
      model.id.toLowerCase() === normalizedId ||
      model.name.trim().toLowerCase() === normalizedId
  );
}
