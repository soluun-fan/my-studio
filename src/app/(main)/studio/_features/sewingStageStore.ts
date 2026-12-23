type Listener = () => void;

let current: number | null = null;
const listeners = new Set<Listener>();

/**
 * The assembly step «Амьдаар оёх» is sewing now (from 0; null when none), shared by the 3D window that runs it and the Sewing tab
 * that lights the same step up. One per page.
 */
export const sewingStageStore = {
  get: (): number | null => current,
  set(next: number | null): void {
    if (next === current) return;
    current = next;
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
};
