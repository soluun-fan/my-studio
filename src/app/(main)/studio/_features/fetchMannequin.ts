import type { MannequinMesh, MannequinRequest } from "@/types/mannequin";

/** Mannequins kept in the browser: trying fabrics asks for the same one again and again. */
const KEPT = 6;
const kept = new Map<string, Promise<MannequinMesh>>();

async function ask(body: string): Promise<MannequinMesh> {
  const response = await fetch("/studio/mannequin", { method: "POST", headers: { "Content-Type": "application/json" }, body });
  if (!response.ok) throw new Error(`Mannequin request failed (${response.status})`);
  return response.json();
}

/** Asks the server for the mannequin, or takes it from the last few. Throws when it could not be made. */
export function fetchMannequin({ measurements, mannequin }: MannequinRequest): Promise<MannequinMesh> {
  const key = JSON.stringify({ measurements, mannequin });
  const known = kept.get(key);
  if (known) return known;
  const mesh = ask(key);
  kept.set(key, mesh);
  mesh.catch(() => kept.delete(key));
  for (const oldest of kept.keys()) { if (kept.size <= KEPT) break; kept.delete(oldest); }
  return mesh;
}
