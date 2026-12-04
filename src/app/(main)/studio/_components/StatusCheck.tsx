import { CircleCheck, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

/** One pattern check in the status bar: green with a tick when it passes, amber with a warning when it does not. */
export default function StatusCheck({ isOk, children }: { isOk: boolean; children: ReactNode }) {
  return (
    <span className={`flex items-center gap-1.5 ${isOk ? "text-ok" : "text-warn"}`}>
      {isOk ? <CircleCheck className="size-3.5" aria-hidden /> : <TriangleAlert className="size-3.5" aria-hidden />}
      {children}
    </span>
  );
}
