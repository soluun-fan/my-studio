"use client";

import { useRef, useState } from "react";
import { postAiRequest } from "@/lib/photo/postAiRequest";
import type { TeePhotoReading } from "@/types/ai";

type DescribedPart = NonNullable<TeePhotoReading["parts"]>[number];
/** Where the describe-it box is: what it last said, by its key in `shaping.describe`. */
export type DescribeState = { status: "idle" | "working" } | { status: "said"; say: "added" | "noPlace" | "none" | "not_configured" | "busy" | "failed" };

/**
 * The Parts tray's describe-it box (D-67): sends what was typed to `/api/describe-parts`, sews on what comes back (`add`, which says how
 * many went on), and keeps what to tell the person. A second send cancels the first.
 */
export function useDescribeParts(add: (parts: DescribedPart[]) => number) {
  const [state, setState] = useState<DescribeState>({ status: "idle" });
  const running = useRef<AbortController | null>(null);
  const send = async (text: string) => {
    if (!text.trim()) return;
    running.current?.abort();
    const stop = new AbortController();
    running.current = stop;
    setState({ status: "working" });
    const result = await postAiRequest<{ parts: DescribedPart[] }>("/api/describe-parts", { text: text.trim() }, stop.signal);
    if (stop.signal.aborted) return;
    if (!result.ok) {
      const code = result.code === "not_configured" || result.code === "busy" ? result.code : "failed";
      setState({ status: "said", say: code });
      return;
    }
    const parts = result.data.parts ?? [];
    setState({ status: "said", say: parts.length === 0 ? "none" : add(parts) > 0 ? "added" : "noPlace" });
  };
  return { state, send };
}
