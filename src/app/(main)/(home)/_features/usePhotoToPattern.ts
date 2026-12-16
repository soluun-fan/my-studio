"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { readingToLook } from "@/lib/cloth/readingToLook";
import { DEFAULT_SPEC } from "@/lib/constants";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { undraftedDetailsOf } from "@/lib/pattern/undraftedDetailsOf";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { detectPose } from "@/lib/photo/detectPose";
import { keepStudioPhoto } from "@/lib/photo/keepStudioPhoto";
import { keepStudioReview } from "@/lib/photo/keepStudioReview";
import { photoReview } from "@/lib/photo/photoReview";
import { scanPhoto } from "@/lib/photo/scanPhoto";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { photoMeasures } from "@/lib/photo/photoMeasures";
import { photoColours } from "@/lib/photo/photoColours";
import { postAiRequest } from "@/lib/photo/postAiRequest";
import { usePhotoFile } from "@/lib/photo/usePhotoFile";
import { track } from "@/lib/track";
import type { AiErrorCode, TeePhotoReading } from "@/types/ai";

export type PhotoTab = "photo" | "describe";
type Status = "idle" | "reading" | "opening";

/**
 * Home "photo → pattern" card: a photo or a description goes in; the AI reads the garment and the studio opens with its
 * pattern, draped in the photo's fabric and colours, the photo beside it. A picture of a garment Uran does not draft stops with a
 * link to the closest tee.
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
    track("demo_upload_start", { type: file.type });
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
    // The person in the photo is found in this browser while the server reads the garment.
    const posing = detectPose(picture);
    const result = await postAiRequest<{ reading: TeePhotoReading }>("/api/analyse-tee-photo", form, controller.signal);
    if (request.current !== controller) return;
    if (!result.ok) {
      setStatus("idle");
      if (result.code !== "cancelled") setError(result.code);
      return;
    }
    const { reading } = result.data;
    const [colours, isKept, found] = await Promise.all([photoColours(picture, reading.garmentBox), keepStudioPhoto(picture), posing]);
    const spec = readingToSpec(reading, DEFAULT_SPEC), kind = garmentKind(spec);
    // The hem is followed from the garment's colour; the AI's box, whose edges a small model places loosely, is the fallback.
    const scan = found && (await scanPhoto(picture, found.pose, kind));
    const measures = found && scan && photoMeasures(found.pose, scan.hemY ?? (reading.garmentBox.bottom / 1000) * found.height, scan.sleeveAt, found.height);
    keepStudioReview(photoReview(reading, kind, measures));
    const href = studioSpecHref(spec, readingToLook(reading, colours), isKept, undraftedDetailsOf(kind, reading.details), measures);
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
