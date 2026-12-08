// Reads MakeHuman's base mesh (hm08, CC0): the "body" group's quads and every "joint-*" marker (8 points each, which
// move with the body's shape and place the skeleton). Body points come first in the renumbering, joint points after.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export function readBaseMesh(data) {
  const lines = readFileSync(join(data, "3dobjs/base.obj"), "utf8").split("\n");
  const all = lines.filter((line) => line.startsWith("v ")).map((line) => line.split(/\s+/).slice(1, 4).map(Number));
  const keep = new Map();
  const quads = [];
  const jointPoints = new Map();
  let group = "";
  for (const line of lines) {
    if (line.startsWith("g ")) group = line.slice(2).trim();
    if (!line.startsWith("f ")) continue;
    const corners = line.trim().split(/\s+/).slice(1).map((corner) => Number(corner.split("/")[0]) - 1);
    if (group === "body") {
      for (const corner of corners) if (!keep.has(corner)) keep.set(corner, keep.size);
      quads.push(corners.map((corner) => keep.get(corner)));
    } else if (group.startsWith("joint-")) {
      const points = jointPoints.get(group) ?? new Set();
      corners.forEach((corner) => points.add(corner));
      jointPoints.set(group, points);
    }
  }
  const bodyCount = keep.size;
  const joints = {};
  for (const [name, points] of jointPoints) {
    joints[name] = keep.size;
    for (const point of points) keep.set(point, keep.size);
  }
  const triangles = new Uint16Array(quads.flatMap(([a, b, c, d]) => [a, b, c, a, c, d]));
  return { all, keep, bodyCount, joints, triangles };
}
