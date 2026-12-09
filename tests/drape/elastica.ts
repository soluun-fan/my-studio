/**
 * The exact shape of Peirce's cantilever: an inextensible strip clamped level, overhanging `overhang` (m), bending length `bending`
 * (m, c³ = rigidity ÷ weight per area). Solves θ'' = −(L − s)·cos θ / c³ with θ(0) = 0 and θ'(L) = 0 by shooting, and returns the angle
 * (degrees) below level of the line from the clamp to the tip, the angle ASTM D1388 reads (41.5° at an overhang of 2c).
 */
export function elastica(overhang: number, bending: number): number {
  const steps = 2000, h = overhang / steps, load = 1 / bending ** 3;
  const curl = (s: number, angle: number) => -load * (overhang - s) * Math.cos(angle);
  const shoot = (start: number) => {
    let angle = 0, turn = start, x = 0, y = 0;
    for (let i = 0; i < steps; i++) {
      const s = i * h;
      const a1 = turn, t1 = curl(s, angle);
      const a2 = turn + (h / 2) * t1, t2 = curl(s + h / 2, angle + (h / 2) * a1);
      const a3 = turn + (h / 2) * t2, t3 = curl(s + h / 2, angle + (h / 2) * a2);
      const a4 = turn + h * t3, t4 = curl(s + h, angle + h * a3);
      x += h * Math.cos(angle); y += h * Math.sin(angle);
      angle += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
      turn += (h / 6) * (t1 + 2 * t2 + 2 * t3 + t4);
    }
    return { turn, droop: (Math.atan2(y, x) * 180) / Math.PI };
  };
  let low = 0, high = 50 / bending;
  for (let i = 0; i < 80; i++) { const middle = (low + high) / 2; if (shoot(middle).turn > 0) high = middle; else low = middle; }
  return shoot((low + high) / 2).droop;
}
