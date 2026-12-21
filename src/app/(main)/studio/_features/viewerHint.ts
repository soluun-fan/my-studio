import type { Dictionary } from "@/types/i18n";
import type { LivePhase } from "@/types/live";

type ViewerDoing = {
  live: { isOn: boolean; isManual: boolean; phase: LivePhase | null };
  isFree: boolean; isPosing: boolean; isPinning: boolean; isTaping: boolean; isArranging: boolean;
  /** The fabric's name while it is looked at close up. */ detail: string | null;
  /** The server is sewing the finer cloth, and the garment can go on being shaped meanwhile. */ isSewing: boolean;
  /** Something is being shaped: its bar says that the cloth is being sewn. */ isPicked: boolean;
};

/** What the 3D window says over the garment about what is going on, or what the hand does now; nothing at rest. */
export function viewerHint(t: Dictionary, { live, isFree, isPosing, isPinning, isTaping, isArranging, detail, isSewing, isPicked }: ViewerDoing): string | undefined {
  const viewer = t.studio.viewer;
  if (!live.isOn) {
    if (detail) return `${detail} · ${viewer.detailHint}`;
    return isTaping ? t.toolbar.tapeHint : isArranging ? t.arrangement.hint : isPosing ? t.toolbar.poseHint : undefined;
  }
  if (isPosing) return t.toolbar.poseHint;
  if (isSewing) return isPicked ? undefined : t.shaping.working;
  if (live.phase === null) return viewer.liveStarting;
  if (live.phase === "sewing") return viewer.liveSewing;
  return isPinning ? viewer.pinHint : live.isManual ? viewer.liveHint : isFree ? viewer.liveFree : viewer.liveRefining;
}
