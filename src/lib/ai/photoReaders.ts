import "server-only";
import type { PhotoReader } from "@/types/ai";
import { readWithClaude } from "./readWithClaude";
import { readWithGemini } from "./readWithGemini";
import { readWithGroq } from "./readWithGroq";
import { readWithOllama } from "./readWithOllama";

/**
 * The photo readers to try, in order: Claude (if `ANTHROPIC_API_KEY`), Gemini's free tier (if `GEMINI_API_KEY`), Groq's free
 * plan (if `GROQ_API_KEY`), then the local Ollama model, which is always tried last.
 */
export function photoReaders(env: Record<string, string | undefined> = process.env): PhotoReader[] {
  const readers: PhotoReader[] = [];
  const claudeKey = env.ANTHROPIC_API_KEY?.trim();
  const geminiKey = env.GEMINI_API_KEY?.trim();
  const groqKey = env.GROQ_API_KEY?.trim();
  if (claudeKey) readers.push({ name: "claude", read: (photo, signal) => readWithClaude(photo, claudeKey, signal) });
  if (geminiKey) readers.push({ name: "gemini", read: (photo, signal) => readWithGemini(photo, geminiKey, signal) });
  if (groqKey) readers.push({ name: "groq", read: (photo, signal) => readWithGroq(photo, groqKey, signal) });
  readers.push({ name: "ollama", read: readWithOllama });
  return readers;
}
