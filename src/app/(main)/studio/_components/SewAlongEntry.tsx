"use client";

import { Scissors } from "lucide-react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MannequinSettings } from "@/types/garment3d";
import type { MannequinMesh } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { sewAlongDrape } from "../_features/sewAlongDrape";
import { sewAlongRequest } from "../_features/sewAlongRequest";

const SewAlongView = dynamic(() => import("./SewAlongView"), { ssr: false });

type SewAlongEntryProps = { spec: GarmentSpec; mannequin: MannequinSettings; body: MannequinMesh | null };

/**
 * The «Оёж үзэх» button on the deel's 3D window (and `?sew=1`, which opens it at once). The sew-along's drape is asked for as soon
 * as the deel is open, so the view is ready when it is pressed.
 */
export default function SewAlongEntry({ spec, mannequin, body }: SewAlongEntryProps) {
  const t = useDictionary().sewAlong;
  const asked = useSearchParams().get("sew") === "1";
  const [isOpen, setIsOpen] = useState(asked);
  const request = useMemo(() => sewAlongRequest(spec, mannequin), [spec, mannequin]);
  useEffect(() => { void sewAlongDrape(request).catch(() => undefined); }, [request]);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} title={t.openHint}
        className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-ink shadow-lg transition hover:brightness-105">
        <Scissors className="size-4" />{t.open}
      </button>
      {/* On the page itself, not in the studio: a studio dialog that makes the studio inert must not reach it. */}
      {isOpen && body && createPortal(<SewAlongView request={request} body={body} onClose={() => setIsOpen(false)} />, document.body)}
    </>
  );
}
