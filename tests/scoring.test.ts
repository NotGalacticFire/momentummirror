import { describe, expect, it } from "vitest";
import { calculateMomentumScore, calculateStreak } from "../lib/scoring";

describe("scoring", () => {
  it("adds bonus when at least one done and zero skipped", () => {
    expect(calculateMomentumScore(1, 0)).toBe(15);
  });

  it("clamps momentum to zero when negatives dominate", () => {
    expect(calculateMomentumScore(0, 5)).toBe(0);
  });

  it("streak continues through a single zero day", () => {
    const days = [
      { date: "2024-01-01", doneCount: 1 },
      { date: "2024-01-02", doneCount: 0 },
      { date: "2024-01-03", doneCount: 1 }
    ];
    expect(calculateStreak(days)).toBe(2);
  });

  it("streak resets after two consecutive zero days", () => {
    const days = [
      { date: "2024-01-01", doneCount: 1 },
      { date: "2024-01-02", doneCount: 0 },
      { date: "2024-01-03", doneCount: 0 }
    ];
    expect(calculateStreak(days)).toBe(0);
  });
});
