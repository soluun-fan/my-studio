/**
 * Jagged "torn paper" outline across a width×depth box, filled from y = 0 down to the tear.
 * Deterministic (sines, no random) so the server and the browser draw the same path.
 */
export function tornEdgePath(width = 1200, depth = 16): string {
  const points: string[] = [];
  let x = 0;
  for (let index = 0; x < width; index += 1) {
    const y = depth * (0.45 + 0.28 * Math.sin(index * 1.9) + 0.2 * Math.sin(index * 0.7 + 1));
    points.push(`${x.toFixed(1)} ${Math.max(1, y).toFixed(1)}`);
    x += 9 + 9 * Math.abs(Math.sin(index * 2.3));
  }
  points.push(`${width} ${(depth * 0.5).toFixed(1)}`);
  return `M0 0 L${points.join(" L")} L${width} 0 Z`;
}
