import type { Surface } from "@/types/mannequin";

/** Feels a mannequin's surface: how far forward it reaches at (x, y), and how high it reaches at x (its outline from the front). */
export function surfaceProbe({ positions: p, triangles }: Surface) {
  const frontAt = (x: number, y: number) => {
    let front = -Infinity;
    for (let t = 0; t < triangles.length; t += 3) {
      const [a, b, c] = [triangles[t] * 3, triangles[t + 1] * 3, triangles[t + 2] * 3];
      const area = (p[b] - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (p[b + 1] - p[a + 1]);
      if (Math.abs(area) < 1e-14) continue;
      const v = ((x - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (y - p[a + 1])) / area;
      const w = ((p[b] - p[a]) * (y - p[a + 1]) - (x - p[a]) * (p[b + 1] - p[a + 1])) / area;
      if (v < 0 || w < 0 || v + w > 1) continue;
      front = Math.max(front, p[a + 2] + v * (p[b + 2] - p[a + 2]) + w * (p[c + 2] - p[a + 2]));
    }
    return front;
  };
  const topAt = (x: number) => {
    let top = -Infinity;
    for (let t = 0; t < triangles.length; t++) {
      const a = triangles[t] * 3, b = triangles[t % 3 === 2 ? t - 2 : t + 1] * 3;
      if (p[a] < x === p[b] < x) continue;
      top = Math.max(top, p[a + 1] + ((p[b + 1] - p[a + 1]) * (x - p[a])) / (p[b] - p[a]));
    }
    return top;
  };
  return { frontAt, topAt };
}
