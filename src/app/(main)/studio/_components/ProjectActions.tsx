"use client";

import Link from "next/link";
import { Camera, FileDown, FilePlus, FolderOpen, Printer, Save, SaveAll, Shirt } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

type ProjectActionsProps = {
  project: { startNew: () => void; open: () => void; save: () => void; saveAs: () => void };
  onOpenPhoto: () => void;
  exporter: { saveSvg: () => void; saveDxf: () => void; savePdf: () => void };
};

/**
 * What the File menu held, on the Library's Projects tab (owner, 2026-12-18): new, open, open a photo, save, save as, the
 * pattern's SVG, DXF and tiled PDF, and the dress studio. The keyboard shortcuts (Ctrl+S, Ctrl+O, …) still work.
 */
export default function ProjectActions({ project, onOpenPhoto, exporter }: ProjectActionsProps) {
  const t = useDictionary();
  const m = t.studio.menus, p = t.project;
  const groups = [
    [
      { label: p.new, icon: FilePlus, run: project.startNew }, { label: p.open, icon: FolderOpen, run: project.open },
      { label: t.photo.studioImport.open, icon: Camera, run: onOpenPhoto },
      { label: p.save, icon: Save, run: project.save }, { label: p.saveAs, icon: SaveAll, run: project.saveAs },
    ],
    [
      { label: m.exportSvg, icon: FileDown, run: exporter.saveSvg }, { label: m.exportDxf, icon: FileDown, run: exporter.saveDxf },
      { label: m.printPdf, icon: Printer, run: exporter.savePdf },
    ],
  ];
  const item = "flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[12px] text-ink hover:bg-surface-2";
  return (
    <div className="flex flex-col gap-2">
      {groups.map((group, k) => (
        <ul key={k} className="flex flex-col rounded-md border border-line p-1">
          {group.map(({ label, icon: Icon, run }) => (
            <li key={label}>
              <button type="button" onClick={run} className={item}><Icon className="size-3.5 text-ink-2" aria-hidden />{label}</button>
            </li>
          ))}
        </ul>
      ))}
      <Link href="/dress" className={`${item} text-ink-2`}><Shirt className="size-3.5" aria-hidden />{m.dressStudio}</Link>
    </div>
  );
}
