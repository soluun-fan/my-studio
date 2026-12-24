import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { LivePhase } from "@/types/live";

type ViewerDoing = {
  live: { isOn: boolean; isManual: boolean; phase: LivePhase | null };
  /** The assembly step being sewn, for a garment sewn step by step: "2/7 · Мөр оёх". */ stage?: { step: number; count: number; title: string };
  /** Size and Try sewing: a change is worked out out of sight; with nothing yet on screen, only that it is being got ready. */ isQuiet?: boolean;
  isFree: boolean; isTaping: boolean; isArranging: boolean;
  /** The server is sewing the finer cloth, and the garment can go on being shaped meanwhile. */ isSewing: boolean;
  /** Something is being shaped: its bar says that the cloth is being sewn. */ isPicked: boolean;
  /** At rest, a tap on the garment takes hold of its hem, sleeves or a part. */ isTapToShape: boolean;
};

/** What the 3D window says over the garment about what is going on, or what the hand does now; nothing at rest. */
export function viewerHint(t: Dictionary, { live, stage, isQuiet, isFree, isTaping, isArranging, isSewing, isPicked, isTapToShape }: ViewerDoing): string | undefined {
  const viewer = t.studio.viewer;
  if (!live.isOn) return isTaping ? t.toolbar.tapeHint : isArranging ? t.arrangement.hint : isPicked || isTapToShape ? undefined : viewer.hint;
  if (isSewing) return isPicked ? undefined : t.shaping.working;
  if (live.phase === null) return isQuiet && !live.isManual ? viewer.livePreparing : viewer.liveStarting;
  if (live.phase === "sewing") return stage ? fillTemplate(viewer.liveStage, stage) : viewer.liveSewing;
  return live.isManual ? viewer.liveHint : isFree ? viewer.liveFree : viewer.liveRefining;
}
