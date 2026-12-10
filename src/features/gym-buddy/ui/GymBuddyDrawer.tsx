"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dumbbell, Flame, Loader2, Send, Utensils, X } from "lucide-react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";

interface NutritionSnapshot {
  authenticated: boolean;
  profile: {
    goal: string;
    dailyCalorieTarget: number;
    dailyProteinGrams: number;
  } | null;
  today: {
    calories: number;
    proteinGrams: number;
  };
}

const QUICK_PROMPTS = [
  {
    label: "Calorie deficit meal ideas",
    prompt: "Suggest 3 high-protein meals under 550 kcal that fit my calorie deficit today.",
  },
  {
    label: "How-to exercise videos",
    prompt: "Show me how to do incline dumbbell press with video demos and key form cues.",
  },
  {
    label: "Set my calorie deficit",
    prompt: "Help me calculate my daily calorie deficit and protein target.",
  },
  {
    label: "Log what I ate",
    prompt: "Log 200g grilled chicken breast, 150g cooked rice, and broccoli for lunch and tell me what's left today.",
  },
];

const TOOL_LABELS: Record<string, string> = {
  "tool-searchExerciseTutorials": "Searched exercise video library",
  "tool-calculateCalorieDeficit": "Calculated calorie & macro targets",
  "tool-logMeal": "Logged meal",
  "tool-getTodayNutritionSummary": "Checked today's calories & protein",
  "tool-getRecentWorkouts": "Checked recent workouts",
};

function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("");
}

function getMessageToolNames(message: UIMessage): string[] {
  return message.parts
    .filter((part) => part.type.startsWith("tool-"))
    .map((part) => TOOL_LABELS[part.type] ?? "Used coach tool");
}

export function GymBuddyDrawer() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [nutrition, setNutrition] = useState<NutritionSnapshot | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/gym-buddy" }), []);

  const { messages, sendMessage, status, error, stop } = useChat({
    transport,
  });

  const isStreaming = status === "submitted" || status === "streaming";

  const refreshNutrition = useCallback(async () => {
    try {
      const res = await fetch("/api/nutrition");
      if (res.ok) {
        const data = (await res.json()) as NutritionSnapshot;
        setNutrition(data);
      }
    } catch {
      // Non-blocking: nutrition bar is optional
    }
  }, []);

  useEffect(() => {
    if (open) {
      void refreshNutrition();
    }
  }, [open, refreshNutrition]);

  // Refresh nutrition bar after an assistant turn finishes (e.g., meal logged or target updated)
  useEffect(() => {
    if (open && status === "ready" && messages.length > 0) {
      void refreshNutrition();
    }
  }, [open, status, messages.length, refreshNutrition]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const handleSend = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isStreaming) return;
    if (!textToSend) setInput("");
    await sendMessage({ text: trimmed });
  };

  const remainingCals =
    nutrition?.profile != null ? nutrition.profile.dailyCalorieTarget - nutrition.today.calories : null;
  const remainingProtein =
    nutrition?.profile != null ? nutrition.profile.dailyProteinGrams - nutrition.today.proteinGrams : null;

  return (
    <>
      {!open && (
        <button
          aria-label="Open Gym Buddy"
          className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg ring-1 ring-slate-900/10 transition-transform hover:scale-[1.02] active:scale-[0.98] dark:bg-emerald-500 dark:text-slate-950"
          onClick={() => setOpen(true)}
          type="button"
        >
          <Dumbbell className="h-4 w-4" />
          <span>Gym Buddy</span>
        </button>
      )}

      {open && (
        <div
          aria-label="Gym Buddy Coach"
          className="fixed inset-0 z-50 flex items-end justify-end bg-black/40 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
          role="dialog"
        >
          <div className="flex h-[85vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white text-slate-900 shadow-2xl ring-1 ring-slate-200 dark:bg-[#1b1c1e] dark:text-slate-100 dark:ring-slate-700 sm:h-[640px] sm:max-w-md sm:rounded-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <Dumbbell className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold leading-tight">Gym Buddy</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Form videos, workouts & calorie deficit coach</p>
                </div>
              </div>
              <button
                aria-label="Close Gym Buddy"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                onClick={() => setOpen(false)}
                type="button"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Today's calorie deficit status strip */}
            {nutrition?.profile && (
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <Flame className="h-3.5 w-3.5 text-amber-500" />
                  <span>
                    {nutrition.today.calories} / {nutrition.profile.dailyCalorieTarget} kcal
                    {remainingCals !== null && (
                      <span className="ml-1 text-slate-500 dark:text-slate-400">
                        ({remainingCals >= 0 ? `${remainingCals} left` : `${Math.abs(remainingCals)} over`})
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                  <Utensils className="h-3.5 w-3.5 text-emerald-500" />
                  <span>
                    {nutrition.today.proteinGrams}g / {nutrition.profile.dailyProteinGrams}g protein
                    {remainingProtein !== null && remainingProtein > 0 ? ` (${remainingProtein}g left)` : ""}
                  </span>
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" ref={scrollRef}>
              {messages.length === 0 ? (
                <div className="space-y-4 py-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">What are we training or eating today?</p>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Ask for exercise how-to videos, form checks, or calorie-deficit food ideas matched to your daily targets.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {QUICK_PROMPTS.map((item) => (
                      <button
                        className="rounded-xl border border-slate-200 px-3 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500/60 hover:bg-emerald-50/50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-emerald-950/30"
                        key={item.label}
                        onClick={() => void handleSend(item.prompt)}
                        type="button"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((message) => {
                  const isUser = message.role === "user";
                  const text = getMessageText(message);
                  const tools = getMessageToolNames(message);

                  return (
                    <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`} key={message.id}>
                      {!isUser && tools.length > 0 && (
                        <div className="mb-1 flex flex-wrap gap-1">
                          {Array.from(new Set(tools)).map((label) => (
                            <span
                              className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              key={label}
                            >
                              {label}
                            </span>
                          ))}
                        </div>
                      )}
                      {text && (
                        <div
                          className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                            isUser
                              ? "bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950"
                              : "bg-slate-100 text-slate-900 dark:bg-slate-800/90 dark:text-slate-100"
                          }`}
                        >
                          {text}
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {isStreaming && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Thinking...</span>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                  {error.message || "Could not reach OmniRoute. Check OMNIROUTE_BASE_URL, OMNIROUTE_API_KEY, and OMNIROUTE_MODEL."}
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              className="flex items-center gap-2 border-t border-slate-200 p-3 dark:border-slate-800"
              onSubmit={(e) => {
                e.preventDefault();
                void handleSend();
              }}
            >
              <input
                aria-label="Message Gym Buddy"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                disabled={isStreaming}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for a video demo or cal-deficit meal..."
                value={input}
              />
              {isStreaming ? (
                <button
                  className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100"
                  onClick={() => stop()}
                  type="button"
                >
                  Stop
                </button>
              ) : (
                <button
                  aria-label="Send message"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white transition-colors hover:bg-emerald-700 disabled:opacity-40"
                  disabled={!input.trim()}
                  type="submit"
                >
                  <Send className="h-4 w-4" />
                </button>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
