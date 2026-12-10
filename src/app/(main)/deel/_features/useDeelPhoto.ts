"use client";

import { useEffect, useRef, useState } from "react";
import { deelPhotoReadingSchema } from "@/lib/ai/schema/deelPhotoReadingSchema";
import { downscaleImage } from "@/lib/photo/downscaleImage";
import type { AiErrorCode, DeelPhotoReading } from "@/types/ai";

export type PhotoStatus = "empty" | "ready" | "reading" | "read" | "failed";
export type PhotoError = AiErrorCode | "cancelled" | "wrongType" | "decodeFailed";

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

  const choose = async (file: File) => {
    if (!ACCEPTED.includes(file.type)) return setError("wrongType");
    try {
      const small = await downscaleImage(file);
      request.current?.abort();
      setPhoto(small);
      setPreview(URL.createObjectURL(small));
      setStatus("ready");
      setReading(null);
      setError(null);
    } catch {
      setError("decodeFailed");
    }
  };

  const analyse = async (): Promise<DeelPhotoReading | null> => {
    if (!photo) return null;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus("reading");
    setError(null);
    try {
      const form = new FormData();
      form.append("photo", photo, "deel.jpg");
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
