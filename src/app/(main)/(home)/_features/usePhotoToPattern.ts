"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { readingToLook } from "@/lib/cloth/readingToLook";
import { DEFAULT_SPEC } from "@/lib/constants";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { keepStudioPhoto } from "@/lib/photo/keepStudioPhoto";
import { photoColours } from "@/lib/photo/photoColours";
import { postAiRequest } from "@/lib/photo/postAiRequest";
import { usePhotoFile } from "@/lib/photo/usePhotoFile";
import type { AiErrorCode, TeePhotoReading } from "@/types/ai";

export type PhotoTab = "photo" | "describe";
type Status = "idle" | "reading" | "opening";

/**
 * Home "photo → pattern" card: a photo or a description goes in; the AI reads the garment and the studio opens with its
 * pattern, draped in the photo's fabric and colours, the photo beside it. A picture of a garment Uran does not draft stops with a
 * link to the closest tee. A deel goes to the deel generator with the photo, where the body is measured first.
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

  const readPicture = async (form: FormData, picture: Blob) => {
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
    const { reading } = result.data;
    if (reading.garment === "deel") {
      const isKept = await keepStudioPhoto(picture);
      if (request.current === controller) open(isKept ? "/deel?photo=home" : "/deel");
      return;
    }
    const [colours, isKept] = await Promise.all([photoColours(picture, reading.garmentBox), keepStudioPhoto(picture)]);
    const href = studioSpecHref(readingToSpec(reading, DEFAULT_SPEC), readingToLook(reading, colours), isKept);
    if (request.current !== controller) return;
    if (reading.garment !== "other") return open(href);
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
    await readPicture(form, photo.photo.blob);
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
