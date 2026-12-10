"use client";

import { useEffect, useState } from "react";
import type { BodyProfile } from "@/types/pattern";
import { readBodyProfile } from "./readBodyProfile";
import { writeBodyProfile } from "./writeBodyProfile";

/**
 * Who the last tee was for, kept in this browser so the measurement dialog can start with that figure picked.
 * Storage is read after the page loads, because it does not exist during server rendering.
 */
export function useBodyProfile() {
  const [profile, setProfile] = useState<BodyProfile | null>(null);

  useEffect(() => {
    const saved = readBodyProfile();
    const timer = window.setTimeout(() => setProfile(saved), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const save = (next: BodyProfile) => {
    setProfile(next);
    writeBodyProfile(next);
  };

  return { profile, save };
}
