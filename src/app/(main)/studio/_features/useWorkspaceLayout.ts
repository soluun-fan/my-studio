"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { SAVED_DESIGN } from "@/lib/constants";

/** Share of the middle given to the 3D window when both windows show; the divider stays between these. */
const SPLIT = { min: 0.25, max: 0.75, first: 0.5 };

const layoutSchema = z.object({
  viewMode: z.enum(["3d", "pattern", "split"]),
  showLibrary: z.boolean(),
  showProperties: z.boolean(),
  split: z.number().min(SPLIT.min).max(SPLIT.max),
});

export type WorkspaceLayout = z.infer<typeof layoutSchema>;

/** From this width (Tailwind's 2xl) the Library panel, both windows and the Property Editor all fit side by side. */
const ROOMY_WIDTH = 1536;

const FIRST: WorkspaceLayout = { viewMode: "split", showLibrary: true, showProperties: true, split: SPLIT.first };

/**
 * The studio's layout (plan A7, CLO's window layouts): 3D only, 2D only or both side by side with a divider dragged between
 * them, the Library (left) and Object Browser (right) panels shown or folded away. Kept in this browser; Reset brings the
 * first layout back. The full-screen 3D view is the browser's own full screen, so it is not kept. `isFromPhoto`: the studio was
 * opened from a photo, so it starts on the 2D pattern made from it (owner, 2026-12-22: photo → pattern → 3D); the 3D drapes meanwhile.
 */
export function useWorkspaceLayout(isFromPhoto = false) {
  const [layout, setLayout] = useState<WorkspaceLayout>(FIRST);
  const hasRestored = useRef(false);
  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;
    try {
      const saved = layoutSchema.safeParse(JSON.parse(window.localStorage.getItem(SAVED_DESIGN.layoutKey) ?? "null"));
      if (saved.success) { const found = saved.data; window.setTimeout(() => setLayout(isFromPhoto ? { ...found, viewMode: "pattern" } : found)); }
      // A first visit on a narrower screen starts with the Library folded (its rail stays), so the windows have the room.
      else if (window.innerWidth < ROOMY_WIDTH || isFromPhoto) window.setTimeout(() => setLayout((now) => ({ ...now, ...(window.innerWidth < ROOMY_WIDTH && { showLibrary: false }), ...(isFromPhoto && { viewMode: "pattern" as const }) })));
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
    toggleLibrary: () => change({ showLibrary: !layout.showLibrary }),
    toggleProperties: () => change({ showProperties: !layout.showProperties }),
    setSplit: (split: number) => change({ split: Math.min(SPLIT.max, Math.max(SPLIT.min, split)) }),
    reset: () => setLayout(FIRST),
  };
}

export type StudioLayout = ReturnType<typeof useWorkspaceLayout>;
