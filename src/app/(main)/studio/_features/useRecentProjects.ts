"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { projectFileSchema, type ProjectFile } from "./projectFileSchema";
import { PROJECT_FILE } from "./projectFileSettings";

const recentSchema = z.array(projectFileSchema).max(PROJECT_FILE.recentMax);

function readRecent(): ProjectFile[] {
  try {
    const parsed = recentSchema.safeParse(JSON.parse(window.localStorage.getItem(PROJECT_FILE.recentKey) ?? "[]"));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

/**
 * The projects saved or opened lately (CLO's recent files), whole, kept in this browser so one opens again without its file.
 * Newest first; a project of the same name replaces the older one.
 */
export function useRecentProjects() {
  const [recent, setRecent] = useState<ProjectFile[]>([]);
  useEffect(() => {
    const timer = window.setTimeout(() => setRecent(readRecent()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  const remember = (project: ProjectFile) => {
    const next = [project, ...readRecent().filter((other) => other.name !== project.name)].slice(0, PROJECT_FILE.recentMax);
    setRecent(next);
    try { window.localStorage.setItem(PROJECT_FILE.recentKey, JSON.stringify(next)); } catch { /* storage full or blocked: the list lasts this visit */ }
  };
  return { recent, remember };
}
