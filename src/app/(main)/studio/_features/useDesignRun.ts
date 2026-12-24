"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { SAVED_DESIGN } from "@/lib/constants";

const idSchema = z.string().min(1).max(64);
const runSchema = z.object({ current: idSchema, answered: z.array(idSchema).max(SAVED_DESIGN.runsMax) });
type Run = z.infer<typeof runSchema>;

/** A random id (not `crypto.randomUUID`: that needs https, and a phone tries the studio over the network by plain http). */
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const withAnswered = (answered: string[], id: string) => [...answered.filter((each) => each !== id), id].slice(-SAVED_DESIGN.runsMax);

/** The link that opened this tab's design, without its step: the same link again in the same tab (a reload) is the same design. */
const linkOf = () => { const url = new URL(window.location.href); url.searchParams.delete("step"); return url.search; };

function loadRun(isNewAtLoad: boolean): Run {
  let saved: Run | null = null;
  try { saved = runSchema.safeParse(JSON.parse(window.localStorage.getItem(SAVED_DESIGN.runKey) ?? "null")).data ?? null; } catch { /* unreadable */ }
  if (!isNewAtLoad && saved) return saved;
  if (!isNewAtLoad) return { current: newId(), answered: [] };
  // A link opens a new design, unless this tab is only reloading the link it opened.
  try {
    const link = linkOf();
    if (saved && window.sessionStorage.getItem(SAVED_DESIGN.linkRunKey) === link) return saved;
    window.sessionStorage.setItem(SAVED_DESIGN.linkRunKey, link);
  } catch { /* storage blocked: a new design */ }
  return { current: newId(), answered: saved?.answered ?? [] };
}

/**
 * Which design this is, and whether «Хэнд зориулах вэ?» was answered (finished or skipped) for it (D-104), kept per design in this
 * browser, not by the wearer saved. A new design starts on a first visit, a link that opens a garment, New project, or another
 * garment or ready design chosen; an opened project starts one already answered (its measurements are in it). `isAnswered` is
 * null until storage is read.
 */
export function useDesignRun(isNewAtLoad: boolean) {
  const [run, setRun] = useState<Run | null>(null);
  const isLoading = useRef(false);
  useEffect(() => {
    if (isLoading.current) return;
    isLoading.current = true;
    const loaded = loadRun(isNewAtLoad);
    window.setTimeout(() => setRun(loaded));
  }, [isNewAtLoad]);
  useEffect(() => {
    if (!run) return;
    try { window.localStorage.setItem(SAVED_DESIGN.runKey, JSON.stringify(run)); } catch { /* storage full or blocked */ }
  }, [run]);

  return {
    isAnswered: run ? run.answered.includes(run.current) : null,
    start: (isAnswered = false) => setRun((now) => {
      const current = newId(), answered = now?.answered ?? [];
      return { current, answered: isAnswered ? withAnswered(answered, current) : answered };
    }),
    markAnswered: () => setRun((now) => (now && !now.answered.includes(now.current) ? { ...now, answered: withAnswered(now.answered, now.current) } : now)),
  };
}

export type DesignRun = ReturnType<typeof useDesignRun>;
