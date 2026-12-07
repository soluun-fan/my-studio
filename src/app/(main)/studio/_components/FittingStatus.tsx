import { LoaderCircle } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

type FittingStatusProps = { isFitting: boolean; hasFailed: boolean; onRetry: () => void };

const chip = "flex items-center gap-2 rounded-full border border-line bg-surface/90 px-3 py-1 text-[13px] backdrop-blur";

/** Says that the garment on screen is about to change (the server is draping the new one), or that it could not be draped. */
export default function FittingStatus({ isFitting, hasFailed, onRetry }: FittingStatusProps) {
  const t = useDictionary().studio.viewer;
  return (
    <div role="status">
      {isFitting && (
        <p className={`${chip} text-ink-2`}>
          <LoaderCircle className="size-3.5 animate-spin" aria-hidden />
          {t.fitting}
        </p>
      )}
      {hasFailed && (
        <p className={`${chip} text-bad`}>
          {t.fittingFailed}
          <button type="button" onClick={onRetry} className="pointer-events-auto font-semibold text-ink underline">{t.retry}</button>
        </p>
      )}
    </div>
  );
}
