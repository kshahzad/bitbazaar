import { config } from "../config.js";
import { LLMProvider, type ChatFn } from "./llm.js";

/** OpenAI-compatible Chat Completions (used only if AI_PROVIDER=openai). */
export function createOpenAIProvider() {
  const chat: ChatFn = async (system, user) => {
    if (!config.ai.openai.apiKey) throw new Error("OPENAI_API_KEY missing");
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.ai.openai.apiKey}`,
      },
      body: JSON.stringify({
        model: config.ai.openai.model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI error ${res.status}`);
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content ?? "";
  };
  return new LLMProvider("openai", chat);
}
