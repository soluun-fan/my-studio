/** `answer`, or `fallback` when it has not settled within `ms`. */
export function settledWithin<Answer>(answer: Promise<Answer>, ms: number, fallback: Answer): Promise<Answer> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<Answer>((resolve) => { timer = setTimeout(() => resolve(fallback), ms); });
  return Promise.race([answer, late]).finally(() => clearTimeout(timer));
}
