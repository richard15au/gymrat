import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/shared/lib/prisma";
import { getMobileCompatibleSession } from "@/shared/api/mobile-auth";
import { calculateNutritionTargets } from "@/features/gym-buddy/lib/nutrition-math";

const updateNutritionProfileSchema = z.object({
  weightKg: z.number().min(30).max(300),
  heightCm: z.number().min(100).max(250),
  age: z.number().int().min(14).max(100),
  sex: z.enum(["male", "female", "other"]).default("male"),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]).default("moderate"),
  goal: z.enum(["cut", "maintain", "bulk"]).default("cut"),
  deficitCalories: z.number().int().min(150).max(750).optional().default(400),
  dietaryRestrictions: z.string().max(500).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await getMobileCompatibleSession(req);
    if (!session?.user) {
      return NextResponse.json({
        authenticated: false,
        profile: null,
        today: { calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0, meals: [] },
      });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [profile, meals] = await Promise.all([
      prisma.nutritionProfile.findUnique({ where: { userId: session.user.id } }),
      prisma.mealLog.findMany({
        where: { userId: session.user.id, loggedAt: { gte: startOfDay } },
        orderBy: { loggedAt: "desc" },
      }),
    ]);

    const totals = meals.reduce(
      (acc, meal) => ({
        calories: acc.calories + meal.calories,
        proteinGrams: acc.proteinGrams + meal.proteinGrams,
        carbsGrams: acc.carbsGrams + meal.carbsGrams,
        fatGrams: acc.fatGrams + meal.fatGrams,
      }),
      { calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 },
    );

    return NextResponse.json({
      authenticated: true,
      profile,
      today: { ...totals, meals },
    });
  } catch (error) {
    console.error("GET /api/nutrition error:", error);
    return NextResponse.json({ error: "INTERNAL_SERVER_ERROR" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getMobileCompatibleSession(req);
    if (!session?.user) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = updateNutritionProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "INVALID_INPUT", details: parsed.error.format() }, { status: 400 });
    }

    const data = parsed.data;
    const targets = calculateNutritionTargets(data);

    const profile = await prisma.nutritionProfile.upsert({
      where: { userId: session.user.id },
      update: {
        weightKg: data.weightKg,
        heightCm: data.heightCm,
        age: data.age,
        sex: data.sex,
        activityLevel: data.activityLevel,
        goal: data.goal,
        deficitCalories: targets.deficitCalories,
        dailyCalorieTarget: targets.dailyCalorieTarget,
        dailyProteinGrams: targets.dailyProteinGrams,
        dailyCarbsGrams: targets.dailyCarbsGrams,
        dailyFatGrams: targets.dailyFatGrams,
        dietaryRestrictions: data.dietaryRestrictions,
      },
      create: {
        userId: session.user.id,
        weightKg: data.weightKg,
        heightCm: data.heightCm,
        age: data.age,
        sex: data.sex,
        activityLevel: data.activityLevel,
        goal: data.goal,
        deficitCalories: targets.deficitCalories,
        dailyCalorieTarget: targets.dailyCalorieTarget,
        dailyProteinGrams: targets.dailyProteinGrams,
        dailyCarbsGrams: targets.dailyCarbsGrams,
        dailyFatGrams: targets.dailyFatGrams,
        dietaryRestrictions: data.dietaryRestrictions,
      },
    });

    return NextResponse.json({ profile, targets });
  } catch (error) {
    console.error("PUT /api/nutrition error:", error);
    return NextResponse.json({ error: "INTERNAL_SERVER_ERROR" }, { status: 500 });
  }
}
