import { ExerciseAttributeNameEnum, ExerciseAttributeValueEnum, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DATASET_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json";
const IMAGE_BASE_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";

interface FreeExerciseItem {
  id: string;
  name: string;
  mechanic?: string | null;
  equipment?: string | null;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
  instructions?: string[];
  category?: string | null;
  images?: string[];
}

const EQUIPMENT_MAP: Record<string, ExerciseAttributeValueEnum> = {
  "body only": "BODY_ONLY",
  dumbbell: "DUMBBELL",
  barbell: "BARBELL",
  kettlebells: "KETTLEBELLS",
  bands: "BANDS",
  cable: "CABLE",
  machine: "MACHINE",
  "e-z curl bar": "EZ_BAR",
  "foam roll": "FOAM_ROLL",
  "medicine ball": "MEDICINE_BALL",
  "exercise ball": "SWISS_BALL",
  other: "OTHER",
};

const MUSCLE_MAP: Record<string, ExerciseAttributeValueEnum> = {
  abdominals: "ABDOMINALS",
  hamstrings: "HAMSTRINGS",
  calves: "CALVES",
  shoulders: "SHOULDERS",
  adductors: "ADDUCTORS",
  glutes: "GLUTES",
  quadriceps: "QUADRICEPS",
  biceps: "BICEPS",
  forearms: "FOREARMS",
  abductors: "ABDUCTORS",
  triceps: "TRICEPS",
  chest: "CHEST",
  "lower back": "BACK",
  "middle back": "BACK",
  traps: "TRAPS",
  lats: "LATS",
  neck: "NECK",
};

const CATEGORY_MAP: Record<string, ExerciseAttributeValueEnum> = {
  strength: "STRENGTH",
  stretching: "STRETCHING",
  plyometrics: "PLYOMETRICS",
  strongman: "STRONGMAN",
  powerlifting: "POWERLIFTING",
  cardio: "CARDIO",
  "olympic weightlifting": "WEIGHTLIFTING",
};

function toSlug(id: string): string {
  return `fedb-${id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function buildDescriptionHtml(instructions?: string[]): string | null {
  if (!instructions || instructions.length === 0) return null;
  const items = instructions.map((step) => `<li>${escapeHtml(step)}</li>`).join("");
  return `<ol>${items}</ol>`;
}

async function main() {
  console.log("Fetching 880 exercises from free-exercise-db...");
  const response = await fetch(DATASET_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch dataset: ${response.status} ${response.statusText}`);
  }

  const exercises = (await response.json()) as FreeExerciseItem[];
  console.log(`Downloaded ${exercises.length} exercises. Preparing attribute lookup cache...`);

  const attrNameIds = new Map<ExerciseAttributeNameEnum, string>();
  const attrNames: ExerciseAttributeNameEnum[] = [
    "TYPE",
    "PRIMARY_MUSCLE",
    "SECONDARY_MUSCLE",
    "EQUIPMENT",
    "MECHANICS_TYPE",
  ];

  for (const name of attrNames) {
    const row = await prisma.exerciseAttributeName.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    attrNameIds.set(name, row.id);
  }

  const attrValueCache = new Map<string, string>();
  async function getAttrValueId(name: ExerciseAttributeNameEnum, value: ExerciseAttributeValueEnum): Promise<string> {
    const key = `${name}:${value}`;
    const cached = attrValueCache.get(key);
    if (cached) return cached;

    const attributeNameId = attrNameIds.get(name)!;
    const row = await prisma.exerciseAttributeValue.upsert({
      where: { attributeNameId_value: { attributeNameId, value } },
      update: {},
      create: { attributeNameId, value },
    });
    attrValueCache.set(key, row.id);
    return row.id;
  }

  // Pre-warm attribute values to avoid concurrent upsert races
  const allEquipmentValues = new Set<ExerciseAttributeValueEnum>(Object.values(EQUIPMENT_MAP));
  const allMuscleValues = new Set<ExerciseAttributeValueEnum>(Object.values(MUSCLE_MAP));
  const allCategoryValues = new Set<ExerciseAttributeValueEnum>(Object.values(CATEGORY_MAP));
  for (const v of allEquipmentValues) await getAttrValueId("EQUIPMENT", v);
  for (const v of allMuscleValues) {
    await getAttrValueId("PRIMARY_MUSCLE", v);
    await getAttrValueId("SECONDARY_MUSCLE", v);
  }
  for (const v of allCategoryValues) await getAttrValueId("TYPE", v);
  await getAttrValueId("MECHANICS_TYPE", "COMPOUND");
  await getAttrValueId("MECHANICS_TYPE", "ISOLATION");

  const BATCH_SIZE = 20;
  let imported = 0;

  for (let i = 0; i < exercises.length; i += BATCH_SIZE) {
    const batch = exercises.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async (item) => {
        const slug = toSlug(item.id);
        const intro = item.instructions?.[0] ?? null;
        const desc = buildDescriptionHtml(item.instructions);
        const imageUrl = item.images?.[0] ? `${IMAGE_BASE_URL}${item.images[0]}` : null;

        const saved = await prisma.exercise.upsert({
          where: { slugEn: slug },
          update: {
            name: item.name,
            nameEn: item.name,
            introduction: intro,
            introductionEn: intro,
            description: desc,
            descriptionEn: desc,
            fullVideoImageUrl: imageUrl,
          },
          create: {
            slug,
            slugEn: slug,
            name: item.name,
            nameEn: item.name,
            introduction: intro,
            introductionEn: intro,
            description: desc,
            descriptionEn: desc,
            fullVideoImageUrl: imageUrl,
          },
        });

        const attrPairs: Array<{ attributeNameId: string; attributeValueId: string }> = [];

        const typeVal = CATEGORY_MAP[(item.category ?? "strength").toLowerCase()] ?? "STRENGTH";
        attrPairs.push({
          attributeNameId: attrNameIds.get("TYPE")!,
          attributeValueId: await getAttrValueId("TYPE", typeVal),
        });

        const eqVal = EQUIPMENT_MAP[(item.equipment ?? "body only").toLowerCase()] ?? "OTHER";
        attrPairs.push({
          attributeNameId: attrNameIds.get("EQUIPMENT")!,
          attributeValueId: await getAttrValueId("EQUIPMENT", eqVal),
        });

        if (item.mechanic === "compound" || item.mechanic === "isolation") {
          const mechVal: ExerciseAttributeValueEnum = item.mechanic === "compound" ? "COMPOUND" : "ISOLATION";
          attrPairs.push({
            attributeNameId: attrNameIds.get("MECHANICS_TYPE")!,
            attributeValueId: await getAttrValueId("MECHANICS_TYPE", mechVal),
          });
        }

        const primarySeen = new Set<ExerciseAttributeValueEnum>();
        for (const m of item.primaryMuscles ?? []) {
          const mapped = MUSCLE_MAP[m.toLowerCase()];
          if (mapped && !primarySeen.has(mapped)) {
            primarySeen.add(mapped);
            attrPairs.push({
              attributeNameId: attrNameIds.get("PRIMARY_MUSCLE")!,
              attributeValueId: await getAttrValueId("PRIMARY_MUSCLE", mapped),
            });
          }
        }

        const secondarySeen = new Set<ExerciseAttributeValueEnum>();
        for (const m of item.secondaryMuscles ?? []) {
          const mapped = MUSCLE_MAP[m.toLowerCase()];
          if (mapped && !secondarySeen.has(mapped)) {
            secondarySeen.add(mapped);
            attrPairs.push({
              attributeNameId: attrNameIds.get("SECONDARY_MUSCLE")!,
              attributeValueId: await getAttrValueId("SECONDARY_MUSCLE", mapped),
            });
          }
        }

        if (attrPairs.length > 0) {
          await prisma.exerciseAttribute.createMany({
            data: attrPairs.map((pair) => ({
              exerciseId: saved.id,
              attributeNameId: pair.attributeNameId,
              attributeValueId: pair.attributeValueId,
            })),
            skipDuplicates: true,
          });
        }
      }),
    );

    imported += batch.length;
    if (imported % 100 === 0 || imported === exercises.length) {
      console.log(`Imported ${imported}/${exercises.length} exercises...`);
    }
  }

  const total = await prisma.exercise.count();
  console.log(`Done! Total exercises in database: ${total}`);
}

main()
  .catch((error) => {
    console.error("Import failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
