"use client";

import { useEffect, useRef } from "react";

/** How long the thanks stay (ms), and how long the window then takes to fade (its CSS transition). */
const THANKS_MS = 1500;
const LEAVE_MS = 300;

/**
 * The questions' window: opened as a modal, the keyboard moved to each question as it comes on screen (not to an answer, which
 * would look picked), and once the answers are saved it fades away and calls `onDone`.
 */
export function useOnboardingDialog(step: number, isDone: boolean, onDone: () => void) {
  const dialog = useRef<HTMLDialogElement>(null);
  const finish = useRef(onDone);
  useEffect(() => { finish.current = onDone; });

  useEffect(() => {
    const shown = dialog.current;
    if (!shown) return;
    if (!shown.open) shown.showModal();
    shown.scrollTop = 0;
    shown.querySelector<HTMLElement>("fieldset:not([inert]) h2")?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (!isDone) return;
    // On a short screen the window was scrolled down to its last button; the thanks cover its top.
    if (dialog.current) dialog.current.scrollTop = 0;
    const leave = setTimeout(() => dialog.current?.setAttribute("data-leaving", ""), THANKS_MS);
    const close = setTimeout(() => finish.current(), THANKS_MS + LEAVE_MS);
    return () => { clearTimeout(leave); clearTimeout(close); };
  }, [isDone]);

  return dialog;
}
