"use client";

import { useEffect, useRef, useState } from "react";
import { startPhotoRun } from "@/lib/journey/startPhotoRun";
import { downscaleImage } from "@/lib/photo/downscaleImage";
import { readPhotoToStudio } from "@/lib/photo/readPhotoToStudio";
import { VEST_FALLBACK_HREF } from "@/lib/photo/vestFallbackHref";
import type { AiErrorCode } from "@/types/ai";

/** What the studio is doing with a photo: nothing, reading it, a photo held over the window, or why it stopped. */
export type PhotoImportState =
  | { step: "idle" } | { step: "reading" } | { step: "dropping" }
  | { step: "failed"; code: AiErrorCode | "decode" } | { step: "notDrafted"; href: string; vestHref: string };

const isImageDrag = (event: DragEvent) => Array.from(event.dataTransfer?.items ?? []).some((item) => item.kind === "file" && item.type.startsWith("image/"));

/**
 * Opening a garment from a photo inside the studio (plan P3): File › Open photo…, or a photo dropped anywhere on the studio.
 * It is read as on the home page (`readPhotoToStudio`); then the studio opens that garment, in the photo's colours, with the
 * photo and what was read beside it, as File › Open replaces the design. A garment Uran does not draft offers the closest tee.
 */
export function usePhotoImport() {
  const [state, setState] = useState<PhotoImportState>({ step: "idle" });
  const request = useRef<AbortController | null>(null);

  const read = async (file: File) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setState({ step: "reading" });
    const picture = await downscaleImage(file).catch(() => null);
    if (request.current !== controller) return;
    if (!picture) return setState({ step: "failed", code: "decode" });
    startPhotoRun();
    const result = await readPhotoToStudio(picture, controller.signal);
    if (request.current !== controller) return;
    if (!result.ok) return setState(result.code === "cancelled" ? { step: "idle" } : { step: "failed", code: result.code });
    if (!result.isDrafted) return setState({ step: "notDrafted", href: result.href, vestHref: result.vestHref ?? VEST_FALLBACK_HREF });
    window.location.assign(result.href);
  };

  const choose = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => { const file = input.files?.[0]; if (file) void read(file); };
    input.click();
  };

  useEffect(() => {
    const onOver = (event: DragEvent) => {
      if (!isImageDrag(event)) return;
      event.preventDefault();
      setState((now) => (now.step === "reading" ? now : { step: "dropping" }));
    };
    const onLeave = (event: DragEvent) => { if (!event.relatedTarget) setState((now) => (now.step === "dropping" ? { step: "idle" } : now)); };
    const onDrop = (event: DragEvent) => {
      const file = Array.from(event.dataTransfer?.files ?? []).find((each) => each.type.startsWith("image/"));
      if (!file) return setState((now) => (now.step === "dropping" ? { step: "idle" } : now));
      event.preventDefault();
      void read(file);
    };
    window.addEventListener("dragover", onOver);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("drop", onDrop);
    return () => { window.removeEventListener("dragover", onOver); window.removeEventListener("dragleave", onLeave); window.removeEventListener("drop", onDrop); };
  }, []);

  const cancel = () => { request.current?.abort(); request.current = null; setState({ step: "idle" }); };
  const openClosest = () => { if (state.step === "notDrafted") window.location.assign(state.href); };
  // A photo not read as a хантааз (or not read at all) opens as one in a click (D-75), in its colours when it was read.
  const openVest = () => window.location.assign(state.step === "notDrafted" ? state.vestHref : VEST_FALLBACK_HREF);
  return { state, choose, cancel, openClosest, openVest };
}
