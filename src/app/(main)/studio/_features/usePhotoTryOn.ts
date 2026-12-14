"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { readingToLook } from "@/lib/cloth/readingToLook";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { downscaleImage } from "@/lib/photo/downscaleImage";
import { photoColours } from "@/lib/photo/photoColours";
import { postAiRequest } from "@/lib/photo/postAiRequest";
import type { AiErrorCode, TeePhotoReading, UndraftedDetail } from "@/types/ai";
import type { FabricId } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import type { PickedDye } from "./savedDesignSchema";
import { tryOnChanges, type TryOnField } from "./tryOnChanges";

/** reading: the AI reads the photo · dressing: the model is dressed in it · checking: the worn garment is compared with the photo · done: the pattern is drafted. */
export type TryOnPhase = "idle" | "reading" | "dressing" | "checking" | "done";
export type TryOnFailure = { step: "read" | "dress" | "shot" | "check"; code: AiErrorCode | "decode" };
type Fabric = { material: FabricId; picked: PickedDye; setMaterial: (material: FabricId) => void; setPicked: (picked: PickedDye) => void };
type Session = { photo: Blob; first: TeePhotoReading | null; worn: Blob | null };
type ReadingAnswer = { reading: TeePhotoReading };

/**
 * Photo → virtual try-on → pattern. The AI's first reading of the photo only dresses the 3D model (sewn from it, in the photo's
 * cloth and colours); once that drape is finished the viewer takes a picture of it (`shot`), the AI compares the worn garment with
 * the photo and corrects its reading, and only then is the pattern drafted, from the corrected reading. Until then the studio holds
 * the pattern back (`isHoldingPattern`). Cancelling returns the garment and colours the studio had before the photo.
 */
export function usePhotoTryOn(spec: GarmentSpec, setSpec: (spec: GarmentSpec) => void, fabric: Fabric, onStart: () => void) {
  const [phase, setPhase] = useState<TryOnPhase>("idle");
  const [failure, setFailure] = useState<TryOnFailure | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [shotKey, setShotKey] = useState(0);
  const [changes, setChanges] = useState<TryOnField[]>([]);
  const [details, setDetails] = useState<UndraftedDetail[]>([]);
  /** The viewer's way to drape again, while its last drape failed; null while draping or draped. */
  const [redrape, setRedrape] = useState<(() => void) | null>(null);
  const reportDrape = useCallback((retryDrape: (() => void) | null) => setRedrape(() => retryDrape), []);
  const before = useRef<{ spec: GarmentSpec; material: FabricId; picked: PickedDye } | null>(null);
  const session = useRef<Session | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => (photoUrl ? () => URL.revokeObjectURL(photoUrl) : undefined), [photoUrl]);

  const begin = () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setFailure(null);
    return { signal: controller.signal, isCurrent: () => request.current === controller };
  };

  /** Puts the reading on the studio: the garment drafted from it, in the photo's cloth and colours. */
  const wear = async (photo: Blob, reading: TeePhotoReading, isCurrent: () => boolean) => {
    const look = readingToLook(reading, await photoColours(photo, reading.garmentBox));
    if (!isCurrent() || !before.current) return null;
    fabric.setMaterial(look.fabric);
    fabric.setPicked({ fabricHex: look.fabricHex, print: look.print, printHex: look.printHex, colourways: [], colourway: 0 });
    const worn = readingToSpec(reading, before.current.spec);
    setSpec(worn);
    return worn;
  };

  const read = async (photo: Blob) => {
    const { signal, isCurrent } = begin();
    setPhase("reading");
    const form = new FormData();
    form.append("photo", photo, "photo.jpg");
    const result = await postAiRequest<ReadingAnswer>("/api/analyse-tee-photo", form, signal);
    if (!isCurrent()) return;
    if (!result.ok) return result.code === "cancelled" ? undefined : setFailure({ step: "read", code: result.code });
    session.current = { photo, first: result.data.reading, worn: null };
    if (!(await wear(photo, result.data.reading, isCurrent))) return;
    setPhase("dressing");
    setShotKey((key) => key + 1);
  };

  const check = async () => {
    const current = session.current;
    if (!current?.first || !current.worn) return;
    const { signal, isCurrent } = begin();
    setPhase("checking");
    const form = new FormData();
    form.append("photo", current.photo, "photo.jpg");
    form.append("worn", current.worn, "worn.jpg");
    form.append("reading", JSON.stringify(current.first));
    const result = await postAiRequest<ReadingAnswer>("/api/check-tee-try-on", form, signal);
    if (!isCurrent()) return;
    if (!result.ok) return result.code === "cancelled" ? undefined : setFailure({ step: "check", code: result.code });
    const firstSpec = before.current && readingToSpec(current.first, before.current.spec);
    const checkedSpec = await wear(current.photo, result.data.reading, isCurrent);
    if (!checkedSpec || !firstSpec) return;
    setChanges(tryOnChanges({ spec: firstSpec, reading: current.first }, { spec: checkedSpec, reading: result.data.reading }));
    setDetails(result.data.reading.details);
    setPhase("done");
  };

  /** The viewer's picture of the model wearing the first reading's garment. */
  const takeShot = async (picture: Blob | null) => {
    const worn = picture ? await downscaleImage(picture).catch(() => null) : null;
    if (!worn || !session.current) return setFailure({ step: "shot", code: "failed" });
    session.current.worn = worn;
    await check();
  };

  const start = async (file: File) => {
    const photo = await downscaleImage(file).catch(() => null);
    if (!photo) return setFailure({ step: "read", code: "decode" });
    if (phase === "idle" || phase === "done" || !before.current) before.current = { spec, material: fabric.material, picked: fabric.picked };
    setChanges([]);
    setDetails([]);
    setPhotoUrl(URL.createObjectURL(photo));
    onStart();
    await read(photo);
  };

  const retry = () => {
    const current = session.current;
    if (phase === "dressing" && redrape) return redrape();
    if (failure?.step === "check") return void check();
    if (failure?.step === "shot") return (setFailure(null), setShotKey((key) => key + 1));
    if (current) void read(current.photo);
  };

  /** Stops a try-on in progress and puts back what the studio had before the photo; after a finished one, only closes it. */
  const cancel = () => {
    request.current?.abort();
    request.current = null;
    const saved = before.current;
    if (saved && phase !== "done") {
      setSpec(saved.spec);
      fabric.setMaterial(saved.material);
      fabric.setPicked(saved.picked);
    }
    before.current = null;
    session.current = null;
    setPhase("idle");
    setFailure(null);
    setChanges([]);
    setDetails([]);
    setPhotoUrl(null);
  };

  const isWaiting = phase === "reading" || phase === "dressing" || phase === "checking";
  const shownFailure: TryOnFailure | null = failure ?? (phase === "dressing" && redrape ? { step: "dress", code: "failed" } : null);
  const shot = phase === "dressing" && !failure ? { key: shotKey, onTaken: takeShot } : null;
  return { phase, failure: shownFailure, reportDrape, photoUrl, changes, details, shot, start, retry, cancel, isHoldingPattern: isWaiting };
}
