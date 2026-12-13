
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

import {
  DAILY_LIMIT_MICRO_USD,
  MAX_OUTPUT_TOKENS,
  calculateMaximumCost,
  calculateActualCost,
} from "./budget-core";

export { MAX_OUTPUT_TOKENS };

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

const redis =
  url && token ? new Redis({ url, token }) : null;

const rateLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "1 h"),
      prefix: "tokenlens:intake:ip",
    })
  : null;

const reserveScript = `
local current = tonumber(redis.call("GET", KEYS[1]) or "0")
local amount = tonumber(ARGV[1])
local limit = tonumber(ARGV[2])

if current + amount > limit then
  return 0
end

redis.call("INCRBY", KEYS[1], amount)
redis.call("EXPIRE", KEYS[1], 172800)

return 1
`;

const settleScript = `
local reserved = tonumber(ARGV[1])
local actual = tonumber(ARGV[2])
local current = tonumber(redis.call("GET", KEYS[1]) or "0")

if actual > reserved then
  return -1
end

local updated = math.max(0, current - reserved + actual)
redis.call("SET", KEYS[1], updated, "KEEPTTL")

return updated
`;

const releaseScript = `
local currentValue = redis.call("GET", KEYS[1])

if not currentValue then
  return 0
end

local current = tonumber(currentValue)
local reserved = tonumber(ARGV[1])

local updated = math.max(0, current - reserved)

if updated == 0 then
  redis.call("DEL", KEYS[1])
else
  redis.call("SET", KEYS[1], updated, "KEEPTTL")
end

return updated
`;

export function isSecurityConfigured() {
  return Boolean(redis && rateLimiter);
}

export async function checkIpRateLimit(ip: string) {
  if (!rateLimiter) {
    throw new Error("Redis rate limiter is not configured.");
  }

  return rateLimiter.limit(ip);
}

export async function reserveDailyBudget(
  maximumInputTokens: number
): Promise<{ amount: number; key: string } | null> {
  if (!redis) {
    throw new Error("Redis budget protection is not configured.");
  }

  const amount = calculateMaximumCost(maximumInputTokens);

  const day = new Date().toISOString().slice(0, 10);
  const key = `tokenlens:llm-budget:${day}`;

  const result = await redis.eval(
    reserveScript,
    [key],
    [amount, DAILY_LIMIT_MICRO_USD]
  );

  return Number(result) === 1
    ? { amount, key }
    : null;
}

export async function releaseDailyBudget(
  reservation: { amount: number; key: string }
) {
  if (!redis) {
    throw new Error("Redis is not configured.");
  }

  await redis.eval(
    releaseScript,
    [reservation.key],
    [reservation.amount]
  );
}

export async function settleDailyBudget(
  reservation: { amount: number; key: string },
  inputTokens: number,
  outputTokens: number
) {
  if (!redis) {
    throw new Error("Redis is not configured.");
  }

  const actual = calculateActualCost(inputTokens, outputTokens);

  const result = await redis.eval(
    settleScript,
    [reservation.key],
    [reservation.amount, actual]
  );

  if (Number(result) === -1) {
    throw new Error(
      "Actual usage exceeded the reserved budget. Reservation retained."
    );
  }
}
