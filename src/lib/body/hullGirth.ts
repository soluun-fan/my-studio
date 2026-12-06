/** Tape-measure girth of a loop of (x, z) points: the perimeter of its convex hull, as a tape spans hollows (monotone chain). */
export function hullGirth(loop: Float64Array): number {
  const points: [number, number][] = [];
  for (let k = 0; k < loop.length; k += 2) points.push([loop[k], loop[k + 1]]);
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: [number, number][]) => {
    const chain: [number, number][] = [];
    for (const point of list) {
      while (chain.length >= 2 && cross(chain[chain.length - 2], chain[chain.length - 1], point) <= 0) chain.pop();
      chain.push(point);
    }
    return chain.slice(0, -1);
  };
  const hull = [...half(points), ...half(points.slice().reverse())];
  let perimeter = 0;
  for (let k = 0; k < hull.length; k++) {
    const [ax, az] = hull[k], [bx, bz] = hull[(k + 1) % hull.length];
    perimeter += Math.hypot(bx - ax, bz - az);
  }
  return perimeter;
}
