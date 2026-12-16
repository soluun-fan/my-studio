import type { MannequinMesh, MannequinRequest } from "@/types/mannequin";
import { buildMannequinHere } from "./buildMannequinHere";

/** Mannequins kept in the browser: trying fabrics asks for the same one again and again. */
const KEPT = 6;
const kept = new Map<string, Promise<MannequinMesh>>();

/** Built in this browser when it can (plan P4: nothing but the photo read needs the server); else made by the server. */
async function ask(request: MannequinRequest, body: string): Promise<MannequinMesh> {
  const here = await buildMannequinHere(request);
  if (here) return here;
  const response = await fetch("/studio/mannequin", { method: "POST", headers: { "Content-Type": "application/json" }, body });
  if (!response.ok) throw new Error(`Mannequin request failed (${response.status})`);
  return response.json();
}

/** The mannequin, built here or by the server, or taken from the last few. Throws when it could not be made. */
export function fetchMannequin({ measurements, mannequin }: MannequinRequest): Promise<MannequinMesh> {
  const key = JSON.stringify({ measurements, mannequin });
  const known = kept.get(key);
  if (known) return known;
  const mesh = ask({ measurements, mannequin }, key);
  kept.set(key, mesh);
  mesh.catch(() => kept.delete(key));
  for (const oldest of kept.keys()) { if (kept.size <= KEPT) break; kept.delete(oldest); }
  return mesh;
}
