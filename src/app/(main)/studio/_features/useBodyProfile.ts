"use client";

import { useEffect, useState } from "react";
import { reportActivity } from "@/lib/activity/reportActivity";
import type { BodyProfile } from "@/types/pattern";
import { readBodyProfile } from "./readBodyProfile";
import { writeBodyProfile } from "./writeBodyProfile";

const SKIPPED: BodyProfile = { wearer: null };

/**
 * Who the tee is for, kept in this browser. On the first visit (nothing saved yet) the measurement dialog opens by
 * itself; afterwards it opens only from the "Who & measurements" button. Storage is read after the page loads,
 * because it does not exist during server rendering.
 */
export function useBodyProfile() {
  const [profile, setProfile] = useState<BodyProfile | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const saved = readBodyProfile();
    const timer = window.setTimeout(() => {
      setProfile(saved);
      setIsDialogOpen(saved === null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const keep = (next: BodyProfile) => {
    setProfile(next);
    writeBodyProfile(next);
    setIsDialogOpen(false);
  };

  return {
    profile,
    isDialogOpen,
    openDialog: () => setIsDialogOpen(true),
    save: (next: BodyProfile) => {
      keep(next);
      // Measurements entered (not skipped): a step of the member's journey, counted for the admin's analytics.
      reportActivity("measurements_submit").catch(() => undefined);
    },
    skip: () => keep(profile ?? SKIPPED),
  };
}
