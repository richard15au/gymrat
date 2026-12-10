export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type NutritionGoal = "cut" | "maintain" | "bulk";
export type BiologicalSex = "male" | "female" | "other";

export interface CalorieTargetInput {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: BiologicalSex;
  activityLevel: ActivityLevel;
  goal: NutritionGoal;
  deficitCalories?: number;
}

export interface CalorieTargetResult {
  bmr: number;
  tdee: number;
  dailyCalorieTarget: number;
  dailyProteinGrams: number;
  dailyCarbsGrams: number;
  dailyFatGrams: number;
  deficitCalories: number;
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/**
 * Mifflin-St Jeor equation with high-protein macro split tailored for gym-goers.
 */
export function calculateNutritionTargets(input: CalorieTargetInput): CalorieTargetResult {
  const { weightKg, heightCm, age, sex, activityLevel, goal } = input;

  const sexOffset = sex === "male" ? 5 : sex === "female" ? -161 : -78;
  const bmr = Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + sexOffset);
  const tdee = Math.round(bmr * (ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.55));

  const requestedDeficit = Math.max(150, Math.min(750, input.deficitCalories ?? 400));
  const minSafeCalories = sex === "female" ? 1200 : 1500;

  let dailyCalorieTarget = tdee;
  if (goal === "cut") {
    dailyCalorieTarget = Math.max(minSafeCalories, tdee - requestedDeficit);
  } else if (goal === "bulk") {
    dailyCalorieTarget = tdee + 300;
  }

  // Higher protein during a cut (~2.0g/kg) to preserve lean mass; ~1.8g/kg otherwise
  const proteinPerKg = goal === "cut" ? 2.0 : 1.8;
  const dailyProteinGrams = Math.round(weightKg * proteinPerKg);

  // Healthy minimum dietary fat (~0.8g/kg)
  const dailyFatGrams = Math.round(Math.max(45, weightKg * 0.8));

  const remainingCalories = Math.max(0, dailyCalorieTarget - dailyProteinGrams * 4 - dailyFatGrams * 9);
  const dailyCarbsGrams = Math.round(remainingCalories / 4);

  return {
    bmr,
    tdee,
    dailyCalorieTarget,
    dailyProteinGrams,
    dailyCarbsGrams,
    dailyFatGrams,
    deficitCalories: goal === "cut" ? Math.max(0, tdee - dailyCalorieTarget) : 0,
  };
}
