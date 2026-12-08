import type { MeshedPanel } from "@/types/drape";

const flip = (panel: MeshedPanel) => {
  for (let t = 0; t < panel.triangles.length; t += 3) {
    const second = panel.triangles[t + 1];
    panel.triangles[t + 1] = panel.triangles[t + 2];
    panel.triangles[t + 2] = second;
  }
};

/** Directed edges (particle → particle) of a panel's triangles, as "a,b" keys. */
const directedEdges = (panel: MeshedPanel) => {
  const edges = new Set<string>();
  for (let t = 0; t < panel.triangles.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      edges.add(`${panel.particleOf[panel.triangles[t + k]]},${panel.particleOf[panel.triangles[t + ((k + 1) % 3)]]}`);
    }
  }
  return edges;
};

/**
 * Gives every panel the same winding as its sewn neighbours (a shared seam edge must run opposite ways in the two
 * triangles), starting from the first panel, which `isOutward` checks. Consistent winding makes a flat seam read as
 * flat to the bending hinges (instead of folded 180°) and keeps normals pointing out of the garment.
 */
export function orientPanels(panels: MeshedPanel[], isOutward: (panel: MeshedPanel) => boolean) {
  if (!panels.length) return;
  if (!isOutward(panels[0])) flip(panels[0]);
  const done = new Set([0]);
  const queue = [0];
  while (queue.length) {
    const edges = directedEdges(panels[queue.shift() as number]);
    panels.forEach((panel, k) => {
      if (done.has(k)) return;
      let same = 0, opposite = 0;
      for (const edge of directedEdges(panel)) {
        const [a, b] = edge.split(",");
        if (edges.has(edge)) same++;
        else if (edges.has(`${b},${a}`)) opposite++;
      }
      if (!same && !opposite) return;
      if (same > opposite) flip(panel);
      done.add(k);
      queue.push(k);
    });
  }
}
