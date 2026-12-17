"use client";

import { useRef, useState } from "react";
import { FABRIC_UPLOAD_LIMITS } from "@/lib/cloth/fabricUploadLimits";
import type { FabricUpload } from "@/types/fabric";
import { readFabricUpload } from "./readFabricUpload";
import { useRegisterCommands } from "./useRegisterCommands";

/**
 * Uploading a picture for the fabric shown (plan F2): the hidden file input, reading the picked file (shrunk to a data URL), and
 * Fabric ▸ Upload texture… opening the same picker. A new picture keeps the repeat width and relief of the one it replaces.
 */
export function useFabricUpload(upload: FabricUpload | undefined, onUpload: (upload: FabricUpload | undefined) => void) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"idle" | "reading" | "failed">("idle");
  const open = () => input.current?.click();
  const readFile = async (file: File | undefined) => {
    if (!file) return;
    setState("reading");
    try {
      const image = await readFabricUpload(file);
      onUpload({ image, widthMm: upload?.widthMm ?? FABRIC_UPLOAD_LIMITS.widthMm.start, hasRelief: upload?.hasRelief ?? true });
      setState("idle");
    } catch {
      setState("failed");
    }
  };
  useRegisterCommands({ "fabric.upload": { run: open, isEnabled: true } });
  return { input, open, readFile, isReading: state === "reading", hasFailed: state === "failed" };
}
