import { Check, Grid3x3, Link2, Magnet, Move, MousePointer2, PanelTopClose, PenLine, Pentagon, RotateCcw, Ruler, Spline, Square, Waypoints, type LucideIcon } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StudioCommandId } from "@/types/studioCommands";
import { useCommandStates } from "../_features/useCommandStates";
import { useCommandStore } from "../_features/useCommandStore";

export type PatternTool = "select" | "transform" | "edit" | "polygon" | "rectangle" | "sewSegment" | "sewFree" | "internalLine";

type Pattern2DToolbarProps = {
  tool: PatternTool; onTool: (tool: PatternTool) => void; showDimensions: boolean; onToggleDimensions: () => void;
  /** The tool's panel over the sheet's top-left corner (hints, seam settings), shown or folded away so it covers nothing. */
  showToolPanel: boolean; onToggleToolPanel: () => void;
  /** Outline points moved by hand can all be put back where the draft has them. */
  hasMovedPoints: boolean; onResetPoints: () => void;
  /** «Болсон»: the tools fold away again. */
  onDone: () => void;
};

type Chip = { /** The name only as a tooltip: helpers, so the tools stay on one row or two. */ isIconOnly?: boolean; label: string; title: string; icon: LucideIcon; shortcut?: string; isOn?: boolean; disabled?: boolean; run: () => void };

const SETTINGS: { id: StudioCommandId; icon: LucideIcon }[] = [{ id: "settings.grid", icon: Grid3x3 }, { id: "settings.snap", icon: Magnet }];

/**
 * «Эсгүүр засах» (D-102): the 2D tools as CLO's, each with its name (select, move, edit points, draw, sew), dimensions, the
 * tool hints, the grid and snapping, then «Болсон». Shown only while editing; a tool's single-key shortcut opens it too.
 */
export default function Pattern2DToolbar({ tool, onTool, showDimensions, onToggleDimensions, showToolPanel, onToggleToolPanel, hasMovedPoints, onResetPoints, onDone }: Pattern2DToolbarProps) {
  const { toolbar: t, drawing, internalLines, menus, steps, toolbox: { labels } } = useDictionary();
  const states = useCommandStates(), store = useCommandStore();
  const pick = (id: PatternTool, title: string, icon: LucideIcon, shortcut?: string): Chip => ({ label: labels[id], title, icon, shortcut, isOn: tool === id, run: () => onTool(id) });
  const groups: Chip[][] = [
    [pick("select", t.select, MousePointer2), pick("transform", t.transform, Move, "A"), pick("edit", t.edit, Spline, "Z"),
      { isIconOnly: true, label: labels.reset, title: t.resetPoints, icon: RotateCcw, disabled: !hasMovedPoints, run: onResetPoints }],
    [pick("polygon", drawing.polygon, Pentagon, "H"), pick("rectangle", drawing.rectangle, Square, "S"), pick("internalLine", internalLines.tool, PenLine, "G")],
    [pick("sewSegment", t.sewSegment, Link2, "N"), pick("sewFree", t.sewFree, Waypoints, "M")],
    [{ isIconOnly: true, label: labels.dimensions, title: t.dimensions, icon: Ruler, isOn: showDimensions, run: onToggleDimensions },
      { isIconOnly: true, label: labels.toolPanel, title: t.toolPanel, icon: PanelTopClose, isOn: showToolPanel, run: onToggleToolPanel },
      ...SETTINGS.map(({ id, icon }) => ({ isIconOnly: true, label: id === "settings.grid" ? steps.more.grid : steps.more.snap, title: menus.commands[id], icon, isOn: Boolean(states[id]?.isChecked), disabled: !states[id]?.isEnabled, run: () => store.run(id) }))],
  ];
  return (
    <div role="toolbar" aria-label={t.tools2d} className="relative z-30 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-line bg-surface px-3 py-2 max-md:order-last max-md:max-h-32 max-md:overflow-y-auto max-md:border-t max-md:border-b-0">
      {groups.map((group, index) => (
        <span key={index} className="flex flex-wrap items-center gap-1">
          {group.map(({ label, title, icon: Icon, shortcut, isOn, disabled, isIconOnly, run }) => (
            <button key={label} type="button" onClick={run} disabled={disabled} aria-pressed={isOn} aria-keyshortcuts={shortcut} title={shortcut ? `${title} (${shortcut})` : title}
              className={`flex h-8 items-center gap-1.5 rounded border px-2.5 text-[12.5px] font-medium transition disabled:opacity-35 ${isOn ? "border-accent bg-accent-soft text-ink" : "border-line bg-surface-2 text-ink-2 hover:border-line-strong hover:text-ink"}`}>
              <Icon className="size-3.5" aria-hidden />{isIconOnly ? <span className="sr-only">{label}</span> : label}
            </button>
          ))}
        </span>
      ))}
      <button type="button" onClick={onDone} className="ml-auto flex h-8 items-center gap-1.5 rounded-md border border-line-strong px-3 text-[13px] font-semibold text-ink transition hover:bg-surface-2">
        <Check className="size-4" aria-hidden />{steps.done}
      </button>
    </div>
  );
}
