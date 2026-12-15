import type { StudioSnapshot } from "./editPartOf";

/**
 * The studio with outfit garment `index` taken up for editing (CLO: selecting another garment of the avatar): it becomes the
 * garment of the 2D and 3D windows with its fabric, and the one edited until now takes its place in the outfit.
 */
export function wornAsEdited(snapshot: StudioSnapshot, index: number): StudioSnapshot {
  const outfit = snapshot.outfit ?? [];
  const taken = outfit[index];
  if (!taken) return snapshot;
  const { spec, material: fabric, tuning, pieceFabrics, pieceContacts } = snapshot;
  return {
    ...snapshot, spec: taken.spec, material: taken.fabric, tuning: taken.tuning, pieceFabrics: taken.pieceFabrics, pieceContacts: taken.pieceContacts,
    outfit: outfit.map((garment, k) => (k === index ? { spec, fabric, tuning, pieceFabrics, pieceContacts } : garment)),
  };
}
