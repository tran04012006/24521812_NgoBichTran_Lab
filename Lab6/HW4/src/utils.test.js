import { describe, it, expect } from "vitest";

import {
  calculatePoints,
  calculateGoalDifference,
  calculateLosingStreak,
  calculateRelegationGap,
} from "./utils";

import { teams, recentResults } from "./data";

describe("Football dashboard calculations", () => {
  it("calculates league points correctly", () => {
    expect(
      calculatePoints({
        won: 4,
        drawn: 3,
      })
    ).toBe(15);
  });

  it("calculates goal difference correctly", () => {
    expect(
      calculateGoalDifference({
        gf: 30,
        ga: 20,
      })
    ).toBe(10);
  });

  it("calculates the current losing streak", () => {
    expect(calculateLosingStreak(recentResults)).toBe(4);
  });

  it("returns zero when the team has not lost consecutively", () => {
    expect(
      calculateLosingStreak(["L", "W", "L", "D"])
    ).toBe(0);
  });

  // Mock data places Man Dan FC 18th (15 pts); 17th (Everton, 18 pts)
  // is the last safe club, so 18 - 15 + 1 = 4 points are needed.
  it("calculates Man Dan FC's relegation gap", () => {
    expect(
      calculateRelegationGap(teams, "Man Dan FC")
    ).toBe(4);
  });

  it("returns null for an unknown team", () => {
    expect(
      calculateRelegationGap(teams, "Unknown FC")
    ).toBeNull();
  });
});
