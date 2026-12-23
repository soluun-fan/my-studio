"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { startPhotoRun } from "@/lib/journey/startPhotoRun";
import { readPhotoToStudio } from "@/lib/photo/readPhotoToStudio";
import { usePhotoFile } from "@/lib/photo/usePhotoFile";
import { VEST_FALLBACK_HREF } from "@/lib/photo/vestFallbackHref";
import { track } from "@/lib/track";
import type { AiErrorCode } from "@/types/ai";

export type PhotoTab = "photo" | "describe";
type Status = "idle" | "reading" | "opening";

/**
 * Home "photo → pattern" card: a photo or a description goes in; the AI reads the garment and the studio opens with its
 * pattern, draped in the photo's fabric and colours, the photo beside it. Any clothing opens as the nearest drafted garment (D-93);
 * only a picture with no garment in it stops, with a link to the closest tee.
 */
export function usePhotoToPattern() {
  const router = useRouter();
  const photo = usePhotoFile();
  const [tab, setTab] = useState<PhotoTab>("photo");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<AiErrorCode | "decode" | null>(null);
  const [closestTeeHref, setClosestTeeHref] = useState<string | null>(null);
  const [vestHref, setVestHref] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);

  const reset = () => {
    setError(null);
    setClosestTeeHref(null);
    setVestHref(null);
  };

  const choose = async (file: File) => {
    track("demo_upload_start", { type: file.type });
    reset();
    setTab("photo");
    if (await photo.choose(file)) startPhotoRun();
    else setError("decode");
  };

  const open = (href: string) => {
    setStatus("opening");
    router.push(href);
  };

  const readPicture = async (picture: Blob) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus("reading");
    const result = await readPhotoToStudio(picture, controller.signal);
    if (request.current !== controller) return;
    if (!result.ok) {
      setStatus("idle");
      if (result.code !== "cancelled") setError(result.code);
      // Not read at all: a хантааз can still be opened in one click (D-98).
      if (result.code !== "cancelled") setVestHref(VEST_FALLBACK_HREF);
      return;
    }
    if (result.isDrafted) return open(result.href);
    setStatus("idle");
    setClosestTeeHref(result.href);
    setVestHref(result.vestHref ?? VEST_FALLBACK_HREF);
  };

  const submit = async () => {
    if (status !== "idle") return;
    reset();
    if (tab === "describe") {
      if (description.trim()) open(`/studio?${new URLSearchParams({ prompt: description.trim() }).toString()}`);
      else setError("bad_request");
      return;
    }
    if (!photo.photo) return setError("bad_request");
    await readPicture(photo.photo.blob);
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
    description, setDescription, status, error, closestTeeHref, vestHref, submit,
  };
}
