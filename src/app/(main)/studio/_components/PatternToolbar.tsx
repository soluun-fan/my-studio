import { MousePointer2, Spline, Plus, Minus, Unplug } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import ToolDivider from "@/components/workspace/ToolDivider";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PatternTool } from "../_features/usePatternTools";
const items = [{ id: "select", icon: MousePointer2, key: "V / Esc" }, { id: "edit", icon: Spline, key: "E" }, { id: "add", icon: Plus, key: "A" }, { id: "internal", icon: Minus, key: "I" }, { id: "sew", icon: Unplug, key: "S" }] as const;
export default function PatternToolbar({ tool, onTool }: { tool: PatternTool; onTool: (tool: PatternTool) => void }) {
  const t = useDictionary().tools;
  return <div role="toolbar" aria-label={t.pattern} className="relative z-20 flex min-h-11 items-center gap-1 border-b border-line bg-surface px-2 py-1">
    {items.map(({ id, icon: Icon, key }) => <ToolButton key={id} label={t[id]} shortcut={key} disabled={id === "edit" || id === "add"} isActive={tool === id} onClick={() => onTool(id)}><Icon className="size-4" /></ToolButton>)}
    <ToolDivider />
  </div>;
}
