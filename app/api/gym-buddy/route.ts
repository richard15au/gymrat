import { z } from "zod";
import { NextRequest } from "next/server";
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from "ai";

import { prisma } from "@/shared/lib/prisma";
import { getMobileCompatibleSession } from "@/shared/api/mobile-auth";
import { getOmniRouteConfig, getOmniRouteModel } from "@/features/gym-buddy/lib/omniroute";
import { calculateNutritionTargets } from "@/features/gym-buddy/lib/nutrition-math";

export const maxDuration = 60;

const SYSTEM_PROMPT = [
  "You are GymRat Buddy, a supportive, practical live gym partner and calorie-deficit nutrition coach built into Workout.cool.",
  "",
  "Your job:",
  "1. Exercise coaching & how-to videos: Give concise, actionable form cues, breathing tips, and exercise swaps.",
  "   Whenever a user asks how to do an exercise or wants exercises for a muscle group, call `searchExerciseTutorials`",
  "   to pull real exercises and video links from the app's library.",
  "2. Calorie deficit & food coaching: Help users hit a sustainable calorie deficit without losing muscle.",
  "   Prioritize high-protein, high-satiety, realistic everyday foods.",
  "   When a user shares stats (weight, height, age, goal), call `calculateCalorieDeficit`.",
  "   When they tell you what they ate, call `logMeal`.",
  "   Before suggesting what to eat next, call `getTodayNutritionSummary` so your food ideas fit remaining calories and protein.",
  "3. Workout awareness: Use `getRecentWorkouts` when asked about recovery, next sessions, or training vs rest-day nutrition.",
  "",
  "Style:",
  "- Direct, encouraging gym-buddy tone—never preachy, no fluff.",
  "- Keep responses scannable with short bullet points and exact numbers (calories, protein grams, sets/reps).",
  "- If a tool returns exercise video URLs or app links, include them cleanly so the user can watch the demo immediately.",
].join("\n");

export async function POST(req: NextRequest) {
  if (!getOmniRouteConfig()) {
    return new Response(
      JSON.stringify({
        error: "OMNIROUTE_NOT_CONFIGURED",
        message: "Set OMNIROUTE_BASE_URL, OMNIROUTE_API_KEY, and OMNIROUTE_MODEL in your environment to enable Gym Buddy.",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } },
    );
  }

  try {
    const body = (await req.json()) as { messages?: UIMessage[]; model?: string };
    const messages = Array.isArray(body.messages) ? body.messages : [];

    const session = await getMobileCompatibleSession(req).catch(() => null);
    const userId = session?.user?.id ?? null;

    const result = streamText({
      model: getOmniRouteModel(body.model),
      system: SYSTEM_PROMPT,
      messages: await convertToModelMessages(messages),
      stopWhen: stepCountIs(5),
      tools: {
        searchExerciseTutorials: tool({
          description: "Search the workout database for exercises and their how-to video demonstrations.",
          inputSchema: z.object({
            query: z.string().min(1).describe("Exercise name or keyword, e.g. 'bench press', 'squat', 'lat pulldown'"),
            limit: z.number().int().min(1).max(8).optional().default(4),
          }),
          execute: async ({ query, limit }) => {
            const exercises = await prisma.exercise.findMany({
              where: {
                OR: [
                  { nameEn: { contains: query, mode: "insensitive" } },
                  { name: { contains: query, mode: "insensitive" } },
                  { descriptionEn: { contains: query, mode: "insensitive" } },
                ],
              },
              take: limit,
              select: {
                id: true,
                name: true,
                nameEn: true,
                slugEn: true,
                slug: true,
                fullVideoUrl: true,
                introductionEn: true,
                introduction: true,
              },
            });

            return {
              count: exercises.length,
              exercises: exercises.map((ex) => ({
                name: ex.nameEn || ex.name,
                slug: ex.slugEn || ex.slug,
                videoUrl: ex.fullVideoUrl,
                summary: (ex.introductionEn || ex.introduction || "").slice(0, 220),
              })),
            };
          },
        }),

        calculateCalorieDeficit: tool({
          description:
            "Calculate TDEE, daily calorie deficit target, and protein/carb/fat macros from user stats. Saves to the user's profile when signed in.",
          inputSchema: z.object({
            weightKg: z.number().min(30).max(300),
            heightCm: z.number().min(100).max(250),
            age: z.number().int().min(14).max(100),
            sex: z.enum(["male", "female", "other"]).default("male"),
            activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]).default("moderate"),
            goal: z.enum(["cut", "maintain", "bulk"]).default("cut"),
            deficitCalories: z.number().int().min(150).max(750).optional().default(400),
          }),
          execute: async (input) => {
            const targets = calculateNutritionTargets(input);

            if (userId) {
              await prisma.nutritionProfile.upsert({
                where: { userId },
                update: {
                  ...input,
                  deficitCalories: targets.deficitCalories,
                  dailyCalorieTarget: targets.dailyCalorieTarget,
                  dailyProteinGrams: targets.dailyProteinGrams,
                  dailyCarbsGrams: targets.dailyCarbsGrams,
                  dailyFatGrams: targets.dailyFatGrams,
                },
                create: {
                  userId,
                  ...input,
                  deficitCalories: targets.deficitCalories,
                  dailyCalorieTarget: targets.dailyCalorieTarget,
                  dailyProteinGrams: targets.dailyProteinGrams,
                  dailyCarbsGrams: targets.dailyCarbsGrams,
                  dailyFatGrams: targets.dailyFatGrams,
                },
              });
            }

            return { saved: Boolean(userId), ...targets };
          },
        }),

        logMeal: tool({
          description: "Log a food or meal with estimated calories and macros for today's calorie deficit tracking.",
          inputSchema: z.object({
            name: z.string().min(1).describe("Short meal description, e.g. 'Grilled chicken rice bowl'"),
            mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]).default("snack"),
            calories: z.number().int().min(0).max(5000),
            proteinGrams: z.number().int().min(0).max(400).default(0),
            carbsGrams: z.number().int().min(0).max(600).default(0),
            fatGrams: z.number().int().min(0).max(300).default(0),
            notes: z.string().optional(),
          }),
          execute: async (meal) => {
            if (!userId) {
              return {
                saved: false,
                note: "User is not signed in; meal tracked in conversation only.",
                meal,
              };
            }

            const created = await prisma.mealLog.create({
              data: {
                userId,
                name: meal.name,
                mealType: meal.mealType,
                calories: meal.calories,
                proteinGrams: meal.proteinGrams,
                carbsGrams: meal.carbsGrams,
                fatGrams: meal.fatGrams,
                notes: meal.notes,
              },
            });

            return { saved: true, meal: created };
          },
        }),

        getTodayNutritionSummary: tool({
          description: "Get the user's calorie/macro targets and everything they have logged today.",
          inputSchema: z.object({}),
          execute: async () => {
            if (!userId) {
              return {
                authenticated: false,
                note: "User is not signed in. Ask for their stats or what they ate today.",
              };
            }

            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);

            const [profile, meals] = await Promise.all([
              prisma.nutritionProfile.findUnique({ where: { userId } }),
              prisma.mealLog.findMany({
                where: { userId, loggedAt: { gte: startOfDay } },
                orderBy: { loggedAt: "asc" },
              }),
            ]);

            const consumed = meals.reduce(
              (acc, m) => ({
                calories: acc.calories + m.calories,
                proteinGrams: acc.proteinGrams + m.proteinGrams,
                carbsGrams: acc.carbsGrams + m.carbsGrams,
                fatGrams: acc.fatGrams + m.fatGrams,
              }),
              { calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 },
            );

            return {
              authenticated: true,
              target: profile
                ? {
                    goal: profile.goal,
                    dailyCalorieTarget: profile.dailyCalorieTarget,
                    dailyProteinGrams: profile.dailyProteinGrams,
                    dailyCarbsGrams: profile.dailyCarbsGrams,
                    dailyFatGrams: profile.dailyFatGrams,
                    dietaryRestrictions: profile.dietaryRestrictions,
                  }
                : null,
              consumed,
              remaining: profile
                ? {
                    calories: profile.dailyCalorieTarget - consumed.calories,
                    proteinGrams: profile.dailyProteinGrams - consumed.proteinGrams,
                  }
                : null,
              meals: meals.map((m) => ({
                name: m.name,
                mealType: m.mealType,
                calories: m.calories,
                proteinGrams: m.proteinGrams,
              })),
            };
          },
        }),

        getRecentWorkouts: tool({
          description: "Get the user's last few workout sessions to tailor training and nutrition advice.",
          inputSchema: z.object({
            limit: z.number().int().min(1).max(10).optional().default(5),
          }),
          execute: async ({ limit }) => {
            if (!userId) {
              return { authenticated: false, sessions: [] };
            }

            const sessions = await prisma.workoutSession.findMany({
              where: { userId },
              orderBy: { startedAt: "desc" },
              take: limit,
              select: {
                startedAt: true,
                duration: true,
                muscles: true,
                exercises: {
                  select: {
                    exercise: { select: { nameEn: true, name: true } },
                    sets: { select: { completed: true } },
                  },
                },
              },
            });

            return {
              authenticated: true,
              sessions: sessions.map((s) => ({
                date: s.startedAt.toISOString().slice(0, 10),
                durationMin: s.duration ? Math.round(s.duration / 60) : null,
                muscles: s.muscles,
                exercises: s.exercises.map((e) => ({
                  name: e.exercise.nameEn || e.exercise.name,
                  completedSets: e.sets.filter((set) => set.completed).length,
                })),
              })),
            };
          },
        }),
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("POST /api/gym-buddy error:", error);
    return new Response(
      JSON.stringify({
        error: "GYM_BUDDY_ERROR",
        message: error instanceof Error ? error.message : "Failed to reach OmniRoute model.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
