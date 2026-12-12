
import { describe, it, expect } from "vitest";

import {
  DAILY_LIMIT_MICRO_USD,
  calculateMaximumCost,
  calculateActualCost,
  canReserve,
  settleReservation,
} from "./budget-core";

describe("TokenLens daily budget protection", () => {
  it("calculates maximum request cost correctly", () => {
    expect(calculateMaximumCost(1000)).toBe(1680);
  });

  it("calculates actual usage cost correctly", () => {
    expect(calculateActualCost(1000, 500)).toBe(1200);
  });

  it("allows a reservation within the $5 daily limit", () => {
    expect(canReserve(0, 1000)).toBe(true);
  });

  it("rejects a reservation that exceeds the daily limit", () => {
    expect(
      canReserve(DAILY_LIMIT_MICRO_USD, 1)
    ).toBe(false);
  });

  it("settles unused reserved budget correctly", () => {
    expect(
      settleReservation(5000, 2000, 1200)
    ).toBe(4200);
  });

  it("rejects actual usage greater than the reservation", () => {
    expect(() => settleReservation(5000, 1000, 1200))
      .toThrow("Actual cost exceeds reservation.");
  });
});
