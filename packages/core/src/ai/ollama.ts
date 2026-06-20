import { config } from "../config.js";
import { LLMProvider, type ChatFn } from "./llm.js";

/** Local, fully-FOSS LLM via Ollama (https://ollama.com). */
export function createOllamaProvider() {
  const chat: ChatFn = async (system, user) => {
    const res = await fetch(`${config.ai.ollama.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: config.ai.ollama.model,
        stream: false,
        format: "json",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Ollama error ${res.status}`);
    const data = (await res.json()) as { message?: { content?: string } };
    return data.message?.content ?? "";
  };
  return new LLMProvider("ollama", chat);
}
