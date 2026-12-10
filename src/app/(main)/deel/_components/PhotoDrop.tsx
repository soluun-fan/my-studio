"use client";

import Image from "next/image";
import { useState } from "react";
import { AI_SETTINGS } from "@/lib/ai/aiSettings";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";

type PhotoDropProps = { text: Dictionary["deelGenerator"]["photo"]; preview: string | null; onFile: (file: File) => void };

/** Drop zone and file picker for the deel photo; shows the chosen photo once there is one. */
export default function PhotoDrop({ text, preview, onFile }: PhotoDropProps) {
  const [over, setOver] = useState(false);

  return (
    <label
      data-over={over}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        const file = event.dataTransfer.files[0];
        if (file) onFile(file);
      }}
      className="relative flex min-h-[300px] sm:min-h-[420px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-line-strong bg-[var(--paper-2)] p-6 text-center transition data-[over=true]:border-gold data-[over=true]:bg-[#e9dfc9]"
    >
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          event.target.value = "";
        }}
      />
      {preview ? (
        <>
          <Image src={preview} alt={text.previewAlt} fill unoptimized className="object-contain p-3" />
          <span className="absolute right-3 bottom-3 rounded-full bg-ink px-3 py-1.5 text-[12.5px] font-medium text-paper">{text.change}</span>
        </>
      ) : (
        <>
          <span aria-hidden className="mb-4 text-[34px] leading-none text-gold">＋</span>
          <span className="text-[15px] text-ink">
            {text.drop} <span className="font-medium underline decoration-gold underline-offset-4">{text.choose}</span>
          </span>
          <span className="mt-2 font-tech text-[11px] tracking-[0.1em] text-ink-3 uppercase">{fillTemplate(text.types, { mb: AI_SETTINGS.photoMaxMb })}</span>
        </>
      )}
    </label>
  );
}
