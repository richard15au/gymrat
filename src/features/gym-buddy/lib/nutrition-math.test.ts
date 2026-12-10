import { describe, expect, it } from "vitest";

import { calculateNutritionTargets } from "./nutrition-math";

describe("calculateNutritionTargets", () => {
  it("computes a sustainable calorie deficit and high protein target for a cut", () => {
    const result = calculateNutritionTargets({
      weightKg: 80,
      heightCm: 178,
      age: 28,
      sex: "male",
      activityLevel: "moderate",
      goal: "cut",
      deficitCalories: 450,
    });

    expect(result.tdee).toBeGreaterThan(2400);
    expect(result.dailyCalorieTarget).toBe(result.tdee - 450);
    expect(result.dailyProteinGrams).toBe(160);
    expect(result.dailyFatGrams).toBe(64);
    expect(result.dailyCarbsGrams).toBeGreaterThan(100);
  });

  it("enforces a safe calorie floor on aggressive cuts", () => {
    const result = calculateNutritionTargets({
      weightKg: 52,
      heightCm: 158,
      age: 30,
      sex: "female",
      activityLevel: "sedentary",
      goal: "cut",
      deficitCalories: 750,
    });

    expect(result.dailyCalorieTarget).toBeGreaterThanOrEqual(1200);
  });
});
