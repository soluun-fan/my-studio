"use client";

import { useEffect, useState } from "react";
import type { DrapedGarment, DrapeRequest } from "@/types/drape";
import { sewAlongDrape } from "./sewAlongDrape";

/** The silk, belted deel the sew-along plays, draped once on the server; `retry` asks again after a failure. */
export function useSewAlongGarment(request: DrapeRequest) {
  const [result, setResult] = useState<{ key: string; garment?: DrapedGarment; failed?: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify(request);
  useEffect(() => {
    let isCurrent = true;
    sewAlongDrape(JSON.parse(key) as DrapeRequest).then(
      (garment) => isCurrent && setResult({ key, garment }),
      () => isCurrent && setResult({ key, failed: true }),
    );
    return () => { isCurrent = false; };
  }, [key, attempt]);
  const current = result?.key === key ? result : null;
  return { garment: current?.garment ?? null, hasFailed: Boolean(current?.failed), retry: () => setAttempt((n) => n + 1) };
}
