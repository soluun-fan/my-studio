import type { SurfacePatch } from "@/types/flatten";

type Vec3 = [number, number, number];

/**
 * A triangle mesh that can be split where a pen line crosses it (plan B14): a point inserted inside a triangle (one becomes
 * three) or on an edge (each triangle sharing it becomes two). Triangles keep their winding; each remembers the triangle of
 * the original surface it came from (`origin`), so points given on the original surface can still be found.
 */
export class CuttableMesh {
  readonly positions: number[];
  readonly triangles: number[];
  readonly origin: number[];
  private readonly around: Set<number>[];

  constructor({ positions, triangles }: SurfacePatch) {
    this.positions = Array.from(positions);
    this.triangles = Array.from(triangles);
    this.origin = Array.from({ length: triangles.length / 3 }, (_, t) => t);
    this.around = Array.from({ length: positions.length / 3 }, () => new Set<number>());
    for (let t = 0; t < triangles.length / 3; t++) for (let j = 0; j < 3; j++) this.around[triangles[t * 3 + j]].add(t);
  }

  get pointCount(): number {
    return this.positions.length / 3;
  }

  point(index: number): Vec3 {
    return [this.positions[index * 3], this.positions[index * 3 + 1], this.positions[index * 3 + 2]];
  }

  corners(triangle: number): Vec3 {
    return [this.triangles[triangle * 3], this.triangles[triangle * 3 + 1], this.triangles[triangle * 3 + 2]];
  }

  /** Triangles that have this point as a corner. */
  trianglesAround(index: number): number[] {
    return [...this.around[index]];
  }

  /** Triangles that have both points as corners (two inside the surface, one on its rim). */
  trianglesWithEdge(a: number, b: number): number[] {
    return this.trianglesAround(a).filter((t) => this.around[b].has(t));
  }

  /** The surface's direction out at a point: its triangles' normals weighted by area, unit length. */
  normalAt(index: number): Vec3 {
    const sum: Vec3 = [0, 0, 0];
    for (const t of this.around[index]) {
      const [a, b, c] = this.corners(t).map((p) => this.point(p));
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      sum[0] += u[1] * v[2] - u[2] * v[1];
      sum[1] += u[2] * v[0] - u[0] * v[2];
      sum[2] += u[0] * v[1] - u[1] * v[0];
    }
    const length = Math.hypot(...sum) || 1;
    return [sum[0] / length, sum[1] / length, sum[2] / length];
  }

  /** Splits a triangle at a point inside it into three; returns the new point. */
  splitTriangle(triangle: number, at: Vec3): number {
    const [a, b, c] = this.corners(triangle);
    const added = this.addPoint(at);
    this.setTriangle(triangle, [a, b, added]);
    this.addTriangle([b, c, added], this.origin[triangle]);
    this.addTriangle([c, a, added], this.origin[triangle]);
    return added;
  }

  /** Splits the edge between two points at a point on it, and each triangle sharing it in two; returns the new point. */
  splitEdge(a: number, b: number, at: Vec3): number {
    const sharing = this.trianglesWithEdge(a, b);
    const added = this.addPoint(at);
    for (const t of sharing) {
      const corners = this.corners(t);
      // Turn the corners so the edge comes first in the triangle's own order: (first, second, opposite).
      const shift = corners.findIndex((p, j) => (p === a || p === b) && (corners[(j + 1) % 3] === a || corners[(j + 1) % 3] === b));
      const [first, second, opposite] = [corners[shift], corners[(shift + 1) % 3], corners[(shift + 2) % 3]];
      this.setTriangle(t, [first, added, opposite]);
      this.addTriangle([added, second, opposite], this.origin[t]);
    }
    return added;
  }

  private addPoint(at: Vec3): number {
    this.positions.push(...at);
    this.around.push(new Set());
    return this.pointCount - 1;
  }

  private setTriangle(triangle: number, corners: Vec3): void {
    for (const p of this.corners(triangle)) this.around[p].delete(triangle);
    corners.forEach((p, j) => {
      this.triangles[triangle * 3 + j] = p;
      this.around[p].add(triangle);
    });
  }

  private addTriangle(corners: Vec3, origin: number): void {
    const triangle = this.triangles.length / 3;
    this.triangles.push(...corners);
    this.origin.push(origin);
    for (const p of corners) this.around[p].add(triangle);
  }
}
