"use client";

import { useState, type FormEvent } from "react";

export type FeedbackStatus = "idle" | "sending" | "sent" | "failed";

/** The feedback form: "sent" only after the server stored the message; on any failure the words stay in the form. */
export function useFeedbackForm() {
  const [status, setStatus] = useState<FeedbackStatus>("idle");
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = String(form.get("message") ?? "").trim();
    if (!message) return;
    setStatus("sending");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, contact: String(form.get("contact") ?? "").trim() }),
      });
      setStatus(response.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  };
  return { status, submit };
}
