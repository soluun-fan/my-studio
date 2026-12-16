"use client";

import { useState } from "react";
import type { Dictionary } from "@/types/i18n";
import type { PatternProject } from "@/types/project";
import DesignEditor from "./DesignEditor";
import MeasurementsForm from "./MeasurementsForm";
import SizePicker from "./SizePicker";

export default function EditorSidebar({ project, onChange, text }: { project: PatternProject; onChange: (p: PatternProject) => void; text: Dictionary }) {
  const [tab, setTab] = useState<"design" | "measurements" | "guide">("design");
  const w = text.workbench;
  return <>
    <div role="tablist" className="sticky top-0 z-10 flex border-b border-line bg-surface">
      {(["design", "measurements", "guide"] as const).map((id) => <button role="tab" aria-selected={tab === id} key={id} onClick={() => setTab(id)} className="flex-1 border-b-2 border-transparent px-1 py-3 text-xs font-medium text-ink-2 aria-selected:border-accent aria-selected:text-accent-strong">{w[id]}</button>)}
    </div>
    <div role="tabpanel">
      {tab === "design" && <DesignEditor design={project.design} text={text} onChange={(design) => onChange({ ...project, design })} />}
      {tab === "measurements" && <>
        <SizePicker design={project.design} measurements={project.measurements} text={text.dress.measurements.sizes} onPick={(measurements) => onChange({ ...project, measurements })} />
        <MeasurementsForm values={project.measurements} text={w} onApply={(measurements) => onChange({ ...project, measurements })} />
      </>}
      {tab === "guide" && <div className="space-y-4 p-4 text-sm leading-relaxed text-ink-2">
        <p className="rounded-md border border-warn/30 bg-warn/5 p-3 text-ink">{w.draftNote}</p>
        <ol className="list-decimal space-y-4 pl-5">{w.notes.filter((_, i) => project.design.garment !== "skirt" || i !== 2).map((note) => <li key={note}>{note}</li>)}</ol>
        {project.design.sleeve !== "sleeveless" && project.design.garment === "dress" && <p>{w.sleeveNote}</p>}
        {project.design.garment === "skirt" && <p>{w.skirtNote}</p>}
        {project.design.skirt.includes("circle") && <p>{w.circleNote}</p>}
      </div>}
    </div>
  </>;
}
