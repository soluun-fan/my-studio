"use client";

import { useEffect, useState } from "react";
import { reportActivity } from "@/lib/activity/reportActivity";
import type { BodyProfile } from "@/types/pattern";
import { readBodyProfile } from "./readBodyProfile";
import type { DesignRun } from "./useDesignRun";
import { writeBodyProfile } from "./writeBodyProfile";

const SKIPPED: BodyProfile = { wearer: null };

/**
 * Who the garment is for, kept in this browser, and the measurement dialog. It opens by itself on the Size step of a design whose
 * dialog was not yet finished or skipped (D-104: kept per design by `useDesignRun`, never read from the wearer saved), with the
 * last answers already chosen; else only from the «Хэнд, ямар хэмжээ» button. Storage is read after the page loads, because it
 * does not exist during server rendering; the dialog waits for it, so it opens with the saved answers.
 */
export function useBodyProfile(isOnSizeStep: boolean, run: DesignRun) {
  const [profile, setProfile] = useState<BodyProfile | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isOpenByHand, setIsOpenByHand] = useState(false);

  useEffect(() => {
    const saved = readBodyProfile();
    const timer = window.setTimeout(() => { setProfile(saved); setHasLoaded(true); }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const keep = (next: BodyProfile) => {
    setProfile(next);
    writeBodyProfile(next);
    setIsOpenByHand(false);
    run.markAnswered();
  };

  return {
    profile,
    isDialogOpen: isOpenByHand || (hasLoaded && isOnSizeStep && run.isAnswered === false),
    openDialog: () => setIsOpenByHand(true),
    save: (next: BodyProfile) => {
      keep(next);
      // Measurements entered (not skipped): a step of the member's journey, counted for the admin's analytics.
      reportActivity("measurements_submit").catch(() => undefined);
    },
    skip: () => keep(profile ?? SKIPPED),
  };
}
