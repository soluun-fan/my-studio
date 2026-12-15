import type { StudioSnapshot } from "./editPartOf";
import type { ProjectFile } from "./projectFileSchema";

/** The studio state a project file holds, ready to put back in every part of the studio at once. */
export function snapshotOfProject({ design: { spec, ...picked }, fabrics, avatar, layout }: ProjectFile): StudioSnapshot {
  return {
    spec, picked, material: fabrics.material, tuning: fabrics.tuning,
    pieceFabrics: Object.keys(fabrics.pieceFabrics).length > 0 ? fabrics.pieceFabrics : undefined,
    colours: fabrics.colours, looks: fabrics.looks, mannequin: avatar, ...(layout ? { layout } : {}),
  };
}
