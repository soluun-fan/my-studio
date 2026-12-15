import { useId } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StudioFabric } from "@/types/pieceFabric";
export default function PieceFabricSelect({ value, fabrics, onChange }: { value?: string; fabrics: StudioFabric[]; onChange: (id: string) => void }) {
  const t = useDictionary().tools, id = useId();
  return <div className="flex items-center justify-between gap-2 text-xs">
    <label htmlFor={id}>{t.assignFabric}</label>
    <select id={id} value={value ?? "main"} onChange={(e) => onChange(e.target.value)} className="min-w-0 rounded border border-line bg-surface-2 p-1 text-ink">
      <option value="main">{t.fabricNumber.replace("{n}", "1")}</option>
      {fabrics.map((f, i) => <option key={f.id} value={f.id}>{t.fabricNumber.replace("{n}", String(i + 2))}</option>)}
    </select>
  </div>;
}
