import { CircleCheck, OctagonAlert, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export type CheckLevel = "ok" | "warn" | "bad";

const LOOK = {
  ok: { colour: "text-ok", Icon: CircleCheck },
  warn: { colour: "text-warn", Icon: TriangleAlert },
  bad: { colour: "text-bad", Icon: OctagonAlert },
} as const;

/** One pattern check (Print ▸ Нарийвчилсан): green tick when it passes, amber warning, or red error when the garment won't work. */
export default function StatusCheck({ level, children }: { level: CheckLevel; children: ReactNode }) {
  const { colour, Icon } = LOOK[level];
  return (
    <span className={`flex items-start gap-1.5 ${colour}`}>
      <Icon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      {children}
    </span>
  );
}
