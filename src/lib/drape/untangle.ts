import type { SelfContact } from "@/types/contact";
import type { DrapeState } from "@/types/drape";
import { cellHash } from "./cellHash";

/** Most (m) two crossing parts are moved apart each time; |G| at which half of it is reached. */
const STEP = 0.002;
const HALF = 0.3;

const isNear = ({ ringStart, ringList, ringNearest }: SelfContact, v: number, other: number) => {
  for (let k = ringStart[v]; k < ringStart[v] + ringNearest[v]; k++) if (ringList[k] === other) return true;
  return false;
};

const r = new Float64Array(3);
/** Into `r`: the way the crossing line runs from the edge (p at a, along e) into the triangle t beside it. */
function crossingLine(p: Float64Array, triangles: Uint32Array, t: number, ia: number, ib: number, nx: number, ny: number, nz: number): boolean {
  const far = (triangles[t] !== ia && triangles[t] !== ib ? triangles[t] : triangles[t + 1] !== ia && triangles[t + 1] !== ib ? triangles[t + 1] : triangles[t + 2]) * 3;
  const a = ia * 3, b = ib * 3;
  const ex = p[b] - p[a], ey = p[b + 1] - p[a + 1], ez = p[b + 2] - p[a + 2];
  const fx = p[far] - p[a], fy = p[far + 1] - p[a + 1], fz = p[far + 2] - p[a + 2];
  const mx = ey * fz - ez * fy, my = ez * fx - ex * fz, mz = ex * fy - ey * fx;
  r[0] = ny * mz - nz * my; r[1] = nz * mx - nx * mz; r[2] = nx * my - ny * mx;
  const length = Math.sqrt(r[0] * r[0] + r[1] * r[1] + r[2] * r[2]);
  if (length < 1e-14) return false;
  // Into the triangle: towards its far corner, measured off the edge.
  const along = (fx * ex + fy * ey + fz * ez) / (ex * ex + ey * ey + ez * ez);
  const inward = r[0] * (fx - ex * along) + r[1] * (fy - ey * along) + r[2] * (fz - ez * along);
  const scale = (inward < 0 ? -1 : 1) / length;
  r[0] *= scale; r[1] *= scale; r[2] *= scale;
  return true;
}

/**
 * Frees cloth that has passed through cloth (Volino & Magnenat-Thalmann 2006, "Resolving surface collisions through
 * intersection contour minimization"). Where an edge pierces a triangle, both are moved the way that shortens the line the two
 * sheets cross along, until it is gone; nothing needs to know which side was right. Points caught up in a crossing are marked
 * `tangled`, so that contact does not hold them on the wrong side. Expects the triangles to be hashed already. Returns whether the
 * garment passes through itself: crossings with cloth worn underneath are the layers' to mend (`collidePoints`), not edge contact's.
 */
export function untangle({ positions: p, previous: q, inverseMass: w, contact }: DrapeState) {
  const { triangles } = contact;
  const { edges, tangled, planes, cellSize, cellStart, entries } = contact;
  const mask = cellStart.length - 2;
  tangled.fill(0);
  contact.isTangled = false;
  let crossesItself = false;
  // Every triangle's plane, so that most edges are found clear of it at once.
  for (let t = 0; t < triangles.length; t += 3) {
    const a = triangles[t] * 3, b = triangles[t + 1] * 3, c = triangles[t + 2] * 3, at = (t / 3) * 4;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    planes[at] = nx; planes[at + 1] = ny; planes[at + 2] = nz;
    planes[at + 3] = nx * p[a] + ny * p[a + 1] + nz * p[a + 2];
  }
  for (let edge = 0; edge < edges.a.length; edge++) {
    const ia = edges.a[edge], ib = edges.b[edge], a = ia * 3, b = ib * 3;
    // An edge of cloth worn underneath: where this garment crosses it, this garment's own edges cross that cloth too.
    if (ia >= contact.own && ib >= contact.own) continue;
    const ex = p[b] - p[a], ey = p[b + 1] - p[a + 1], ez = p[b + 2] - p[a + 2];
    // Edges are shorter than a cell: the cells of three points along one cover it.
    let last0 = -1, last1 = -1;
    for (let sample = 0; sample < 3; sample++) {
      const s = sample / 2;
      const bucket = cellHash(Math.floor((p[a] + ex * s) / cellSize), Math.floor((p[a + 1] + ey * s) / cellSize), Math.floor((p[a + 2] + ez * s) / cellSize), mask);
      if (bucket === last0 || bucket === last1) continue;
      last1 = last0; last0 = bucket;
      for (let k = cellStart[bucket]; k < cellStart[bucket + 1]; k++) {
        const t = entries[k], at = (t / 3) * 4;
        const start = planes[at] * p[a] + planes[at + 1] * p[a + 1] + planes[at + 2] * p[a + 2] - planes[at + 3];
        const slope = planes[at] * ex + planes[at + 1] * ey + planes[at + 2] * ez;
        if (start * (start + slope) >= 0) continue;
        const i0 = triangles[t], i1 = triangles[t + 1], i2 = triangles[t + 2];
        const c0 = i0 * 3, c1 = i1 * 3, c2 = i2 * 3;
        const ux = p[c1] - p[c0], uy = p[c1 + 1] - p[c0 + 1], uz = p[c1 + 2] - p[c0 + 2];
        const vx = p[c2] - p[c0], vy = p[c2 + 1] - p[c0 + 1], vz = p[c2 + 2] - p[c0 + 2];
        let nx = planes[at], ny = planes[at + 1], nz = planes[at + 2];
        const sx = p[a] - p[c0], sy = p[a + 1] - p[c0 + 1], sz = p[a + 2] - p[c0 + 2];
        if (i0 === ia || i0 === ib || i1 === ia || i1 === ib || i2 === ia || i2 === ib) continue;
        const along = -start / slope, hx = sx + ex * along, hy = sy + ey * along, hz = sz + ez * along;
        const area = nx * nx + ny * ny + nz * nz;
        const w1 = ((hy * vz - hz * vy) * nx + (hz * vx - hx * vz) * ny + (hx * vy - hy * vx) * nz) / area;
        const w2 = ((uy * hz - uz * hy) * nx + (uz * hx - ux * hz) * ny + (ux * hy - uy * hx) * nz) / area;
        const w0 = 1 - w1 - w2;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        // A sharp crease: triangles next to each other meet, which harms nothing.
        if (isNear(contact, ia, i0) || isNear(contact, ia, i1) || isNear(contact, ia, i2) || isNear(contact, ib, i0) || isNear(contact, ib, i1) || isNear(contact, ib, i2)) continue;
        // Cloth worn underneath crossing itself is not this garment's to mend.
        if (Math.min(ia, ib, i0, i1, i2) >= contact.own) continue;
        contact.isTangled = true;
        crossesItself ||= Math.max(ia, ib, i0, i1, i2) < contact.own;
        tangled[ia] = tangled[ib] = tangled[i0] = tangled[i1] = tangled[i2] = 1;
        const size = Math.sqrt(area);
        nx /= size; ny /= size; nz /= size;
        let gx = 0, gy = 0, gz = 0;
        for (let side = 0; side < 2; side++) {
          const beside = edges.beside[edge * 2 + side];
          if (beside < 0 || !crossingLine(p, triangles, beside, ia, ib, nx, ny, nz)) continue;
          const turn = (2 * (ex * r[0] + ey * r[1] + ez * r[2]) * size) / slope;
          gx += r[0] - turn * nx; gy += r[1] - turn * ny; gz += r[2] - turn * nz;
        }
        const strength = Math.sqrt(gx * gx + gy * gy + gz * gz);
        const wa = (1 - along) * w[ia], wb = along * w[ib];
        const total = wa * (1 - along) + wb * along + w[i0] * w0 * w0 + w[i1] * w1 * w1 + w[i2] * w2 * w2;
        if (strength < 1e-9 || total === 0) continue;
        const move = STEP / (strength + HALF) / total;
        gx *= move; gy *= move; gz *= move;
        // The previous position moves along: getting free gives the cloth no speed.
        const shift = (i: number, share: number) => {
          p[i] += gx * share; p[i + 1] += gy * share; p[i + 2] += gz * share;
          q[i] += gx * share; q[i + 1] += gy * share; q[i + 2] += gz * share;
        };
        shift(a, wa); shift(b, wb); shift(c0, -w[i0] * w0); shift(c1, -w[i1] * w1); shift(c2, -w[i2] * w2);
      }
    }
  }
  return crossesItself;
}
