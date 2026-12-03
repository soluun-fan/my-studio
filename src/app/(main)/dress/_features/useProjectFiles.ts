"use client";

import { useEffect, useState } from "react";
import { downloadFile } from "@/lib/projects/downloadFile";
import { projectSchema } from "@/lib/projects/projectSchema";
import type { Dictionary } from "@/types/i18n";
import type { PatternProject } from "@/types/project";

export function useProjectFiles(project: PatternProject, onLoad: (p: PatternProject) => void, text: Dictionary["workbench"]) {
  const [saved, setSaved] = useState("");
  const [message, setMessage] = useState("");
  const serialized = JSON.stringify(project);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (saved !== serialized) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saved, serialized]);
  const save = () => {
    try {
      localStorage.setItem("uran.project.v1", serialized);
      let existing: unknown = [];
      try { existing = JSON.parse(localStorage.getItem("uran.projects.v1") ?? "[]"); } catch { /* Recover a damaged index. */ }
      const projects = Array.isArray(existing) ? existing.flatMap((item) => { const p = projectSchema.safeParse(item); return p.success ? [p.data] : []; }) : [];
      localStorage.setItem("uran.projects.v1", JSON.stringify([project, ...projects.filter((p) => p.name !== project.name)].slice(0, 20)));
      setSaved(serialized); setMessage("");
    }
    catch { setMessage(text.storageError); }
  };
  const open = async (file: File) => {
    try {
      if (file.size > 100_000) throw new Error("size");
      const parsed = projectSchema.safeParse(JSON.parse(await file.text()));
      if (!parsed.success) throw new Error("schema");
      onLoad(parsed.data); setMessage("");
    } catch { setMessage(text.importError); }
  };
  const resume = (name?: string) => {
    try {
      const stored = name ? JSON.parse(localStorage.getItem("uran.projects.v1") ?? "[]").find((p: PatternProject) => p.name === name) : JSON.parse(localStorage.getItem("uran.project.v1") ?? "null");
      const parsed = projectSchema.safeParse(stored);
      if (!parsed.success) throw new Error("schema");
      onLoad(parsed.data); setSaved(JSON.stringify(parsed.data)); setMessage("");
    } catch { setMessage(text.importError); }
  };
  return { save, open, resume, message, setMessage, isSaved: saved === serialized,
    download: () => downloadFile(serialized, `${project.name.replace(/[^\p{L}\p{N}_-]/gu, "_")}.uran.json`, "application/json") };
}
