import "server-only";
import { AI_SETTINGS } from "./aiSettings";

/** Settles after `ms`, or at once when `signal` aborts. */
function graceOf(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(timer); resolve(); }, { once: true });
  });
}

/**
 * Asks the same question twice at once (`read`), so an answer that wobbles between runs shows itself: the photo route keeps what
 * both say and asks the person about the rest. The first answer in is `first`; the other is waited for `secondReadGraceMs` at most,
 * then cancelled. One failing still gives the other alone (`second` null); both failing throws the first one's error.
 */
export async function readTwice<Answer>(read: (signal: AbortSignal) => Promise<Answer>, signal?: AbortSignal): Promise<{ first: Answer; second: Answer | null }> {
  const late = new AbortController(), stop = signal ? AbortSignal.any([signal, late.signal]) : late.signal;
  const reads = [read(stop), read(stop)];
  const first = await Promise.any(reads).catch(async () => { throw (await Promise.allSettled(reads)).find((one) => one.status === "rejected")?.reason; });
  const settled = await Promise.race([Promise.allSettled(reads), graceOf(AI_SETTINGS.secondReadGraceMs, stop).then(() => null)]);
  late.abort();
  if (!settled) return { first, second: null };
  const answers = settled.flatMap((one) => (one.status === "fulfilled" ? [one.value] : []));
  return { first, second: answers.length === 2 ? answers[answers[0] === first ? 1 : 0] : null };
}
