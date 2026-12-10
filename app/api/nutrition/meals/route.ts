import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/shared/lib/prisma";
import { getMobileCompatibleSession } from "@/shared/api/mobile-auth";

const createMealSchema = z.object({
  name: z.string().trim().min(1).max(120),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]).default("snack"),
  calories: z.number().int().min(0).max(5000),
  proteinGrams: z.number().int().min(0).max(400).default(0),
  carbsGrams: z.number().int().min(0).max(600).default(0),
  fatGrams: z.number().int().min(0).max(300).default(0),
  notes: z.string().trim().max(300).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getMobileCompatibleSession(req);
    if (!session?.user) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createMealSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "INVALID_INPUT", details: parsed.error.format() }, { status: 400 });
    }

    const meal = await prisma.mealLog.create({
      data: {
        userId: session.user.id,
        ...parsed.data,
      },
    });

    return NextResponse.json({ meal }, { status: 201 });
  } catch (error) {
    console.error("POST /api/nutrition/meals error:", error);
    return NextResponse.json({ error: "INTERNAL_SERVER_ERROR" }, { status: 500 });
  }
}
