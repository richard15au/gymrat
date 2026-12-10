import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export function getOmniRouteConfig() {
  const baseURL = process.env.OMNIROUTE_BASE_URL?.trim();
  const apiKey = process.env.OMNIROUTE_API_KEY?.trim();
  const model = process.env.OMNIROUTE_MODEL?.trim() || "default";

  if (!baseURL || !apiKey) {
    return null;
  }

  return { baseURL, apiKey, model };
}

export function getOmniRouteModel(overrideModel?: string) {
  const config = getOmniRouteConfig();

  if (!config) {
    throw new Error(
      "OmniRoute is not configured. Set OMNIROUTE_BASE_URL, OMNIROUTE_API_KEY, and OMNIROUTE_MODEL in your environment variables.",
    );
  }

  const provider = createOpenAICompatible({
    name: "omniroute",
    baseURL: config.baseURL,
    apiKey: config.apiKey,
  });

  return provider.chatModel(overrideModel?.trim() || config.model);
}
