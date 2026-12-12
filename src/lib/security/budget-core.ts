
export const DAILY_LIMIT_MICRO_USD = 5_000_000;
export const INPUT_RATE_MICRO_USD = 0.4;
export const OUTPUT_RATE_MICRO_USD = 1.6;
export const MAX_OUTPUT_TOKENS = 800;

export function calculateMaximumCost(inputTokens: number) {
  return Math.ceil(
    inputTokens * INPUT_RATE_MICRO_USD +
    MAX_OUTPUT_TOKENS * OUTPUT_RATE_MICRO_USD
  );
}

export function calculateActualCost(
  inputTokens: number,
  outputTokens: number
) {
  return Math.ceil(
    inputTokens * INPUT_RATE_MICRO_USD +
    outputTokens * OUTPUT_RATE_MICRO_USD
  );
}

export function canReserve(
  current: number,
  amount: number,
  limit = DAILY_LIMIT_MICRO_USD
) {
  return current + amount <= limit;
}

export function settleReservation(
  current: number,
  reserved: number,
  actual: number
) {
  if (actual > reserved) {
    throw new Error("Actual cost exceeds reservation.");
  }

  return Math.max(0, current - reserved + actual);
}
