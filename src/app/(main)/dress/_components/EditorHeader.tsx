"use client";

import Link from "next/link";
import { Download, FolderOpen, Redo2, Save, Undo2 } from "lucide-react";
import BrandLogo from "@/components/layout/BrandLogo";
import AccountButton from "@/components/auth/AccountButton";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import type { Dictionary, Locale } from "@/types/i18n";
import type { PatternProject } from "@/types/project";

type Props = {
  project: PatternProject; onChange: (p: PatternProject) => void; text: Dictionary["workbench"]; locale: Locale;
  undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean; isSaved: boolean;
  save: () => void; open: (file: File) => void; download: () => void; resume: () => void;
  exportSvg: () => void; print: () => void; canExport: boolean; signIn: string;
};

export default function EditorHeader(p: Props) {
  const t = p.text;
  return <header className="shrink-0 border-b border-line bg-surface">
    <div className="flex h-16 items-center gap-3 px-3 md:px-5">
      <Link href="/" aria-label={t.library} className="mr-1 flex items-center gap-2 border-r border-line pr-4 text-lg font-semibold"><BrandLogo className="size-8" /><span className="hidden text-[15px] tracking-tight sm:inline">Uran</span></Link>
      <div className="min-w-0 flex-1">
        <input aria-label={t.name} value={p.project.name} maxLength={100} onChange={(e) => p.onChange({ ...p.project, name: e.target.value })} onBlur={() => { if (!p.project.name.trim()) p.onChange({ ...p.project, name: t.untitled }); }} className="w-full max-w-72 truncate rounded bg-transparent text-sm font-semibold outline-none focus:bg-surface-2" />
        <p className="mt-0.5 text-xs text-ink-3">{p.isSaved ? t.saved : t.unsaved}</p>
      </div>
      <button onClick={p.save} title={t.saveHint} className="flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm hover:bg-surface-2"><Save className="size-4" /><span className="hidden md:inline">{t.save}</span></button>
      <details className="relative">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-ink"><Download className="size-4" />{t.export}</summary>
        <div className="absolute top-12 right-0 z-50 w-64 rounded-lg border border-line bg-surface p-2 shadow-xl">
          <button disabled={!p.canExport} onClick={p.exportSvg} className="w-full rounded p-2 text-left text-sm hover:bg-surface-2 disabled:opacity-40">{t.svg}</button>
          <button disabled={!p.canExport} onClick={p.print} className="w-full rounded p-2 text-left text-sm hover:bg-surface-2 disabled:opacity-40">{t.print}</button>
          {!p.canExport && <p className="p-2 text-xs text-warn">{t.exportBlocked}</p>}
          <button onClick={p.download} className="w-full rounded border-t border-line p-2 text-left text-sm hover:bg-surface-2">{t.downloadProject}</button>
        </div>
      </details>
      <div className="hidden sm:block"><LanguageSwitch locale={p.locale} /></div>
      <AccountButton label={p.signIn} className="flex h-7 items-center rounded-md border border-ink-2/60 px-2.5 text-[12px] font-semibold text-ink transition hover:border-ink hover:bg-surface-2" />
    </div>
    <div className="flex min-h-11 items-center gap-2 overflow-x-auto border-t border-line px-3 text-sm md:px-5">
      <button aria-label={t.undo} title={`${t.undo} · ⌘Z`} onClick={p.undo} disabled={!p.canUndo} className="rounded p-2 hover:bg-surface-2 disabled:opacity-30"><Undo2 className="size-4" /></button>
      <button aria-label={t.redo} title={`${t.redo} · ⇧⌘Z`} onClick={p.redo} disabled={!p.canRedo} className="rounded p-2 hover:bg-surface-2 disabled:opacity-30"><Redo2 className="size-4" /></button>
      <div className="mx-2 h-5 border-l border-line" />
      {(["pattern", "block"] as const).map((view) => <button key={view} aria-pressed={p.project.view === view} onClick={() => p.onChange({ ...p.project, view })} className="whitespace-nowrap rounded px-3 py-1.5 text-ink-2 hover:bg-surface-2 aria-pressed:bg-accent-soft aria-pressed:text-accent-strong">{view === "pattern" ? t.pattern : t.construction}</button>)}
      <span className="flex-1" />
      <label title={t.open} className="flex shrink-0 cursor-pointer items-center gap-2 rounded p-2 text-ink-2 hover:bg-surface-2 focus-within:ring-2 focus-within:ring-accent"><FolderOpen className="size-4" /><span className="hidden md:inline">{t.open}</span><input type="file" accept=".json" className="sr-only" onChange={(e) => { if (e.target.files?.[0]) p.open(e.target.files[0]); e.target.value = ""; }} /></label>
      <button onClick={() => p.resume()} className="shrink-0 rounded p-2 text-xs text-ink-2 hover:bg-surface-2">{t.resume}</button>
    </div>
  </header>;
}
