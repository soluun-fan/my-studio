"use client";

import { useEffect, useRef, useState } from "react";
import { AI_SETTINGS } from "@/lib/ai/aiSettings";
import { deelPhotoReadingSchema } from "@/lib/ai/schema/deelPhotoReadingSchema";
import { downscaleImage } from "@/lib/photo/downscaleImage";
import type { AiErrorCode, DeelPhotoReading } from "@/types/ai";

export type PhotoStatus = "empty" | "ready" | "reading" | "read" | "failed";
export type PhotoError = AiErrorCode | "cancelled" | "wrongType" | "decodeFailed" | "tooLarge";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

/**
 * The photo step: checks and shrinks the chosen image in the browser, shows a preview, and asks our server route to
 * read the design (the API key never reaches the browser). `analyse` resolves with the reading, or null on failure.
 */
export function useDeelPhoto() {
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<PhotoStatus>("empty");
  const [reading, setReading] = useState<DeelPhotoReading | null>(null);
  const [error, setError] = useState<PhotoError | null>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  /** Checks and shrinks the file; resolves with the shrunk photo (null when refused) so it can be read at once. */
  const choose = async (file: File): Promise<Blob | null> => {
    if (!ACCEPTED.includes(file.type)) return (setError("wrongType"), null);
    if (file.size > AI_SETTINGS.photoMaxMb * 1_000_000) return (setError("tooLarge"), null);
    try {
      const small = await downscaleImage(file);
      request.current?.abort();
      setPhoto(small);
      setPreview(URL.createObjectURL(small));
      setStatus("ready");
      setReading(null);
      setError(null);
      return small;
    } catch {
      setError("decodeFailed");
      return null;
    }
  };

  const analyse = async (chosen: Blob | null = photo): Promise<DeelPhotoReading | null> => {
    if (!chosen) return null;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus("reading");
    setError(null);
    try {
      const form = new FormData();
      form.append("photo", chosen, "deel.jpg");
      const response = await fetch("/api/analyse-deel-photo", { method: "POST", body: form, signal: controller.signal });
      const body = (await response.json().catch(() => null)) as { reading?: unknown; error?: AiErrorCode } | null;
      const parsed = deelPhotoReadingSchema.safeParse(body?.reading);
      if (!response.ok || !parsed.success) {
        setError(body?.error ?? "failed");
        setStatus("failed");
        return null;
      }
      setReading(parsed.data);
      setStatus("read");
      return parsed.data;
    } catch {
      if (controller.signal.aborted) return null;
      setError("failed");
      setStatus("failed");
      return null;
    }
  };

  return { preview, status, reading, error, choose, analyse };
}
