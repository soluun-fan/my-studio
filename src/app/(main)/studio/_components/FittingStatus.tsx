import { LoaderCircle } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useCommandStore } from "../_features/useCommandStore";
import { useStudioSettings } from "../_features/useStudioSettings";

type FittingStatusProps = { isFitting: boolean; hasFailed: boolean; /** It failed by taking too long: suggest a coarser quality. */ isTooLong: boolean; /** A deel in a cloth it is not draped in yet (P1). */ isDeelClothOut?: boolean; onRetry: () => void };

const chip = "flex items-center gap-2 rounded-full border border-line bg-surface/90 px-3 py-1 text-[13px] backdrop-blur";

/** Says that the garment on screen is about to change (the server is draping the new one), or that it could not be draped. */
export default function FittingStatus({ isFitting, hasFailed, isTooLong, isDeelClothOut, onRetry }: FittingStatusProps) {
  const t = useDictionary().studio.viewer;
  const commands = useCommandStore(), { quality } = useStudioSettings();
  const canGoFaster = isTooLong && quality !== "fast";
  return (
    <div role="status">
      {isDeelClothOut && <p className={`${chip} text-ink-2`}>{t.deelCloths}</p>}
      {isFitting && (
        <p className={`${chip} text-ink-2`}>
          <LoaderCircle className="size-3.5 animate-spin" aria-hidden />
          {t.fitting}
        </p>
      )}
      {hasFailed && (
        <p className={`${chip} text-bad`}>
          {isTooLong ? t.fittingTooLong : t.fittingFailed}
          {canGoFaster && <button type="button" onClick={() => commands.run("quality.fast")} className="pointer-events-auto font-semibold text-ink underline">{t.useFast}</button>}
          <button type="button" onClick={onRetry} className="pointer-events-auto font-semibold text-ink underline">{t.retry}</button>
        </p>
      )}
    </div>
  );
}
