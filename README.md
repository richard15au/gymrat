<div align="center">

# GymRat — AI Gym Buddy & Calorie Deficit Coach

**A mobile-first fitness & nutrition PWA combining 1,200+ exercise how-to videos, workout tracking, a Calorie Deficit & Meal Tracker, and a live streaming AI Coach powered by the Vercel AI SDK + DeepSeek.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-gymrat--six.vercel.app-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://gymrat-six.vercel.app)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![Vercel AI SDK](https://img.shields.io/badge/Vercel%20AI%20SDK-v7-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://sdk.vercel.ai)
[![DeepSeek API](https://img.shields.io/badge/DeepSeek-deepseek--chat-4f46e5?style=for-the-badge)](https://platform.deepseek.com)
[![Prisma + Neon](https://img.shields.io/badge/Prisma-Neon%20Postgres-2d3748?style=for-the-badge&logo=prisma&logoColor=white)](https://neon.tech)

[**Try Live App →**](https://gymrat-six.vercel.app) · [**Nutrition Tracker →**](https://gymrat-six.vercel.app/en/nutrition)

</div>

---

## Live Screenshots

### Mobile-First PWA Experience

| Workout Builder & Videos | Calorie Deficit & Meal Tracker | Live AI Gym Buddy |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/mobile-workouts.png" alt="Mobile Workout Builder" width="260" /> | <img src="./docs/screenshots/mobile-nutrition.png" alt="Mobile Nutrition and Calorie Deficit Tracker" width="260" /> | <img src="./docs/screenshots/mobile-gym-buddy.png" alt="Mobile Gym Buddy Drawer" width="260" /> |

### Real-Time Tool Calling & Streaming Meal Coach (DeepSeek)

<p align="center">
  <img src="./docs/screenshots/gym-buddy-live.jpg" alt="Live DeepSeek Gym Buddy Tool Calling Response" width="760" />
</p>

> Above: Gym Buddy automatically invokes the `getTodayNutritionSummary` server tool (`Checked today's calories & protein`) and streams structured, macro-calculated calorie-deficit meal recommendations in real time.

---

## System Architecture & AI Agent Flowchart

```mermaid
flowchart LR
    subgraph Client["Mobile-First PWA (Next.js 16 + React 19)"]
        WB["Workout Builder &<br/>Exercise Video Library"]
        NT["Nutrition & Calorie<br/>Deficit Tracker (/en/nutrition)"]
        GB["Floating Gym Buddy<br/>Bottom Sheet (useChat)"]
    end

    subgraph API["Next.js App Router API Layer"]
        CHAT["POST /api/gym-buddy<br/>(Vercel AI SDK streamText)"]
        NUTR["GET/PUT /api/nutrition<br/>POST/DELETE /api/nutrition/meals"]
        AUTH["Better Auth<br/>(Web + Mobile Sessions)"]
    end

    subgraph AI["AI Reasoning & Coaching Skills"]
        DS["DeepSeek API<br/>(deepseek-chat, temp 0.4)"]
        SKILLS["4 Coaching Skills Playbook<br/>(Deficit Meals, Meal Logger,<br/>Form Videos, Macro Math)"]
    end

    subgraph Tools["Server-Side Agent Tools (Zod + Prisma)"]
        T1["searchExerciseTutorials"]
        T2["calculateCalorieDeficit"]
        T3["logMeal"]
        T4["getTodayNutritionSummary"]
        T5["getRecentWorkouts"]
    end

    DB[("Neon Serverless<br/>PostgreSQL + Prisma")]

    WB & NT & GB -->|DefaultChatTransport| CHAT
    NT -->|REST + Zod| NUTR
    CHAT & NUTR --> AUTH
    CHAT <-->|Tool Loop <= 5 steps| DS
    SKILLS -.->|System Prompt| CHAT
    CHAT --> T1 & T2 & T3 & T4 & T5
    T1 & T2 & T3 & T4 & T5 --> DB
    NUTR --> DB
```

---

## Key Features & Engineering Highlights

### 1. Live AI Gym Buddy & Food Coach (`Vercel AI SDK` + `DeepSeek`)
- **Streaming Multi-Step Agent:** Built on `ai` v7 (`streamText`, `stepCountIs`, `convertToModelMessages`) and `@ai-sdk/react` (`useChat`, `DefaultChatTransport`) connected directly to DeepSeek (`deepseek-chat`).
- **Modular Coaching Skills Playbook:** Custom prompt/tool rules in [`coach-skills.ts`](./src/features/gym-buddy/lib/coach-skills.ts) tuned for mobile readability (`< 180 words`, exact macro lines like `520 kcal | 55g P | 45g C | 9g F`, zero hallucinated video URLs).
- **5 Database-Backed Agent Tools:**
  - `searchExerciseTutorials` — queries PostgreSQL for real exercise video demos & cues.
  - `calculateCalorieDeficit` — runs Mifflin-St Jeor BMR/TDEE + high-protein macro splits with safe calorie floors.
  - `logMeal` — parses casual meal descriptions and writes directly to `MealLog`.
  - `getTodayNutritionSummary` — inspects consumed vs. remaining calories & protein before recommending food.
  - `getRecentWorkouts` — checks training history to tailor recovery & training-day vs. rest-day nutrition.

### 2. Mobile Calorie Deficit & Meal Tracker (`/en/nutrition`)
- **Daily Calorie & Macro Budget:** Live remaining-calorie display with Protein, Carbs, and Fat progress bars.
- **Calorie Deficit Calculator:** Adjustable weight, height, age, sex, activity level, goal (`cut` / `maintain` / `bulk`), and daily deficit (`150–750 kcal`).
- **Dual Persistence Mode:** Persists to Neon PostgreSQL via Better Auth for signed-in users, with a seamless client-side fallback for guests trying the live demo.
- **Inline AI Food Coach:** One-tap calorie-deficit meal prompts that auto-refresh the calorie budget when the agent logs a meal.

### 3. Exercise How-To Videos & Workout Tracker
- **1,200+ exercises** with video demonstrations, muscle maps, and equipment filters.
- **3-step Workout Builder**, set/rep/weight logging, progress stats, and training programs.
- **Installable PWA** with docked bottom navigation and mobile-compatible auth sessions (`getMobileCompatibleSession`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework & UI** | Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS, Radix UI / shadcn/ui, Lucide Icons |
| **AI & Agent** | Vercel AI SDK (`ai`, `@ai-sdk/react`, `@ai-sdk/openai-compatible`), DeepSeek API (`deepseek-chat`) |
| **Database & ORM** | Neon Serverless PostgreSQL, Prisma ORM |
| **Auth & Validation** | Better Auth (web + mobile-compatible sessions), Zod, `@t3-oss/env-nextjs` |
| **Testing & Quality** | Vitest (46 unit tests), ESLint, strict TypeScript (`tsc --noEmit`) |
| **Deployment** | Vercel (CI/CD auto-deploys from GitHub) |

---

## Project Structure (Added AI & Nutrition Modules)

```text
├── app/
│   ├── [locale]/(app)/nutrition/page.tsx      # Mobile Calorie Deficit & Meal Tracker page
│   └── api/
│       ├── gym-buddy/route.ts                 # Streaming Vercel AI SDK + DeepSeek agent (5 tools)
│       └── nutrition/
│           ├── route.ts                       # GET/PUT daily nutrition summary & profile
│           └── meals/
│               ├── route.ts                   # POST quick meal logger
│               └── [id]/route.ts              # DELETE meal log
├── src/features/gym-buddy/
│   ├── lib/
│   │   ├── ai-provider.ts                     # DeepSeek API provider (with OpenAI-compatible fallback)
│   │   ├── coach-skills.ts                    # DeepSeek coaching skills playbook & chat tuning
│   │   ├── nutrition-math.ts                  # Mifflin-St Jeor TDEE & high-protein macro engine
│   │   └── nutrition-math.test.ts             # Unit tests for deficit & safe calorie floors
│   └── ui/
│       ├── GymBuddyDrawer.tsx                 # Floating mobile bottom-sheet AI coach
│       └── NutritionTracker.tsx               # Calorie budget, meal logger & inline AI food coach
└── prisma/schema.prisma                       # Added NutritionProfile & MealLog models
```

---

## Local Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment variables
cp .env.example .env
# Set DATABASE_URL, BETTER_AUTH_URL, BETTER_AUTH_SECRET, NEXT_PUBLIC_APP_URL, DEEPSEEK_API_KEY

# 3. Push schema & seed exercises
npx prisma db push
pnpm db:seed

# 4. Run dev server
pnpm dev
```

### Verification

```bash
npx tsc --noEmit   # Strict TypeScript check
pnpm lint          # ESLint
pnpm test          # Vitest (46/46 tests passing)
```

---

## License & Attribution

Licensed under the [MIT License](./LICENSE).  
Workout builder and exercise catalog forked from the open-source [Snouzy/workout-cool](https://github.com/Snouzy/workout-cool) project and extended with full-stack AI coaching (Vercel AI SDK + DeepSeek) and calorie-deficit nutrition tracking.
