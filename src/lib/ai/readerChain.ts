import "server-only";
import type { AskReader } from "@/types/ai";
import { readWithClaude } from "./readWithClaude";
import { readWithGemini } from "./readWithGemini";
import { readWithGroq } from "./readWithGroq";
import { readWithOllama } from "./readWithOllama";

/**
 * The readers to ask, in order: Claude (if `ANTHROPIC_API_KEY`), Gemini's free tier (if `GEMINI_API_KEY`), Groq's free plan (if
 * `GROQ_API_KEY`), then the local Ollama model, which is always tried last. The photo route and the describe-a-part box share it.
 */
export function readerChain(env: Record<string, string | undefined> = process.env): AskReader[] {
  const readers: AskReader[] = [];
  const claudeKey = env.ANTHROPIC_API_KEY?.trim();
  const geminiKey = env.GEMINI_API_KEY?.trim();
  const groqKey = env.GROQ_API_KEY?.trim();
  if (claudeKey) readers.push({ name: "claude", ask: (ask, signal) => readWithClaude(ask, claudeKey, signal) });
  if (geminiKey) readers.push({ name: "gemini", ask: (ask, signal) => readWithGemini(ask, geminiKey, signal) });
  if (groqKey) readers.push({ name: "groq", ask: (ask, signal) => readWithGroq(ask, groqKey, signal) });
  readers.push({ name: "ollama", ask: readWithOllama });
  return readers;
}
