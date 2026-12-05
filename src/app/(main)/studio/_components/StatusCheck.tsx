import { CircleCheck, OctagonAlert, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export type CheckLevel = "ok" | "warn" | "bad";

const LOOK = {
  ok: { colour: "text-ok", Icon: CircleCheck },
  warn: { colour: "text-warn", Icon: TriangleAlert },
  bad: { colour: "text-bad", Icon: OctagonAlert },
} as const;

/** One pattern check in the status bar: green tick when it passes, amber warning, or red error when the garment won't work. */
export default function StatusCheck({ level, children }: { level: CheckLevel; children: ReactNode }) {
  const { colour, Icon } = LOOK[level];
  return (
    <span className={`flex items-center gap-1.5 ${colour}`}>
      <Icon className="size-3.5" aria-hidden />
      {children}
    </span>
  );
}
