import { ExerciseAttributeNameEnum, ExerciseAttributeValueEnum, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface SeedExercise {
  slug: string;
  name: string;
  introduction: string;
  description: string;
  videoUrl?: string;
  type: ExerciseAttributeValueEnum;
  mechanics: ExerciseAttributeValueEnum;
  equipment: ExerciseAttributeValueEnum[];
  primaryMuscles: ExerciseAttributeValueEnum[];
  secondaryMuscles?: ExerciseAttributeValueEnum[];
}

const EXERCISES: SeedExercise[] = [
  // BODYWEIGHT
  {
    slug: "push-up",
    name: "Push-Up",
    introduction: "Classic upper-body push targeting chest, front delts, and triceps with zero equipment.",
    description:
      "<p>Start in a high plank with hands slightly wider than shoulder-width. Brace your core, lower your chest toward the floor with elbows at ~45 degrees, then press back up.</p>",
    videoUrl: "https://www.youtube.com/watch?v=IODxDxX7oi4",
    type: "BODYWEIGHT",
    mechanics: "COMPOUND",
    equipment: ["BODY_ONLY"],
    primaryMuscles: ["CHEST"],
    secondaryMuscles: ["TRICEPS", "SHOULDERS", "ABDOMINALS"],
  },
  {
    slug: "diamond-push-up",
    name: "Diamond Push-Up",
    introduction: "Close-grip push-up variation emphasizing the triceps and inner chest.",
    description:
      "<p>Place thumbs and index fingers together under your chest. Keep elbows tucked close to your ribs as you lower under control and press to full lockout.</p>",
    videoUrl: "https://www.youtube.com/watch?v=J0DnG1_S92I",
    type: "BODYWEIGHT",
    mechanics: "COMPOUND",
    equipment: ["BODY_ONLY"],
    primaryMuscles: ["TRICEPS"],
    secondaryMuscles: ["CHEST", "SHOULDERS"],
  },
  {
    slug: "pike-push-up",
    name: "Pike Push-Up",
    introduction: "Bodyweight vertical press for building shoulder strength and overhead stability.",
    description:
      "<p>Lift your hips into an inverted V position. Lower the crown of your head forward between your hands, then press back up through your shoulders.</p>",
    videoUrl: "https://www.youtube.com/watch?v=sposDXWEB0A",
    type: "BODYWEIGHT",
    mechanics: "COMPOUND",
    equipment: ["BODY_ONLY"],
    primaryMuscles: ["SHOULDERS"],
    secondaryMuscles: ["TRICEPS", "CHEST"],
  },
  {
    slug: "bodyweight-squat",
    name: "Bodyweight Squat",
    introduction: "Foundational lower-body movement for quads, glutes, and hip mobility.",
    description:
      "<p>Stand feet shoulder-width apart, toes slightly out. Sit back and down until thighs are at least parallel, keeping chest proud, then drive through mid-foot to stand.</p>",
    videoUrl: "https://www.youtube.com/watch?v=aclHkVaku9U",
    type: "BODYWEIGHT",
    mechanics: "COMPOUND",
    equipment: ["BODY_ONLY"],
    primaryMuscles: ["QUADRICEPS"],
    secondaryMuscles: ["GLUTES", "HAMSTRINGS"],
  },
  {
    slug: "walking-lunge",
    name: "Bodyweight Walking Lunge",
    introduction: "Unilateral leg builder for glutes, quads, and balance.",
    description:
      "<p>Step forward into a lunge until both knees form ~90-degree angles. Push through your front heel to bring the rear leg forward into the next rep.</p>",
    videoUrl: "https://www.youtube.com/watch?v=L8fvypPrzzs",
    type: "BODYWEIGHT",
    mechanics: "COMPOUND",
    equipment: ["BODY_ONLY"],
    primaryMuscles: ["GLUTES", "QUADRICEPS"],
    secondaryMuscles: ["HAMSTRINGS", "CALVES"],
  },
  {
    slug: "glute-bridge",
    name: "Glute Bridge",
    introduction: "Targeted hip extension for glute activation and hamstring support.",
    description:
      "<p>Lie on your back with knees bent and feet flat. Drive through your heels to lift hips until shoulders, hips, and knees align; squeeze glutes at the top.</p>",
    videoUrl: "https://www.youtube.com/watch?v=OUgsJ8-Vi0E",
    type: "BODYWEIGHT",
    mechanics: "ISOLATION",
    equipment: ["BODY_ONLY"],
    primaryMuscles: ["GLUTES"],
    secondaryMuscles: ["HAMSTRINGS"],
  },
  {
    slug: "plank-hold",
    name: "Forearm Plank",
    introduction: "Isometric core stabilizer strengthening deep abdominals and lower back.",
    description:
      "<p>Rest on forearms with elbows directly under shoulders. Squeeze glutes and abs to keep a straight line from head to heels without letting hips sag.</p>",
    videoUrl: "https://www.youtube.com/watch?v=ASdvN_XEl_c",
    type: "BODYWEIGHT",
    mechanics: "ISOLATION",
    equipment: ["BODY_ONLY"],
    primaryMuscles: ["ABDOMINALS"],
    secondaryMuscles: ["OBLIQUES", "SHOULDERS"],
  },
  {
    slug: "bicycle-crunch",
    name: "Bicycle Crunch",
    introduction: "Dynamic core exercise hitting both rectus abdominis and obliques.",
    description:
      "<p>Lie supine with hands lightly behind your head. Rotate opposite elbow toward opposite knee while extending the other leg slowly with full control.</p>",
    videoUrl: "https://www.youtube.com/watch?v=9FGilxCbdz8",
    type: "BODYWEIGHT",
    mechanics: "ISOLATION",
    equipment: ["BODY_ONLY"],
    primaryMuscles: ["OBLIQUES", "ABDOMINALS"],
  },
  {
    slug: "standing-calf-raise",
    name: "Standing Bodyweight Calf Raise",
    introduction: "Simple high-rep calf builder you can do on a step or flat floor.",
    description:
      "<p>Rise onto the balls of your feet as high as possible, pause 1 second at the top, and lower slowly to a full stretch.</p>",
    type: "BODYWEIGHT",
    mechanics: "ISOLATION",
    equipment: ["BODY_ONLY"],
    primaryMuscles: ["CALVES"],
  },
  {
    slug: "burpee",
    name: "Burpee",
    introduction: "High-output full-body conditioning move for calorie burn and stamina.",
    description:
      "<p>Drop into a squat, kick feet back into a plank, perform a push-up, jump feet forward, and explode upward with hands overhead.</p>",
    videoUrl: "https://www.youtube.com/watch?v=TU8QYVW0gDU",
    type: "CARDIO",
    mechanics: "COMPOUND",
    equipment: ["BODY_ONLY"],
    primaryMuscles: ["FULL_BODY"],
    secondaryMuscles: ["CHEST", "QUADRICEPS", "SHOULDERS"],
  },

  // DUMBBELL
  {
    slug: "incline-dumbbell-press",
    name: "Incline Dumbbell Press",
    introduction: "Upper-chest staple offering deep stretch and independent arm stabilization.",
    description:
      "<p>Set a bench to 30 degrees. Lower dumbbells to upper chest with elbows slightly tucked, then press upward and slightly inward without clanking weights.</p>",
    videoUrl: "https://www.youtube.com/watch?v=8iPEnn-ltC8",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["DUMBBELL", "BENCH"],
    primaryMuscles: ["CHEST"],
    secondaryMuscles: ["SHOULDERS", "TRICEPS"],
  },
  {
    slug: "dumbbell-bench-press",
    name: "Flat Dumbbell Bench Press",
    introduction: "Balanced chest builder with a greater range of motion than a barbell.",
    description:
      "<p>Lie flat with shoulder blades pinched into the bench. Lower dumbbells cleanly to chest level and drive straight up.</p>",
    videoUrl: "https://www.youtube.com/watch?v=VmB1G1K7v94",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["DUMBBELL", "BENCH"],
    primaryMuscles: ["CHEST"],
    secondaryMuscles: ["TRICEPS", "SHOULDERS"],
  },
  {
    slug: "one-arm-dumbbell-row",
    name: "One-Arm Dumbbell Row",
    introduction: "Unilateral back builder targeting lats, rhomboids, and mid-back thickness.",
    description:
      "<p>Brace one hand and knee on a bench. Pull the dumbbell toward your hip pocket, pause briefly, and lower to a full lat stretch.</p>",
    videoUrl: "https://www.youtube.com/watch?v=pYcpY20QaE8",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["DUMBBELL", "BENCH"],
    primaryMuscles: ["BACK", "LATS"],
    secondaryMuscles: ["BICEPS", "TRAPS"],
  },
  {
    slug: "dumbbell-shoulder-press",
    name: "Seated Dumbbell Overhead Press",
    introduction: "Vertical press for overall shoulder mass and pressing strength.",
    description:
      "<p>Sit upright with dumbbells at ear level, elbows slightly forward of torso. Press overhead until arms are extended, then lower under control.</p>",
    videoUrl: "https://www.youtube.com/watch?v=qEwKCR5JCog",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["DUMBBELL", "BENCH"],
    primaryMuscles: ["SHOULDERS"],
    secondaryMuscles: ["TRICEPS", "TRAPS"],
  },
  {
    slug: "dumbbell-lateral-raise",
    name: "Dumbbell Lateral Raise",
    introduction: "Go-to isolation exercise for side delts and broader shoulder width.",
    description:
      "<p>Stand tall with a slight bend in elbows. Raise dumbbells out to the sides to shoulder height leading with elbows, then lower slowly.</p>",
    videoUrl: "https://www.youtube.com/watch?v=3VcKaXpzqRo",
    type: "STRENGTH",
    mechanics: "ISOLATION",
    equipment: ["DUMBBELL"],
    primaryMuscles: ["SHOULDERS"],
  },
  {
    slug: "dumbbell-bicep-curl",
    name: "Alternating Dumbbell Bicep Curl",
    introduction: "Classic arm builder targeting the biceps brachii and supination.",
    description:
      "<p>Keep elbows pinned to your sides. Curl one dumbbell upward while rotating palm up, squeeze at the top, and lower slowly.</p>",
    videoUrl: "https://www.youtube.com/watch?v=sAq_ocpRh_I",
    type: "STRENGTH",
    mechanics: "ISOLATION",
    equipment: ["DUMBBELL"],
    primaryMuscles: ["BICEPS"],
    secondaryMuscles: ["FOREARMS"],
  },
  {
    slug: "dumbbell-hammer-curl",
    name: "Dumbbell Hammer Curl",
    introduction: "Neutral-grip curl building brachialis thickness and forearm strength.",
    description:
      "<p>Hold dumbbells with palms facing each other. Curl smoothly toward shoulders without swinging your torso.</p>",
    videoUrl: "https://www.youtube.com/watch?v=zC3nLlEvin4",
    type: "STRENGTH",
    mechanics: "ISOLATION",
    equipment: ["DUMBBELL"],
    primaryMuscles: ["BICEPS", "FOREARMS"],
  },
  {
    slug: "overhead-dumbbell-tricep-extension",
    name: "Overhead Dumbbell Tricep Extension",
    introduction: "Deep-stretch isolation move targeting the long head of the triceps.",
    description:
      "<p>Hold one dumbbell overhead with both hands. Keep elbows pointing upward as you lower the weight behind your head, then extend fully.</p>",
    videoUrl: "https://www.youtube.com/watch?v=_gsUck-7M74",
    type: "STRENGTH",
    mechanics: "ISOLATION",
    equipment: ["DUMBBELL"],
    primaryMuscles: ["TRICEPS"],
  },
  {
    slug: "goblet-squat",
    name: "Dumbbell Goblet Squat",
    introduction: "Front-loaded squat promoting upright posture and deep quad engagement.",
    description:
      "<p>Hold a dumbbell vertically against your chest. Squat deep between your knees while keeping heels flat and torso upright.</p>",
    videoUrl: "https://www.youtube.com/watch?v=MeIiIdhvXT4",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["DUMBBELL"],
    primaryMuscles: ["QUADRICEPS"],
    secondaryMuscles: ["GLUTES", "ABDOMINALS"],
  },
  {
    slug: "dumbbell-romanian-deadlift",
    name: "Dumbbell Romanian Deadlift (RDL)",
    introduction: "Hip-hinge builder for hamstrings, glutes, and posterior chain.",
    description:
      "<p>Hold dumbbells in front of thighs with soft knees. Hinge hips straight back keeping spine neutral until you feel a strong hamstring stretch, then drive hips forward.</p>",
    videoUrl: "https://www.youtube.com/watch?v=JCXUYuzwNrM",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["DUMBBELL"],
    primaryMuscles: ["HAMSTRINGS", "GLUTES"],
    secondaryMuscles: ["BACK"],
  },
  {
    slug: "bulgarian-split-squat",
    name: "Bulgarian Split Squat",
    introduction: "High-stimulus single-leg exercise for quads and glutes.",
    description:
      "<p>Place your rear foot on a bench behind you. Lower your back knee toward the floor while keeping your front shin stable, then drive up through the front foot.</p>",
    videoUrl: "https://www.youtube.com/watch?v=2C-uNgKwPLE",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["DUMBBELL", "BENCH"],
    primaryMuscles: ["QUADRICEPS", "GLUTES"],
    secondaryMuscles: ["HAMSTRINGS"],
  },
  {
    slug: "dumbbell-shrug",
    name: "Dumbbell Shrug",
    introduction: "Direct upper-trapezius builder for neck and upper-back thickness.",
    description:
      "<p>Hold heavy dumbbells at your sides. Elevate shoulders straight up toward your ears, pause 1 second, and lower completely.</p>",
    type: "STRENGTH",
    mechanics: "ISOLATION",
    equipment: ["DUMBBELL"],
    primaryMuscles: ["TRAPS"],
    secondaryMuscles: ["FOREARMS"],
  },

  // BARBELL
  {
    slug: "barbell-bench-press",
    name: "Barbell Bench Press",
    introduction: "Primary compound press for chest, anterior delts, and triceps.",
    description:
      "<p>Retract shoulder blades and plant feet firmly. Lower the bar under control to mid-chest, pause briefly, and press back to lockout.</p>",
    videoUrl: "https://www.youtube.com/watch?v=rT7DgCr-3pg",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["BARBELL", "BENCH"],
    primaryMuscles: ["CHEST"],
    secondaryMuscles: ["TRICEPS", "SHOULDERS"],
  },
  {
    slug: "barbell-back-squat",
    name: "Barbell Back Squat",
    introduction: "King of lower-body strength movements for quads, glutes, and core.",
    description:
      "<p>Rest the barbell across your upper traps, brace hard, descend until hips drop below knees, and drive upward keeping knees tracked over toes.</p>",
    videoUrl: "https://www.youtube.com/watch?v=ultWZbUMPL8",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["BARBELL"],
    primaryMuscles: ["QUADRICEPS", "GLUTES"],
    secondaryMuscles: ["HAMSTRINGS", "ABDOMINALS"],
  },
  {
    slug: "conventional-barbell-deadlift",
    name: "Barbell Deadlift",
    introduction: "Full posterior-chain strength lift working hamstrings, glutes, and back.",
    description:
      "<p>Set the bar over mid-foot, grip just outside knees, pull slack out of the bar with a flat back, and push the floor away to lockout.</p>",
    videoUrl: "https://www.youtube.com/watch?v=op9kVnSso6Q",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["BARBELL"],
    primaryMuscles: ["BACK", "HAMSTRINGS", "GLUTES"],
    secondaryMuscles: ["TRAPS", "FOREARMS", "QUADRICEPS"],
  },
  {
    slug: "barbell-bent-over-row",
    name: "Barbell Bent-Over Row",
    introduction: "Heavy horizontal pull for lats, rhomboids, and overall back density.",
    description:
      "<p>Hinge torso to ~45 degrees with a braced core. Pull the barbell into your lower ribs, squeeze your back, and lower under control.</p>",
    videoUrl: "https://www.youtube.com/watch?v=FWJR5Ve8bnQ",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["BARBELL"],
    primaryMuscles: ["BACK", "LATS"],
    secondaryMuscles: ["BICEPS", "TRAPS"],
  },
  {
    slug: "barbell-overhead-press",
    name: "Standing Barbell Overhead Press",
    introduction: "Strict vertical press building shoulder, tricep, and core stability.",
    description:
      "<p>Unrack bar at collarbone height, squeeze glutes and abs, press straight overhead moving head slightly back then through at lockout.</p>",
    videoUrl: "https://www.youtube.com/watch?v=2yjwXTZQDDI",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["BARBELL"],
    primaryMuscles: ["SHOULDERS"],
    secondaryMuscles: ["TRICEPS", "ABDOMINALS"],
  },
  {
    slug: "barbell-bicep-curl",
    name: "Barbell Bicep Curl",
    introduction: "Heavy bilateral bicep movement for arm mass.",
    description:
      "<p>Grip barbell shoulder-width with palms up. Curl smoothly to upper chest keeping elbows still, then lower slowly for 2 seconds.</p>",
    videoUrl: "https://www.youtube.com/watch?v=kwG2ipFRgfo",
    type: "STRENGTH",
    mechanics: "ISOLATION",
    equipment: ["BARBELL"],
    primaryMuscles: ["BICEPS"],
    secondaryMuscles: ["FOREARMS"],
  },
  {
    slug: "barbell-hip-thrust",
    name: "Barbell Hip Thrust",
    introduction: "Top glute hypertrophy movement with peak tension at lockout.",
    description:
      "<p>Rest upper back on a bench with a padded barbell across your hips. Drive through heels to full hip extension, pause 1 second, and lower smoothly.</p>",
    videoUrl: "https://www.youtube.com/watch?v=SEdqd1n0cvg",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["BARBELL", "BENCH"],
    primaryMuscles: ["GLUTES"],
    secondaryMuscles: ["HAMSTRINGS"],
  },

  // PULL-UP BAR
  {
    slug: "pull-up",
    name: "Pull-Up",
    introduction: "Gold-standard vertical pull for lat width and upper-back strength.",
    description:
      "<p>Grip the bar slightly wider than shoulder-width with palms facing away. Pull chest toward the bar driving elbows down, then lower to a dead hang.</p>",
    videoUrl: "https://www.youtube.com/watch?v=eGo4IYlbE5g",
    type: "CALISTHENIC",
    mechanics: "COMPOUND",
    equipment: ["PULLUP_BAR"],
    primaryMuscles: ["LATS", "BACK"],
    secondaryMuscles: ["BICEPS", "FOREARMS"],
  },
  {
    slug: "chin-up",
    name: "Chin-Up",
    introduction: "Underhand pull-up variation placing extra emphasis on biceps and lower lats.",
    description:
      "<p>Grab the bar shoulder-width with palms facing you. Pull chin cleanly above the bar and control the descent all the way down.</p>",
    videoUrl: "https://www.youtube.com/watch?v=brhRXlOhsAM",
    type: "CALISTHENIC",
    mechanics: "COMPOUND",
    equipment: ["PULLUP_BAR"],
    primaryMuscles: ["BICEPS", "LATS"],
    secondaryMuscles: ["BACK", "FOREARMS"],
  },
  {
    slug: "hanging-leg-raise",
    name: "Hanging Leg Raise",
    introduction: "Advanced core movement building strong lower abs and grip endurance.",
    description:
      "<p>Hang from the bar with active shoulders. Curl your pelvis upward as you raise straight or bent legs toward the bar without swinging.</p>",
    videoUrl: "https://www.youtube.com/watch?v=Pr1ieGZ5atk",
    type: "CALISTHENIC",
    mechanics: "ISOLATION",
    equipment: ["PULLUP_BAR"],
    primaryMuscles: ["ABDOMINALS"],
    secondaryMuscles: ["OBLIQUES", "FOREARMS"],
  },

  // KETTLEBELLS
  {
    slug: "kettlebell-swing",
    name: "Kettlebell Swing",
    introduction: "Explosive hip-hinge conditioning drill for glutes, hamstrings, and fat loss.",
    description:
      "<p>Hike the kettlebell between your thighs and snap hips forward powerfully to float the bell to chest height with straight arms.</p>",
    videoUrl: "https://www.youtube.com/watch?v=YSxHifyI6s8",
    type: "POWER",
    mechanics: "COMPOUND",
    equipment: ["KETTLEBELLS"],
    primaryMuscles: ["GLUTES", "HAMSTRINGS"],
    secondaryMuscles: ["BACK", "FULL_BODY"],
  },
  {
    slug: "kettlebell-goblet-squat",
    name: "Kettlebell Goblet Squat",
    introduction: "Lower-body strength and mobility builder using a single kettlebell.",
    description:
      "<p>Hold the kettlebell by the horns at chest height. Sit between your hips with elbows inside knees, then drive straight up.</p>",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["KETTLEBELLS"],
    primaryMuscles: ["QUADRICEPS"],
    secondaryMuscles: ["GLUTES", "ABDOMINALS"],
  },
  {
    slug: "kettlebell-overhead-press",
    name: "Single-Arm Kettlebell Press",
    introduction: "Unilateral overhead press strengthening shoulders and anti-lateral core stability.",
    description:
      "<p>Clean the kettlebell to the rack position, brace your abs, and press straight overhead until bicep aligns with ear.</p>",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["KETTLEBELLS"],
    primaryMuscles: ["SHOULDERS"],
    secondaryMuscles: ["TRICEPS", "OBLIQUES"],
  },

  // BANDS
  {
    slug: "band-pull-apart",
    name: "Resistance Band Pull-Apart",
    introduction: "Posture and rear-delt staple that keeps shoulders healthy.",
    description:
      "<p>Hold a band at chest height with straight arms. Pull hands apart until the band touches your chest, squeezing shoulder blades together.</p>",
    videoUrl: "https://www.youtube.com/watch?v=JObYtU7Y7ag",
    type: "RESISTANCE",
    mechanics: "ISOLATION",
    equipment: ["BANDS"],
    primaryMuscles: ["SHOULDERS", "BACK"],
    secondaryMuscles: ["TRAPS"],
  },
  {
    slug: "band-face-pull",
    name: "Band Face Pull",
    introduction: "Rear-delt and external-rotation move for shoulder longevity.",
    description:
      "<p>Anchor a band at eye level. Pull handles toward your forehead while flaring elbows high and externally rotating your wrists.</p>",
    type: "RESISTANCE",
    mechanics: "COMPOUND",
    equipment: ["BANDS"],
    primaryMuscles: ["SHOULDERS", "TRAPS"],
    secondaryMuscles: ["BACK"],
  },
  {
    slug: "band-bicep-curl",
    name: "Resistance Band Bicep Curl",
    introduction: "Joint-friendly bicep pump with ascending resistance at the top.",
    description:
      "<p>Stand on the middle of the band, grip both ends palms-up, and curl smoothly toward shoulders keeping elbows tucked.</p>",
    type: "RESISTANCE",
    mechanics: "ISOLATION",
    equipment: ["BANDS"],
    primaryMuscles: ["BICEPS"],
  },
  {
    slug: "band-tricep-pushdown",
    name: "Resistance Band Tricep Pushdown",
    introduction: "Constant-tension tricep isolation anywhere you can anchor a band.",
    description:
      "<p>Anchor band overhead, pin elbows to ribs, and extend forearms straight down to full lockout.</p>",
    type: "RESISTANCE",
    mechanics: "ISOLATION",
    equipment: ["BANDS"],
    primaryMuscles: ["TRICEPS"],
  },

  // WEIGHT PLATE & BENCH
  {
    slug: "plate-front-raise",
    name: "Weight Plate Front Raise",
    introduction: "Controlled anterior-delt isolation using a single weight plate.",
    description:
      "<p>Grip a weight plate at 3 and 9 o'clock. Raise straight in front of you to eye level without leaning back, then lower slowly.</p>",
    type: "STRENGTH",
    mechanics: "ISOLATION",
    equipment: ["WEIGHT_PLATE"],
    primaryMuscles: ["SHOULDERS"],
  },
  {
    slug: "weighted-russian-twist",
    name: "Plate Russian Twist",
    introduction: "Loaded rotational core move targeting obliques and abs.",
    description:
      "<p>Sit with torso leaned back ~45 degrees holding a weight plate. Rotate smoothly side to side tapping the plate near each hip.</p>",
    type: "STRENGTH",
    mechanics: "ISOLATION",
    equipment: ["WEIGHT_PLATE"],
    primaryMuscles: ["OBLIQUES", "ABDOMINALS"],
  },
  {
    slug: "bench-dips",
    name: "Bench Tricep Dips",
    introduction: "Accessible bodyweight tricep and anterior-shoulder builder using a bench.",
    description:
      "<p>Place hands on the edge of a bench behind you. Lower hips straight down until upper arms are parallel, then press back up.</p>",
    videoUrl: "https://www.youtube.com/watch?v=6kALZikXxLc",
    type: "BODYWEIGHT",
    mechanics: "COMPOUND",
    equipment: ["BENCH", "BODY_ONLY"],
    primaryMuscles: ["TRICEPS"],
    secondaryMuscles: ["CHEST", "SHOULDERS"],
  },
  {
    slug: "bench-step-up",
    name: "Bench Step-Up",
    introduction: "Unilateral leg & glute builder with minimal spinal loading.",
    description:
      "<p>Plant one foot fully on a sturdy bench. Drive straight up through that heel without pushing off the trailing leg, then lower under control.</p>",
    type: "STRENGTH",
    mechanics: "COMPOUND",
    equipment: ["BENCH", "BODY_ONLY"],
    primaryMuscles: ["QUADRICEPS", "GLUTES"],
    secondaryMuscles: ["HAMSTRINGS", "CALVES"],
  },
];

async function getOrCreateAttributeName(name: ExerciseAttributeNameEnum) {
  return prisma.exerciseAttributeName.upsert({
    where: { name },
    update: {},
    create: { name },
  });
}

async function getOrCreateAttributeValue(attributeNameId: string, value: ExerciseAttributeValueEnum) {
  return prisma.exerciseAttributeValue.upsert({
    where: { attributeNameId_value: { attributeNameId, value } },
    update: {},
    create: { attributeNameId, value },
  });
}

async function linkAttribute(exerciseId: string, name: ExerciseAttributeNameEnum, value: ExerciseAttributeValueEnum) {
  const attrName = await getOrCreateAttributeName(name);
  const attrValue = await getOrCreateAttributeValue(attrName.id, value);
  await prisma.exerciseAttribute.upsert({
    where: {
      exerciseId_attributeNameId_attributeValueId: {
        exerciseId,
        attributeNameId: attrName.id,
        attributeValueId: attrValue.id,
      },
    },
    update: {},
    create: {
      exerciseId,
      attributeNameId: attrName.id,
      attributeValueId: attrValue.id,
    },
  });
}

function getYouTubeThumbnail(videoUrl?: string): string | null {
  if (!videoUrl) return null;
  try {
    const id = new URL(videoUrl).searchParams.get("v");
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
  } catch {
    return null;
  }
}

async function main() {
  console.log(`Seeding ${EXERCISES.length} curated GymRat exercises...`);

  for (const item of EXERCISES) {
    const thumbnailUrl = getYouTubeThumbnail(item.videoUrl);
    const exercise = await prisma.exercise.upsert({
      where: { slugEn: item.slug },
      update: {
        name: item.name,
        nameEn: item.name,
        introduction: item.introduction,
        introductionEn: item.introduction,
        description: item.description,
        descriptionEn: item.description,
        fullVideoUrl: item.videoUrl ?? null,
        fullVideoImageUrl: thumbnailUrl,
      },
      create: {
        slug: item.slug,
        slugEn: item.slug,
        name: item.name,
        nameEn: item.name,
        introduction: item.introduction,
        introductionEn: item.introduction,
        description: item.description,
        descriptionEn: item.description,
        fullVideoUrl: item.videoUrl ?? null,
        fullVideoImageUrl: thumbnailUrl,
      },
    });

    await linkAttribute(exercise.id, "TYPE", item.type);
    await linkAttribute(exercise.id, "MECHANICS_TYPE", item.mechanics);
    for (const eq of item.equipment) {
      await linkAttribute(exercise.id, "EQUIPMENT", eq);
    }
    for (const muscle of item.primaryMuscles) {
      await linkAttribute(exercise.id, "PRIMARY_MUSCLE", muscle);
    }
    for (const muscle of item.secondaryMuscles ?? []) {
      await linkAttribute(exercise.id, "SECONDARY_MUSCLE", muscle);
    }
  }

  const total = await prisma.exercise.count();
  console.log(`Done! Total exercises in database: ${total}`);
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
