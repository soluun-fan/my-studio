import { LIVE_SEWING_SPEED } from "@/lib/constants";
import type { SewingStage } from "@/types/garment";

type Edge = [string, string];

const [B, O, I] = ["back", "vestOuterFront", "vestInnerFront"];
const all = [B, O, I];
const on = (key: string, ...names: string[]): Edge[] => names.map((name) => [key, name]);
/** Seconds as seen in «Амьдаар оёх» (owner, 2026-12-23), as simulated seconds: the live cloth shows sewing slowed down. */
const seen = (seconds: number) => seconds * LIVE_SEWING_SPEED;

/**
 * The хантааз's seven steps as the Sewing tab gives them (`vestStepsText`, D-98), one after the other, each started once the one
 * before has closed. Seams are `vestDesign`'s: 0–1 the shoulders, 2–6 the side seams, 7 the knot button, 8–9 the side buttons.
 * The facings and the hem are not draped: their steps run the stitching line only, and leave the cloth where it hangs. The knot
 * button is drawn shut with the shoulders and the side buttons with the side seams (2026-12-23): sewn after the side seams they
 * pulled the outer front through the inner one (87–132 crossings); the last step shows them done and puts on the trims.
 */
export function vestSewingStages(): SewingStage[] {
  return [
    { pieces: [], seconds: seen(2), seams: [] },
    { pieces: all, seconds: seen(3), seams: [0, 1, 7], lines: [...on(O, "shoulderLeft"), ...on(I, "shoulderRight")] },
    { pieces: all, seconds: seen(2), seams: [], lines: [...on(O, "neckLeft", "engerTop", "engerButton", "engerCurve"), ...on(I, "neckRight", "centre"), ...on(B, "neckLeft", "neckRight")] },
    { pieces: all, seconds: seen(2), seams: [], lines: [...on(O, "armholeLeft"), ...on(I, "armholeRight"), ...on(B, "armholeTopLeft", "armholeLowLeft", "armholeTopRight", "armholeLowRight")] },
    { pieces: all, seconds: seen(3), seams: [2, 3, 4, 5, 6, 8, 9], lines: [...on(O, "sideHighLeft", "sideLowLeft"), ...on(I, "sideHighRight", "sideLowRight")] },
    { pieces: all, seconds: seen(2), seams: [], lines: [...on(O, "hem"), ...on(I, "hem"), ...on(B, "hem")] },
    { pieces: all, seconds: seen(3), seams: [], lines: [...on(O, "engerButton", "mark:sideButton0", "mark:sideButton1")] },
  ];
}
