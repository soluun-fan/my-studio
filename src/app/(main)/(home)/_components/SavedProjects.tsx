"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { FolderOpen } from "lucide-react";
import { projectSchema } from "@/lib/projects/projectSchema";
import type { Dictionary } from "@/types/i18n";

const subscribe = (callback: () => void) => { window.addEventListener("storage", callback); return () => window.removeEventListener("storage", callback); };
const snapshot = () => { try { return localStorage.getItem("uran.projects.v1") ?? "[]"; } catch { return "[]"; } };

export default function SavedProjects({ text }: { text: Dictionary["workbench"] }) {
  const saved = useSyncExternalStore(subscribe, snapshot, () => "[]");
  let raw: unknown;
  try { raw = JSON.parse(saved); } catch { return null; }
  const projects = Array.isArray(raw) ? raw.flatMap((item) => { const p = projectSchema.safeParse(item); return p.success ? [p.data] : []; }) : [];
  if (!projects.length) return null;
  return <section className="mb-10">
    <h2 className="mb-4 text-xl font-semibold">{text.projects}</h2>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {projects.map((p) => <Link key={p.name} href={`/dress?saved=${encodeURIComponent(p.name)}`} className="flex items-center gap-4 rounded-lg border border-line bg-surface p-4 hover:border-accent"><FolderOpen className="size-6 shrink-0 text-accent" /><span className="min-w-0"><span className="block truncate text-sm font-semibold">{p.name}</span><span className="text-xs text-ink-3">{text[p.design.garment]} · {text.saved}</span></span></Link>)}
    </div>
  </section>;
}
