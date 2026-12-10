/**
 * Folds one point of a sheet over a straight fold line, rolling it round a cylinder of `radius` (mm) the way cloth
 * turns rather than hinging like card. `along` is the distance past the fold line measured in the flat sheet (> 0 =
 * the part that moves), `lift` the point's offset off the sheet. The sheet turns away from the viewer (towards −lift).
 * Writes [along', lift'] into `out`; with `angle` = π the moving part lies flat behind, along' = −along (hinge case).
 */
export function curlFold(along: number, lift: number, angle: number, radius: number, out: [number, number]) {
  if (along <= 0 || angle <= 0) {
    out[0] = along;
    out[1] = lift;
    return;
  }
  if (radius < 1e-3) {
    // Hinge: rotate (along, lift) by −angle in the (along, lift) plane.
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    out[0] = along * c + lift * s;
    out[1] = -along * s + lift * c;
    return;
  }
  // The cylinder's axis sits behind the sheet at lift = −radius; the arc holds `radius · angle` of cloth.
  const wrap = radius * angle;
  const alpha = Math.min(along / radius, angle);
  const rest = Math.max(0, along - wrap);
  const sinA = Math.sin(alpha);
  const cosA = Math.cos(alpha);
  // On the arc: centre + r·(sin α, cos α); beyond it, straight on along the tangent (cos θ, −sin θ).
  out[0] = radius * sinA + rest * cosA + lift * sinA;
  out[1] = -radius + radius * cosA - rest * sinA + lift * cosA;
}
