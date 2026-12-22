import { FABRIC_TILE_MM as TILE } from "@/lib/constants";
import { BROCADE_MOTIF as M } from "./brocadeMotif";
import { brocadePetalRadius } from "./brocadePetalRadius";

const wrap = (x: number, period: number) => ((x % period) + period) % period;
/** From a shape's centre to (u, v) the short way round the tile. */
const offset = (u: number, v: number, x: number, y: number) => ({ dx: wrap(u - x + TILE / 2, TILE) - TILE / 2, dy: wrap(v - y + TILE / 2, TILE) - TILE / 2 });
/** 1 inside (signed distance below 0), 0 outside, one yarn soft at the edge. */
const inside = (signed: number) => Math.min(1, Math.max(0, 0.5 - signed / 0.12));
/** 1 on a line `width` wide where `signed` is 0. */
const onLine = (signed: number, width: number) => inside(Math.abs(signed) - width / 2);

function peony(u: number, v: number): number {
  const { x, y, radius } = M.peony, { dx, dy } = offset(u, v, x, y);
  const away = Math.hypot(dx, dy), theta = Math.atan2(dy, dx);
  const flower = inside(away - radius * brocadePetalRadius(theta, "outer"));
  if (flower === 0) return 0;
  const lines = Math.max(onLine(away - radius * brocadePetalRadius(theta, "inner"), M.line), onLine(away - radius * 0.2, M.line),
    // A vein up the middle of each outer petal.
    away > radius * 0.62 && away < radius * 0.88 ? onLine(away * Math.sin(wrap(theta + Math.PI / 5, (2 * Math.PI) / 5) - Math.PI / 5), M.line * 0.7) : 0);
  return flower * (1 - lines);
}

function leaf(u: number, v: number, { x, y, length, width, angle }: (typeof M.leaves)[number]): number {
  const { dx, dy } = offset(u, v, x, y), along = dx * Math.cos(angle) + dy * Math.sin(angle), across = -dx * Math.sin(angle) + dy * Math.cos(angle);
  const half = length / 2, edge = (width / 2) * Math.max(0, 1 - (along / half) ** 2);
  return inside(Math.abs(across) - edge) * (1 - onLine(across, M.line * 0.7));
}

function cloud(u: number, v: number): number {
  const rounds = M.cloud.circles.map(({ x, y, r }) => { const { dx, dy } = offset(u, v, x, y); return Math.hypot(dx, dy) - r; });
  const [big] = M.cloud.circles, { dx, dy } = offset(u, v, big.x, big.y);
  return Math.max(onLine(Math.min(...rounds), M.cloud.stroke), onLine(Math.hypot(dx, dy) - M.cloud.curl, M.cloud.stroke));
}

/** How much of the brocade's woven figure shows at (u, v) mm: 1 on a flower, leaf or cloud line, 0 on the ground. */
export function brocadeShareAt(u: number, v: number): number {
  return Math.min(1, Math.max(peony(u, v), ...M.leaves.map((one) => leaf(u, v, one)), cloud(u, v)));
}
