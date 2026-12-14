"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { readingToLook } from "@/lib/cloth/readingToLook";
import { studioDeelHref } from "@/lib/pattern/studioDeelHref";
import { keepStudioPhoto } from "@/lib/photo/keepStudioPhoto";
import { photoColours } from "@/lib/photo/photoColours";
import { postAiRequest } from "@/lib/photo/postAiRequest";
import { readDeelStyle } from "@/lib/photo/readDeelStyle";
import { usePhotoFile } from "@/lib/photo/usePhotoFile";
import type { AiErrorCode, TeePhotoReading } from "@/types/ai";

type Status = "idle" | "reading" | "opening";

/**
 * Home "picture → deel pattern" card: the AI reads the picture's garment, fabric and colours and the deel's design, and the studio's deel opens in them,
 * asking for the measurements first. A picture of something else stops with a link to a deel in the same colours.
 */
export function useDeelPhoto() {
  const router = useRouter();
  const photo = usePhotoFile();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<AiErrorCode | "decode" | null>(null);
  const [notDeelHref, setNotDeelHref] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);

  const reset = () => {
    setError(null);
    setNotDeelHref(null);
  };

  const choose = async (file: File) => {
    reset();
    if (!(await photo.choose(file))) setError("decode");
  };

  const submit = async () => {
    if (status !== "idle") return;
    reset();
    if (!photo.photo) return setError("bad_request");
    const picture = photo.photo.blob;
    const form = new FormData();
    form.append("photo", picture, "photo.jpg");
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus("reading");
    // The deel's own reader runs alongside: collar, cuff, sash, length and trim, so the studio's deel looks like the photo.
    const style = readDeelStyle(picture, controller.signal);
    const result = await postAiRequest<{ reading: TeePhotoReading }>("/api/analyse-tee-photo", form, controller.signal);
    if (request.current !== controller) return;
    if (!result.ok) {
      setStatus("idle");
      if (result.code !== "cancelled") setError(result.code);
      return;
    }
    const { reading } = result.data;
    const [colours, isKept, deelStyle] = await Promise.all([photoColours(picture, reading.garmentBox), keepStudioPhoto(picture), style]);
    if (request.current !== controller) return;
    const href = studioDeelHref(readingToLook(reading, colours), isKept, deelStyle);
    if (reading.garment !== "deel") {
      setStatus("idle");
      return setNotDeelHref(href);
    }
    setStatus("opening");
    router.push(href);
  };

  const removePhoto = () => {
    photo.clear();
    reset();
  };

  return { previewUrl: photo.photo?.previewUrl ?? null, choose, removePhoto, status, error, notDeelHref, submit };
}
