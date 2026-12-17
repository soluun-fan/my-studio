import type { StudioSnapshot } from "./editPartOf";
import type { ProjectFile } from "./projectFileSchema";
import { PROJECT_FILE } from "./projectFileSettings";

/** The project file for the studio as it is now, under `name`, stamped with the time it was saved. */
export function projectFileOf(snapshot: StudioSnapshot, name: string, savedAt: Date): ProjectFile {
  const { spec, picked, material, tuning, pieceFabrics, pieceContacts, colours, looks, mannequin, layout, outfit, pieceFlags, topstitches, buttons } = snapshot;
  return {
    app: PROJECT_FILE.app,
    version: PROJECT_FILE.version,
    name,
    savedAt: savedAt.toISOString(),
    design: { spec, ...picked },
    fabrics: { material, tuning, pieceFabrics: pieceFabrics ?? {}, pieceContacts, colours, looks },
    avatar: mannequin,
    layout: layout ?? null,
    ...(outfit && outfit.length > 0 ? { outfit } : {}),
    ...(pieceFlags && Object.keys(pieceFlags).length > 0 ? { pieceFlags } : {}),
    ...(topstitches?.stitches.length ? { topstitches } : {}),
    ...((buttons?.buttons.length || buttons?.holes.length) ? { buttons } : {}),
  };
}
