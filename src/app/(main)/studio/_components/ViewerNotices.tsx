import { LoaderCircle, X } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useAutoHide } from "../_features/useAutoHide";
import ElapsedTime from "./ElapsedTime";

type ViewerNoticesProps = { /** Only while the hand does something special (live, pins, posing, tape); none at rest. */ hint?: string; /** The hint tells of work going on: it turns, and stays until done. */ isWorking?: boolean; children: React.ReactNode };

/**
 * What the 3D window says over the garment: the hint for what the hand does now, then the passing notices (children). From md up
 * they sit along the top. On phones they sit at the bottom, clear of the head, and the hint hides after 4 s or when closed.
 */
export default function ViewerNotices({ hint, isWorking = false, children }: ViewerNoticesProps) {
  const t = useDictionary().menus;
  const { isShown, hide } = useAutoHide(hint ?? "");
  return (
    <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex flex-col items-center gap-2 max-md:top-auto max-md:right-14 max-md:bottom-2 max-md:left-2">
      {hint && <p className={`rounded-md border border-line bg-surface/85 px-3 py-1.5 text-center text-[13px] text-ink-2 backdrop-blur max-md:flex max-md:items-center max-md:gap-1 max-md:pr-1 max-md:text-left ${isShown || isWorking ? "" : "max-md:hidden"}`}>
        {isWorking && <LoaderCircle className="mr-1.5 inline size-3.5 shrink-0 animate-spin text-accent-strong" aria-hidden />}{hint}{isWorking && <ElapsedTime key={hint} />}
        {!isWorking && <button type="button" onClick={hide} aria-label={t.close} title={t.close} className="pointer-events-auto flex size-6 shrink-0 items-center justify-center rounded text-ink-3 hover:text-ink md:hidden">
          <X className="size-3.5" aria-hidden />
        </button>}
      </p>}
      {children}
    </div>
  );
}
