import { CircleCheck, TriangleAlert } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { SaveStatus as Status } from "../_features/useDesignAutosave";

type SaveStatusProps = { status: Status };

/** "Saved" label in the menu bar; a warning when the browser refuses to store the design. */
export default function SaveStatus({ status }: SaveStatusProps) {
  const t = useDictionary().studio.save;
  if (status === "idle") return null;
  const isSaved = status === "saved";

  return (
    <span
      role="status"
      title={isSaved ? t.savedHint : t.errorHint}
      className={`mr-1 flex items-center gap-1.5 text-[12px] ${isSaved ? "text-ink-3" : "text-warn"}`}
    >
      {isSaved ? <CircleCheck className="size-3.5" aria-hidden /> : <TriangleAlert className="size-3.5" aria-hidden />}
      <span className={isSaved ? "hidden 2xl:inline" : "hidden sm:inline"}>{isSaved ? t.saved : t.error}</span>
    </span>
  );
}
