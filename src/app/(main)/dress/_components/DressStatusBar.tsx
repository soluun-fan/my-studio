import { CircleCheck, CircleX, Layers, Link2, TriangleAlert } from "lucide-react";
import StatusBar from "@/components/workspace/StatusBar";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { WorkspaceStatus } from "@/types/dressWorkspace";
import type { Dictionary } from "@/types/i18n";

type DressStatusBarProps = { status: WorkspaceStatus | null; pieceCount: number; zoom: number; text: Dictionary["dress"]["workspace"]["status"] };

/** Live counts from the engine's SPEC §8 checks, plus zoom, units and the measurement profile. */
export default function DressStatusBar({ status, pieceCount, zoom, text }: DressStatusBarProps) {
  const isClean = status ? status.checksPassed === status.checksTotal : true;
  return (
    <StatusBar>
      {status && (
        <>
          <span className={`flex items-center gap-1.5 ${isClean ? "text-ok" : "text-bad"}`}>
            {isClean ? <CircleCheck className="size-3.5" aria-hidden /> : <CircleX className="size-3.5" aria-hidden />}
            {fillTemplate(text.checks, { passed: status.checksPassed, total: status.checksTotal })}
          </span>
          <span className={`flex items-center gap-1.5 ${status.warnings > 0 ? "text-warn" : ""}`}>
            <TriangleAlert className="size-3.5" aria-hidden />
            {fillTemplate(text.warnings, { count: status.warnings })}
          </span>
          {status.seamsTotal > 0 && (
            <span className="flex items-center gap-1.5">
              <Link2 className="size-3.5" aria-hidden />
              {fillTemplate(text.seams, { matched: status.seamsMatched, total: status.seamsTotal })}
            </span>
          )}
        </>
      )}
      <span className="flex items-center gap-1.5">
        <Layers className="size-3.5" aria-hidden />
        {fillTemplate(text.pieces, { count: pieceCount })}
      </span>
      <span className="flex-1" />
      <span>{text.profile}</span>
      <span>
        {text.zoom} {Math.round(zoom * 100)} %
      </span>
      <span>{text.units}</span>
    </StatusBar>
  );
}
