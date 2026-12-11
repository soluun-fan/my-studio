"use client";

import Link from "next/link";
import { LoaderCircle, Sparkles } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import { usePasteImage } from "../_features/usePasteImage";
import { useDeelPhoto } from "../_features/useDeelPhoto";
import DeelColourChips from "./DeelColourChips";
import PhotoDropArea from "./PhotoDropArea";
import UgalzScroll from "./UgalzScroll";

type DeelPhotoCardProps = { text: Dictionary["deelPhoto"] };

/** Drop a deel photo; the studio's deel opens in its colours, measurements first. */
export default function DeelPhotoCard({ text }: DeelPhotoCardProps) {
  const card = useDeelPhoto();
  const isBusy = card.status !== "idle";
  usePasteImage(card.choose, !isBusy);
  const errorText = card.error ? text.errors[card.error] : null;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void card.submit();
      }}
      className="relative space-y-4 rounded-[28px] border border-line bg-[color-mix(in_oklab,var(--paper)_70%,white)] p-5 shadow-[0_30px_60px_-40px_rgba(40,30,10,0.45)] sm:p-7"
    >
      <div className="flex items-center gap-3">
        <UgalzScroll className="w-10 shrink-0 text-gold" />
        <h3 className="font-display text-[28px] leading-tight text-ink">{text.title}</h3>
      </div>
      <p className="text-[14.5px] leading-relaxed text-ink-2">{text.lead}</p>
      <PhotoDropArea previewUrl={card.previewUrl} onFile={(file) => void card.choose(file)} onRemove={card.removePhoto} text={text} />
      <button
        type="submit"
        disabled={isBusy}
        className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-ink text-[16px] font-semibold text-paper transition hover:bg-accent disabled:opacity-70"
      >
        {isBusy ? <LoaderCircle aria-hidden className="size-5 animate-spin" /> : <Sparkles aria-hidden className="size-5 text-gold" />}
        {card.status === "reading" ? text.reading : card.status === "opening" ? text.opening : text.submit}
      </button>
      {errorText && (
        <p role="alert" className="rounded-lg border border-bad/30 bg-bad/5 p-3 text-[13px] text-ink">
          {errorText}
        </p>
      )}
      {card.notDeelHref && (
        <div role="status" className="space-y-2 rounded-lg border border-warn/30 bg-warn/10 p-3 text-[13px] text-ink">
          <p>{text.notDeel}</p>
          <Link href={card.notDeelHref} className="inline-flex items-center gap-1 font-semibold text-accent-strong hover:underline">
            {text.openAnyway} <span aria-hidden>→</span>
          </Link>
        </div>
      )}
      <DeelColourChips label={text.examples} names={text.colourways} />
      <p className="text-[12.5px] leading-relaxed text-ink-3">{text.note}</p>
    </form>
  );
}
