"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Flame, Loader2, Plus, Send, SlidersHorizontal, Trash2, Utensils } from "lucide-react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";

import {
  calculateNutritionTargets,
  type ActivityLevel,
  type BiologicalSex,
  type NutritionGoal,
} from "@/features/gym-buddy/lib/nutrition-math";

type MealType = "breakfast" | "lunch" | "dinner" | "snack";

interface MealItem {
  id: string;
  name: string;
  mealType: MealType;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
}

interface NutritionProfileData {
  weightKg: number | null;
  heightCm: number | null;
  age: number | null;
  sex: string | null;
  activityLevel: string;
  goal: string;
  deficitCalories: number;
  dailyCalorieTarget: number;
  dailyProteinGrams: number;
  dailyCarbsGrams: number;
  dailyFatGrams: number;
}

interface NutritionApiResponse {
  authenticated: boolean;
  profile: NutritionProfileData | null;
  today: {
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    meals: MealItem[];
  };
}

const DEFAULT_PROFILE: NutritionProfileData = {
  weightKg: 78,
  heightCm: 175,
  age: 27,
  sex: "male",
  activityLevel: "moderate",
  goal: "cut",
  deficitCalories: 400,
  dailyCalorieTarget: 2150,
  dailyProteinGrams: 156,
  dailyCarbsGrams: 220,
  dailyFatGrams: 62,
};

const COACH_PROMPTS = [
  "What should I eat next with my remaining calories and protein?",
  "Give me 3 high-protein snacks under 250 kcal.",
  "Suggest a high-volume, low-calorie dinner idea.",
];

const MEAL_BADGE_LABELS: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

function extractText(message: UIMessage): string {
  return message.parts
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("");
}

function clampPercent(value: number, max: number): number {
  if (max <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((value / max) * 100)));
}

export function NutritionTracker() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<NutritionProfileData>(DEFAULT_PROFILE);
  const [meals, setMeals] = useState<MealItem[]>([]);
  const [showTargetsForm, setShowTargetsForm] = useState(false);
  const [savingTargets, setSavingTargets] = useState(false);
  const [savingMeal, setSavingMeal] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Target form fields
  const [weightKg, setWeightKg] = useState("78");
  const [heightCm, setHeightCm] = useState("175");
  const [age, setAge] = useState("27");
  const [sex, setSex] = useState<BiologicalSex>("male");
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>("moderate");
  const [goal, setGoal] = useState<NutritionGoal>("cut");
  const [deficitCalories, setDeficitCalories] = useState("400");

  // Quick add meal fields
  const [mealName, setMealName] = useState("");
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [mealCalories, setMealCalories] = useState("");
  const [mealProtein, setMealProtein] = useState("");
  const [mealCarbs, setMealCarbs] = useState("");
  const [mealFat, setMealFat] = useState("");

  // Inline AI Food Coach
  const [coachInput, setCoachInput] = useState("");
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/gym-buddy" }), []);
  const { messages, sendMessage, status, error, stop } = useChat({ transport });
  const isCoachStreaming = status === "submitted" || status === "streaming";

  const loadNutrition = useCallback(async () => {
    try {
      const res = await fetch("/api/nutrition");
      if (!res.ok) return;
      const data = (await res.json()) as NutritionApiResponse;
      setAuthenticated(data.authenticated);
      if (data.profile) {
        setProfile(data.profile);
        setWeightKg(String(data.profile.weightKg ?? 78));
        setHeightCm(String(data.profile.heightCm ?? 175));
        setAge(String(data.profile.age ?? 27));
        setSex((data.profile.sex as BiologicalSex) || "male");
        setActivityLevel((data.profile.activityLevel as ActivityLevel) || "moderate");
        setGoal((data.profile.goal as NutritionGoal) || "cut");
        setDeficitCalories(String(data.profile.deficitCalories ?? 400));
      }
      if (data.authenticated) {
        setMeals(data.today.meals);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNutrition();
  }, [loadNutrition]);

  useEffect(() => {
    if (authenticated && status === "ready" && messages.length > 0) {
      void loadNutrition();
    }
  }, [authenticated, status, messages.length, loadNutrition]);

  const totals = useMemo(() => {
    return meals.reduce(
      (acc, meal) => ({
        calories: acc.calories + meal.calories,
        proteinGrams: acc.proteinGrams + meal.proteinGrams,
        carbsGrams: acc.carbsGrams + meal.carbsGrams,
        fatGrams: acc.fatGrams + meal.fatGrams,
      }),
      { calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 },
    );
  }, [meals]);

  const remainingCalories = profile.dailyCalorieTarget - totals.calories;
  const caloriePct = clampPercent(totals.calories, profile.dailyCalorieTarget);

  const handleSaveTargets = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTargets(true);
    setFeedback(null);

    const payload = {
      weightKg: Number(weightKg) || 78,
      heightCm: Number(heightCm) || 175,
      age: Number(age) || 27,
      sex,
      activityLevel,
      goal,
      deficitCalories: Number(deficitCalories) || 400,
    };

    try {
      if (authenticated) {
        const res = await fetch("/api/nutrition", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = (await res.json()) as { profile: NutritionProfileData };
          setProfile(data.profile);
          setFeedback("Calorie deficit targets saved.");
          setShowTargetsForm(false);
          return;
        }
      }

      const targets = calculateNutritionTargets(payload);
      setProfile({
        ...payload,
        ...targets,
      });
      setFeedback(authenticated ? "Updated targets." : "Targets updated for this session. Sign in to save across devices.");
      setShowTargetsForm(false);
    } finally {
      setSavingTargets(false);
    }
  };

  const handleAddMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = mealName.trim();
    if (!trimmed) return;

    setSavingMeal(true);
    setFeedback(null);

    const payload = {
      name: trimmed,
      mealType,
      calories: Math.max(0, Math.round(Number(mealCalories) || 0)),
      proteinGrams: Math.max(0, Math.round(Number(mealProtein) || 0)),
      carbsGrams: Math.max(0, Math.round(Number(mealCarbs) || 0)),
      fatGrams: Math.max(0, Math.round(Number(mealFat) || 0)),
    };

    try {
      if (authenticated) {
        const res = await fetch("/api/nutrition/meals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = (await res.json()) as { meal: MealItem };
          setMeals((prev) => [data.meal, ...prev]);
        }
      } else {
        setMeals((prev) => [{ id: `local-${Date.now()}`, ...payload }, ...prev]);
      }

      setMealName("");
      setMealCalories("");
      setMealProtein("");
      setMealCarbs("");
      setMealFat("");
    } finally {
      setSavingMeal(false);
    }
  };

  const handleDeleteMeal = async (id: string) => {
    setMeals((prev) => prev.filter((meal) => meal.id !== id));
    if (authenticated && !id.startsWith("local-")) {
      await fetch(`/api/nutrition/meals/${id}`, { method: "DELETE" });
    }
  };

  const handleAskCoach = async (promptText?: string) => {
    const text = (promptText ?? coachInput).trim();
    if (!text || isCoachStreaming) return;
    if (!promptText) setCoachInput("");

    const contextPrefix = !authenticated
      ? `[Context: target ${profile.dailyCalorieTarget} kcal & ${profile.dailyProteinGrams}g protein; ` +
        `consumed today ${totals.calories} kcal & ${totals.proteinGrams}g protein]\n`
      : "";

    await sendMessage({ text: `${contextPrefix}${text}` });
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-5 px-4 py-5">
      {/* Page header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Nutrition & Calorie Deficit</h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Track daily calories, protect muscle with protein, and ask your coach what to eat next.
          </p>
        </div>
        <button
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          onClick={() => setShowTargetsForm((prev) => !prev)}
          type="button"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Targets</span>
          {showTargetsForm ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {!authenticated && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
          Guest mode: calculations and meals stay in this session. Sign in to sync your calorie deficit history.
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Daily Calorie Budget Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1c1d1f]">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {remainingCalories >= 0 ? "Remaining today" : "Over daily target"}
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span
                className={`text-3xl font-bold tabular-nums ${
                  remainingCalories >= 0 ? "text-slate-900 dark:text-white" : "text-amber-600 dark:text-amber-400"
                }`}
              >
                {Math.abs(remainingCalories)}
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400">kcal</span>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Flame className="h-3.5 w-3.5" />
              {profile.goal === "cut" ? `-${profile.deficitCalories} kcal cut` : profile.goal}
            </span>
            <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {totals.calories} / {profile.dailyCalorieTarget} kcal
            </p>
          </div>
        </div>

        {/* Main calorie progress bar */}
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all ${remainingCalories >= 0 ? "bg-emerald-500" : "bg-amber-500"}`}
            style={{ width: `${caloriePct}%` }}
          />
        </div>

        {/* Macro progress bars */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { label: "Protein", value: totals.proteinGrams, target: profile.dailyProteinGrams, bar: "bg-emerald-500" },
            { label: "Carbs", value: totals.carbsGrams, target: profile.dailyCarbsGrams, bar: "bg-sky-500" },
            { label: "Fat", value: totals.fatGrams, target: profile.dailyFatGrams, bar: "bg-amber-500" },
          ].map((macro) => (
            <div className="space-y-1" key={macro.label}>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">{macro.label}</span>
                <span className="tabular-nums text-slate-500 dark:text-slate-400">
                  {macro.value}/{macro.target}g
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full ${macro.bar}`}
                  style={{ width: `${clampPercent(macro.value, macro.target)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Collapsible Edit Targets Form */}
      {showTargetsForm && (
        <form
          className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
          onSubmit={(e) => void handleSaveTargets(e)}
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Calorie Deficit Calculator</h2>
          <div className="grid grid-cols-3 gap-2.5">
            <label className="space-y-1 text-xs">
              <span className="text-slate-600 dark:text-slate-400">Weight (kg)</span>
              <input
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                min={30}
                onChange={(e) => setWeightKg(e.target.value)}
                required
                step="0.5"
                type="number"
                value={weightKg}
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-slate-600 dark:text-slate-400">Height (cm)</span>
              <input
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                min={100}
                onChange={(e) => setHeightCm(e.target.value)}
                required
                type="number"
                value={heightCm}
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-slate-600 dark:text-slate-400">Age</span>
              <input
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                min={14}
                onChange={(e) => setAge(e.target.value)}
                required
                type="number"
                value={age}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1 text-xs">
              <span className="text-slate-600 dark:text-slate-400">Activity</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                value={activityLevel}
              >
                <option value="sedentary">Sedentary</option>
                <option value="light">Light (1-2x/wk)</option>
                <option value="moderate">Moderate (3-5x/wk)</option>
                <option value="active">Active (6-7x/wk)</option>
                <option value="very_active">Very active</option>
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-slate-600 dark:text-slate-400">Goal</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                onChange={(e) => setGoal(e.target.value as NutritionGoal)}
                value={goal}
              >
                <option value="cut">Fat loss (deficit)</option>
                <option value="maintain">Maintain</option>
                <option value="bulk">Lean bulk</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1 text-xs">
              <span className="text-slate-600 dark:text-slate-400">Sex</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                onChange={(e) => setSex(e.target.value as BiologicalSex)}
                value={sex}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-slate-600 dark:text-slate-400">Daily deficit (kcal)</span>
              <input
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                disabled={goal !== "cut"}
                max={750}
                min={150}
                onChange={(e) => setDeficitCalories(e.target.value)}
                step={50}
                type="number"
                value={deficitCalories}
              />
            </label>
          </div>

          <button
            className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950"
            disabled={savingTargets}
            type="submit"
          >
            {savingTargets ? "Saving targets..." : "Save targets"}
          </button>
        </form>
      )}

      {/* Quick Add Meal + Today's Meals */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1c1d1f]">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Log a meal</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">{meals.length} logged today</span>
        </div>

        <form className="space-y-2.5" onSubmit={(e) => void handleAddMeal(e)}>
          <div className="flex gap-2">
            <input
              aria-label="Meal name"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              onChange={(e) => setMealName(e.target.value)}
              placeholder="e.g. Chicken rice bowl"
              required
              value={mealName}
            />
            <select
              aria-label="Meal type"
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
              onChange={(e) => setMealType(e.target.value as MealType)}
              value={mealType}
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snack</option>
            </select>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <input
              aria-label="Calories"
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              min={0}
              onChange={(e) => setMealCalories(e.target.value)}
              placeholder="kcal"
              required
              type="number"
              value={mealCalories}
            />
            <input
              aria-label="Protein grams"
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              min={0}
              onChange={(e) => setMealProtein(e.target.value)}
              placeholder="Protein g"
              type="number"
              value={mealProtein}
            />
            <input
              aria-label="Carbs grams"
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              min={0}
              onChange={(e) => setMealCarbs(e.target.value)}
              placeholder="Carbs g"
              type="number"
              value={mealCarbs}
            />
            <input
              aria-label="Fat grams"
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              min={0}
              onChange={(e) => setMealFat(e.target.value)}
              placeholder="Fat g"
              type="number"
              value={mealFat}
            />
          </div>

          <button
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
            disabled={savingMeal || !mealName.trim()}
            type="submit"
          >
            <Plus className="h-4 w-4" />
            <span>{savingMeal ? "Logging meal..." : "Add meal"}</span>
          </button>
        </form>

        {meals.length > 0 && (
          <ul className="divide-y divide-slate-100 pt-1 dark:divide-slate-800">
            {meals.map((meal) => (
              <li className="flex items-center justify-between gap-2 py-2.5" key={meal.id}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{meal.name}</span>
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {MEAL_BADGE_LABELS[meal.mealType] ?? meal.mealType}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {meal.calories} kcal · P {meal.proteinGrams}g · C {meal.carbsGrams}g · F {meal.fatGrams}g
                  </p>
                </div>
                <button
                  aria-label={`Delete ${meal.name}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                  onClick={() => void handleDeleteMeal(meal.id)}
                  type="button"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Live AI Food Coach */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1c1d1f]">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Utensils className="h-3.5 w-3.5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">AI Food Coach</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Tailored to your remaining calorie deficit & protein</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COACH_PROMPTS.map((prompt) => (
            <button
              className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500/60 hover:bg-emerald-50/50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-emerald-950/30"
              disabled={isCoachStreaming}
              key={prompt}
              onClick={() => void handleAskCoach(prompt)}
              type="button"
            >
              {prompt}
            </button>
          ))}
        </div>

        {messages.length > 0 && (
          <div className="max-h-72 space-y-2.5 overflow-y-auto rounded-xl bg-slate-50 p-3 dark:bg-slate-900/60">
            {messages.map((message) => {
              const isUser = message.role === "user";
              const text = extractText(message).replace(/^\[Context:[^\]]+\]\n/, "");
              if (!text) return null;
              return (
                <div className={`flex ${isUser ? "justify-end" : "justify-start"}`} key={message.id}>
                  <div
                    className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                      isUser
                        ? "bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950"
                        : "bg-white text-slate-800 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700"
                    }`}
                  >
                    {text}
                  </div>
                </div>
              );
            })}
            {isCoachStreaming && (
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Planning meal ideas...</span>
              </div>
            )}
          </div>
        )}

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {error.message || "Could not reach DeepSeek API. Check that DEEPSEEK_API_KEY is set in your environment."}
          </p>
        )}

        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void handleAskCoach();
          }}
        >
          <input
            aria-label="Ask AI Food Coach"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            disabled={isCoachStreaming}
            onChange={(e) => setCoachInput(e.target.value)}
            placeholder="Ask what to eat or type a meal to log..."
            value={coachInput}
          />
          {isCoachStreaming ? (
            <button
              className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-medium text-slate-800 dark:bg-slate-700 dark:text-slate-100"
              onClick={() => stop()}
              type="button"
            >
              Stop
            </button>
          ) : (
            <button
              aria-label="Send to food coach"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40"
              disabled={!coachInput.trim()}
              type="submit"
            >
              <Send className="h-4 w-4" />
            </button>
          )}
        </form>
      </section>
    </div>
  );
}
