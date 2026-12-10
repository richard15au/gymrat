---
name: deepseek-gym-coach
description: Guidelines and prompt/tool engineering standards so DeepSeek (deepseek-chat) performs at its best as GymRat's live mobile gym buddy and calorie-deficit nutrition coach.
---

# DeepSeek Gym Coach Skill

Use this skill whenever editing `app/api/gym-buddy/route.ts`, `src/features/gym-buddy/lib/coach-skills.ts`, or adding new AI tools to GymRat.

## DeepSeek-Specific Best Practices
1. **Temperature:** Keep `temperature` around `0.3–0.5` (`0.4` default) so macro arithmetic, JSON tool arguments, and exercise form cues stay accurate and concise.
2. **Tool-First Grounding:** Explicitly instruct DeepSeek *when* to call each tool before answering:
   - Food advice → `getTodayNutritionSummary` first
   - Casual meal mention → `logMeal` immediately with realistic macro estimates
   - Exercise how-to / muscle request → `searchExerciseTutorials` first (never hallucinate video links)
   - User stats / cut setup → `calculateCalorieDeficit`
   - Recovery / next session → `getRecentWorkouts`
3. **Mobile-First Output Budget:** Target `< 180 words` per reply unless a full multi-day plan is requested. No filler openings; use compact macro lines (`480 kcal | 48g P | 45g C | 11g F`) and 3-bullet form cues (**Setup**, **Execution**, **Common mistake**).
4. **Safety Guardrails:** Enforce safe calorie floors (`>= 1200 kcal` female / `>= 1500 kcal` male) and offer joint-friendly swaps when pain is mentioned.
5. **Strict Zod Tool Schemas:** Give every tool parameter clear `.describe(...)` hints and sensible defaults so `deepseek-chat` emits valid tool calls on the first try.
