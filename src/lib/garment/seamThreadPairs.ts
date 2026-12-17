import { draftSeamId } from "@/lib/sewing/draftSeamId";
import type { DrapedThread } from "@/types/drapedThread";
import type { GarmentDesign } from "@/types/garment";
import type { CutGarment } from "./cutGarment";
import { seamOfThreads } from "./seamOfThreads";

/** Threads drawn per seam, evenly along it (fewer on a seam with fewer points). */
const PER_SEAM = 12;

/**
 * The sewing threads to draw (C3): for every seam of the design, drafted or sewn by hand (a user seam's parts counted as one), about
 * a dozen of its point-to-point threads, spread evenly from end to end, each end as [part, vertex] of the draped parts. Darts are
 * left out. Reads only the cut garment, so the drape is not touched.
 */
export function seamThreadPairs(design: GarmentDesign, cut: CutGarment): DrapedThread[] {
  const seamOf = seamOfThreads(design, cut);
  const partOf = (particle: number): [number, number] => {
    let part = cut.first.length - 1;
    while (part > 0 && cut.first[part] > particle) part--;
    return [part, particle - cut.first[part]];
  };
  const bySeam = new Map<string, { kind?: DrapedThread["kind"]; threads: number[] }>();
  seamOf.forEach((seam, thread) => {
    const sewn = design.seams[seam];
    if (!sewn) return;
    const id = sewn.id ?? draftSeamId(sewn);
    const entry = bySeam.get(id) ?? { ...(sewn.kind && { kind: sewn.kind }), threads: [] };
    entry.threads.push(thread);
    bySeam.set(id, entry);
  });
  return [...bySeam].flatMap(([seam, { kind, threads }]) => {
    const count = Math.min(PER_SEAM, threads.length);
    const picked = Array.from({ length: count }, (_, k) => threads[count === 1 ? 0 : Math.round((k * (threads.length - 1)) / (count - 1))]);
    return picked.map((thread): DrapedThread => ({ seam, ...(kind && { kind }), a: partOf(cut.threads.a[thread]), b: partOf(cut.threads.b[thread]) }));
  });
}
