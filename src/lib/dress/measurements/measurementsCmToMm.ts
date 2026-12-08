/** Converts book/UI measurements (cm) to engine units (mm), key by key. Only at the input boundary. */
export function measurementsCmToMm<T extends Record<string, number>>(measurementsCm: T): T {
  const entries = Object.entries(measurementsCm).map(([key, value]) => [key, value * 10]);
  return Object.fromEntries(entries) as T;
}
