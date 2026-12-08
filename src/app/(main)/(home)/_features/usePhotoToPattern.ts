"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { DEFAULT_SPEC } from "@/lib/constants";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { postAiRequest } from "@/lib/photo/postAiRequest";
import { usePhotoFile } from "@/lib/photo/usePhotoFile";
import type { AiErrorCode, TeePhotoReading } from "@/types/ai";

export type PhotoTab = "photo" | "describe";
type Status = "idle" | "reading" | "opening";

/**
 * Home "photo → pattern" card: a photo or a description goes in; the AI reads the tee and the studio opens with
 * that pattern. A picture that is not a knit tee stops with a link to the closest tee.
 */
export function usePhotoToPattern() {
  const router = useRouter();
  const photo = usePhotoFile();
  const [tab, setTab] = useState<PhotoTab>("photo");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<AiErrorCode | "decode" | null>(null);
  const [closestTeeHref, setClosestTeeHref] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);

  const reset = () => {
    setError(null);
    setClosestTeeHref(null);
  };

  const choose = async (file: File) => {
    reset();
    setTab("photo");
    if (!(await photo.choose(file))) setError("decode");
  };

  const open = (href: string) => {
    setStatus("opening");
    router.push(href);
  };

  const readPicture = async (form: FormData) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus("reading");
    const result = await postAiRequest<{ reading: TeePhotoReading }>("/api/analyse-tee-photo", form, controller.signal);
    if (request.current !== controller) return;
    if (!result.ok) {
      setStatus("idle");
      if (result.code !== "cancelled") setError(result.code);
      return;
    }
    const href = studioSpecHref(readingToSpec(result.data.reading, DEFAULT_SPEC));
    if (result.data.reading.garment !== "other") return open(href);
    setStatus("idle");
    setClosestTeeHref(href);
  };

  const submit = async () => {
    if (status !== "idle") return;
    reset();
    if (tab === "describe") {
      if (description.trim()) open(`/studio?${new URLSearchParams({ prompt: description.trim() }).toString()}`);
      else setError("bad_request");
      return;
    }
    const form = new FormData();
    if (!photo.photo) return setError("bad_request");
    form.append("photo", photo.photo.blob, "photo.jpg");
    await readPicture(form);
  };

  const removePhoto = () => {
    photo.clear();
    reset();
  };

  const switchTab = (next: PhotoTab) => {
    setTab(next);
    reset();
  };

  return {
    tab, switchTab, previewUrl: photo.photo?.previewUrl ?? null, choose, removePhoto,
    description, setDescription, status, error, closestTeeHref, submit,
  };
}
