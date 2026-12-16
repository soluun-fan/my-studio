"use client";

import { useState, type FormEvent } from "react";
import { joinDressWaitlist } from "./joinDressWaitlist";

export type WaitlistStatus = "idle" | "sending" | "saved" | "failed";

/** The dress waitlist form: "saved" only after the save really succeeded; any failure is shown as one. */
export function useDressWaitlist() {
  const [status, setStatus] = useState<WaitlistStatus>("idle");
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!email) return;
    setStatus("sending");
    try {
      await joinDressWaitlist(email);
      setStatus("saved");
    } catch {
      setStatus("failed");
    }
  };
  return { status, submit };
}
