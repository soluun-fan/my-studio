import type { StudioSnapshot } from "./editPartOf";
import type { ProjectFile } from "./projectFileSchema";

/** The studio state a project file holds, ready to put back in every part of the studio at once. */
export function snapshotOfProject({ design: { spec, ...picked }, fabrics, avatar, layout, outfit, pieceFlags, topstitches, buttons }: ProjectFile): StudioSnapshot {
  return {
    spec, picked, material: fabrics.material, tuning: fabrics.tuning,
    pieceFabrics: Object.keys(fabrics.pieceFabrics).length > 0 ? fabrics.pieceFabrics : undefined,
    pieceContacts: fabrics.pieceContacts && Object.keys(fabrics.pieceContacts).length > 0 ? fabrics.pieceContacts : undefined,
    colours: fabrics.colours, looks: fabrics.looks, mannequin: avatar, ...(layout ? { layout } : {}), ...(outfit && outfit.length > 0 ? { outfit } : {}), ...(pieceFlags && Object.keys(pieceFlags).length > 0 ? { pieceFlags } : {}), ...(topstitches?.stitches.length ? { topstitches } : {}), ...((buttons?.buttons.length || buttons?.holes.length) ? { buttons } : {}),
  };
}
