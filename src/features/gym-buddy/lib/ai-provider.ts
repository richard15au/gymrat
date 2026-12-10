import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

const DEEPSEEK_BASE_URL = "https://api.deepseek.com/v1";
const DEFAULT_DEEPSEEK_MODEL = "deepseek-chat";

export function getAiProviderConfig() {
  const deepseekApiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (deepseekApiKey) {
    return {
      name: "deepseek",
      baseURL: DEEPSEEK_BASE_URL,
      apiKey: deepseekApiKey,
      model: process.env.DEEPSEEK_MODEL?.trim() || DEFAULT_DEEPSEEK_MODEL,
    };
  }

  const omnirouteBaseUrl = process.env.OMNIROUTE_BASE_URL?.trim();
  const omnirouteApiKey = process.env.OMNIROUTE_API_KEY?.trim();
  if (omnirouteBaseUrl && omnirouteApiKey) {
    return {
      name: "omniroute",
      baseURL: omnirouteBaseUrl,
      apiKey: omnirouteApiKey,
      model: process.env.OMNIROUTE_MODEL?.trim() || "default",
    };
  }

  return null;
}

export function getGymBuddyModel(overrideModel?: string) {
  const config = getAiProviderConfig();

  if (!config) {
    throw new Error("AI provider is not configured. Set DEEPSEEK_API_KEY in your environment variables.");
  }

  const provider = createOpenAICompatible({
    name: config.name,
    baseURL: config.baseURL,
    apiKey: config.apiKey,
  });

  return provider.chatModel(overrideModel?.trim() || config.model);
}
