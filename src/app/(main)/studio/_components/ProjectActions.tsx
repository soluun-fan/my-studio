"use client";

import Link from "next/link";
import { Camera, FilePlus, FolderOpen, Save, SaveAll, Shirt } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

type ProjectActionsProps = {
  project: { startNew: () => void; open: () => void; save: () => void; saveAs: () => void };
  onOpenPhoto: () => void;
};

/**
 * What the File menu held, under the Print step's «Нарийвчилсан» (D-102): new, open, open a photo, save, save as, and the dress
 * studio. The pattern's PDF, SVG and DXF are the Print step's own buttons, so they are not here again. Ctrl+S, Ctrl+O still work.
 */
export default function ProjectActions({ project, onOpenPhoto }: ProjectActionsProps) {
  const t = useDictionary();
  const m = t.studio.menus, p = t.project;
  const actions = [
    { label: p.new, icon: FilePlus, run: project.startNew }, { label: p.open, icon: FolderOpen, run: project.open },
    { label: t.photo.studioImport.open, icon: Camera, run: onOpenPhoto },
    { label: p.save, icon: Save, run: project.save }, { label: p.saveAs, icon: SaveAll, run: project.saveAs },
  ];
  const item = "flex h-10 w-full items-center gap-2 rounded-md border border-line-strong px-3 text-left text-[13px] font-medium text-ink transition hover:bg-surface-2";
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-2">
        {actions.map(({ label, icon: Icon, run }) => (
          <li key={label}><button type="button" onClick={run} className={item}><Icon className="size-4 text-ink-2" aria-hidden />{label}</button></li>
        ))}
      </ul>
      <Link href="/dress" className="flex items-center gap-2 py-1 text-[13px] text-ink-2 hover:text-ink"><Shirt className="size-4" aria-hidden />{m.dressStudio}</Link>
    </div>
  );
}
