# GymRat — AI Gym Buddy & Calorie Deficit Coach

A mobile-first fitness and nutrition web app (PWA) combining **1,200+ exercise how-to video tutorials**, a **workout session logger**, a **Calorie Deficit & Meal Tracker**, and a **live streaming AI Gym Buddy** built with the **Vercel AI SDK** and **OmniRoute**.

> **Live Demo:** _Coming soon (Vercel deployment)_  
> **Base:** Built on top of the open-source [Snouzy/workout-cool](https://github.com/Snouzy/workout-cool) platform (MIT License), extended with full-stack AI coaching and calorie-deficit nutrition tracking.

---

## Key Features

### Live AI Gym Buddy & Food Coach (Vercel AI SDK + OmniRoute)
- Accessible anywhere in the app via the floating mobile-first **Gym Buddy** bottom sheet (`GymBuddyDrawer`) and inline on the **Nutrition** screen.
- Powered by the **Vercel AI SDK** (`streamText`, `useChat`, `DefaultChatTransport`, multi-step tool calling) connected to an OpenAI-compatible **OmniRoute** gateway.
- **5 live agent tools** connected directly to PostgreSQL via Prisma:
  - `searchExerciseTutorials` — pulls matching exercises and video demo URLs from the exercise library.
  - `calculateCalorieDeficit` — computes Mifflin-St Jeor BMR, TDEE, daily calorie deficit, and high-protein macro targets.
  - `logMeal` — logs meals with calories and macros to `MealLog`.
  - `getTodayNutritionSummary` — reads today's consumed vs. remaining calories and protein before recommending what to eat next.
  - `getRecentWorkouts` — checks recent training sessions to tailor recovery and training-day vs. rest-day advice.

### Mobile Calorie Deficit & Meal Tracker (`/en/nutrition`)
- **Daily Calorie & Macro Budget:** Live remaining-calorie counter with Protein, Carbs, and Fat progress bars.
- **Calorie Deficit Calculator:** Configurable weight, height, age, sex, activity level, goal (`cut` / `maintain` / `bulk`), and daily deficit (`150–750 kcal`) with safe calorie floors.
- **Quick Meal Logging:** Fast mobile form (`POST /api/nutrition/meals`) + today's meal feed with one-tap delete (`DELETE /api/nutrition/meals/[id]`), plus graceful guest-mode fallback when signed out.

### Exercise Video Library & Workout Tracker
- **1,200+ exercises** with video demonstrations, target muscle maps, and equipment filters.
- **3-step Workout Builder**, live set/rep/weight tracking, workout history, and structured training programs.
- **Mobile-first PWA** with docked bottom navigation and mobile-compatible auth sessions (`getMobileCompatibleSession`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Actions), React 19, TypeScript |
| AI / Agent | Vercel AI SDK (`ai`, `@ai-sdk/react`, `@ai-sdk/openai-compatible`) + OmniRoute |
| Database | PostgreSQL + Prisma ORM |
| Styling & UI | Tailwind CSS, Radix UI, shadcn/ui, Lucide Icons |
| Auth | Better Auth (Web + Mobile-compatible sessions) |
| Validation & Testing | Zod, Vitest, ESLint |
| Deployment | Vercel (Next.js) + Neon / Supabase PostgreSQL |

---

## Local Setup

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Fill in your PostgreSQL `DATABASE_URL`, Better Auth secrets, Google OAuth credentials (optional), and OmniRoute settings:
   ```env
   OMNIROUTE_BASE_URL="https://your-omniroute-host/v1"
   OMNIROUTE_API_KEY="your-omniroute-api-key"
   OMNIROUTE_MODEL="default"
   ```

3. **Push schema & seed sample exercises**
   ```bash
   npx prisma db push
   pnpm db:seed
   ```

4. **Run the dev server**
   ```bash
   pnpm dev
   ```
   Open `http://localhost:3000` (workouts + floating **Gym Buddy**) or `http://localhost:3000/en/nutrition` (**Calorie Deficit & Meal Tracker**).

---

## Deploying to Vercel

1. Import `richard15au/gymrat` in [Vercel](https://vercel.com/new).
2. Connect a PostgreSQL database (e.g., **Neon** or **Supabase**) and set `DATABASE_URL`.
3. Add `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, `OMNIROUTE_BASE_URL`, `OMNIROUTE_API_KEY`, and `OMNIROUTE_MODEL` in Vercel Project Settings → Environment Variables.
4. Deploy — Vercel automatically runs `prisma generate` on install and builds the Next.js app.

---

## Verification

```bash
npx tsc --noEmit   # TypeScript strict check
pnpm lint          # ESLint
pnpm test          # Vitest unit tests (46/46 passing)
```

---

## License & Attribution

Licensed under the [MIT License](./LICENSE).  
Core workout builder and exercise catalog originally forked from [Snouzy/workout-cool](https://github.com/Snouzy/workout-cool).
