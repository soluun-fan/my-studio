"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, FolderOpen, Layers3, Plus, Scissors, Search } from "lucide-react";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import { templates } from "@/lib/garment/templates";
import type { Dictionary, Locale } from "@/types/i18n";
import TemplateCard from "./TemplateCard";
import SavedProjects from "./SavedProjects";

export default function PatternLibrary({ text, locale, embedded = false }: { text: Dictionary["workbench"]; locale: Locale; embedded?: boolean }) {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const filtered = templates.filter((t) => (category === "all" || t.category === category) && text.templates[t.id as keyof typeof text.templates].toLocaleLowerCase().includes(search.toLocaleLowerCase()));
  return <div className={`uran light bg-app font-sans text-ink ${embedded ? "" : "min-h-dvh"}`}>
    {!embedded && <aside className="uran fixed inset-y-0 left-0 hidden w-56 flex-col border-r border-line bg-app px-4 py-7 text-ink lg:flex">
      <Link href="/" className="mb-12 flex items-center gap-3 px-3 text-2xl font-semibold tracking-tight"><Scissors className="size-6 text-accent" />uran<span className="ml-auto text-xs font-normal text-ink-3">STUDIO</span></Link>
      <p className="mb-3 px-3 text-xs font-medium text-ink-3">{text.projects}</p>
      <a href="#library" className="flex items-center gap-3 rounded-lg bg-surface-3 px-3 py-3 text-sm font-medium"><Layers3 className="size-4 text-accent" />{text.library}</a>
      <Link href="/dress?resume=1" className="mt-2 flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-ink-2 hover:bg-surface"><FolderOpen className="size-4 shrink-0" />{text.resume}</Link>
      <a href="#workflow" className="mt-2 flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-ink-2 hover:bg-surface"><BookOpen className="size-4 shrink-0" />{text.learn}</a>
      <div className="mt-auto rounded-lg border border-line p-3 text-xs leading-relaxed text-ink-2">{text.saveHint}</div>
    </aside>}
    <div className={embedded ? "" : "lg:ml-56"}>
      {!embedded && <header className="flex h-20 items-center justify-between border-b border-line bg-surface px-5 md:px-10">
        <span className="text-sm font-medium text-ink-2">uran <span className="mx-2 text-ink-3">/</span> {text.library}</span>
        <div className="flex items-center gap-4"><LanguageSwitch locale={locale} /><Link href="/dress?template=day" className="flex items-center gap-2 rounded-md bg-accent px-3 py-2.5 text-sm font-medium text-accent-ink"><Plus className="size-4" /><span className="hidden sm:inline">{text.newProject}</span></Link></div>
      </header>}
      <main className={`mx-auto max-w-[1500px] px-5 md:px-10 ${embedded ? "border-t border-line py-12 md:py-14" : "py-9 md:py-12"}`}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div><p className="mb-3 text-xs font-semibold tracking-widest text-accent">URAN PATTERN STUDIO</p><h1 className="max-w-3xl text-3xl font-semibold tracking-[-0.04em] md:text-[42px] md:leading-tight">{text.title}</h1><p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-2">{text.subtitle}</p></div>
          <Link href="/dress?resume=1" className="flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-2.5 text-sm text-ink-2"><FolderOpen className="size-4" />{text.resume}</Link>
        </div>
        <section id="workflow" className="mb-10 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
          {text.workflow.map((step, i) => <div key={step} className="flex items-center gap-4 bg-surface px-5 py-5"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">{i + 1}</span><p className="text-sm font-medium">{step}</p></div>)}
        </section>
        <SavedProjects text={text} />
        <section id="library">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4"><h2 className="text-xl font-semibold tracking-tight">{text.library} <span className="ml-2 rounded-md bg-surface-3 px-2 py-1 text-xs text-ink-2">{templates.length}</span></h2><label className="flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2.5"><Search className="size-4 text-ink-3" /><input aria-label={text.search} placeholder={text.search} value={search} onChange={(e) => setSearch(e.target.value)} className="w-52 bg-transparent text-sm outline-none" /></label></div>
          <div className="mb-4 flex flex-wrap gap-2">{(["all", "dress", "skirt", "block", "knit"] as const).map((key) => <button key={key} aria-pressed={category === key} onClick={() => setCategory(key)} className="rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink-2 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-surface">{text[key]}</button>)}</div>
          <p className="mb-6 max-w-3xl text-sm leading-relaxed text-ink-2">{text.libraryNote}</p>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{filtered.map((template, i) => <TemplateCard key={template.id} template={template} text={text} index={i} />)}</div>
          {!filtered.length && <p role="status" className="py-20 text-center text-ink-2">{text.noResults}</p>}
        </section>
        <footer className="mt-10 flex flex-wrap justify-between gap-3 border-t border-line pt-6 text-xs text-ink-3"><span>Uran · {text.draft}</span><span>{text.fitNote}</span></footer>
      </main>
    </div>
  </div>;
}
