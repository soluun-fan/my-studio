"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { SAVED_DESIGN } from "@/lib/constants";

/** Share of the middle given to the 3D window when both windows show; the divider stays between these. */
const SPLIT = { min: 0.25, max: 0.75, first: 0.5 };

const layoutSchema = z.object({
  viewMode: z.enum(["3d", "pattern", "split"]),
  split: z.number().min(SPLIT.min).max(SPLIT.max),
});

export type WorkspaceLayout = z.infer<typeof layoutSchema>;

/** The studio opens on the 3D garment, as its first step shows it. */
const FIRST: WorkspaceLayout = { viewMode: "3d", split: SPLIT.first };

/**
 * The studio's windows: 3D only, the pattern only, or both side by side with a divider dragged between them («Хоёулаа»). Kept in
 * this browser (a new key since D-102: Pro mode kept "both" as its first layout, which the one mode must not open on).
 * `isFromPhoto`: the studio was opened from a photo, so it starts on the 2D pattern made from it (owner, 2026-12-22: photo →
 * pattern → 3D); the 3D drapes meanwhile.
 */
export function useWorkspaceLayout(isFromPhoto = false) {
  const [layout, setLayout] = useState<WorkspaceLayout>(FIRST);
  const hasRestored = useRef(false);
  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;
    try {
      const saved = layoutSchema.safeParse(JSON.parse(window.localStorage.getItem(SAVED_DESIGN.layoutKey) ?? "null"));
      const found = saved.success ? saved.data : FIRST;
      if (saved.success || isFromPhoto) window.setTimeout(() => setLayout(isFromPhoto ? { ...found, viewMode: "pattern" } : found));
    } catch {
      // Unreadable storage: the first layout.
    }
  }, [isFromPhoto]);
  useEffect(() => {
    try { window.localStorage.setItem(SAVED_DESIGN.layoutKey, JSON.stringify(layout)); } catch { /* storage full or blocked */ }
  }, [layout]);

  const change = (patch: Partial<WorkspaceLayout>) => setLayout((now) => ({ ...now, ...patch }));
  return {
    ...layout,
    setViewMode: (viewMode: WorkspaceLayout["viewMode"]) => change({ viewMode }),
    setSplit: (split: number) => change({ split: Math.min(SPLIT.max, Math.max(SPLIT.min, split)) }),
  };
}

export type StudioLayout = ReturnType<typeof useWorkspaceLayout>;
