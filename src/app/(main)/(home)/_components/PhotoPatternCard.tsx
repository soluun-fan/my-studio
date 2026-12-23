"use client";

import Link from "next/link";
import { ArrowRight, LoaderCircle } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import { usePasteImage } from "../_features/usePasteImage";
import { usePhotoToPattern } from "../_features/usePhotoToPattern";
import ExampleChips from "./ExampleChips";
import PhotoDropArea from "./PhotoDropArea";
import PhotoTabs from "./PhotoTabs";

type PhotoPatternCardProps = { text: Dictionary["photo"]; examples: { href: string; label: string }[] };

const FIELD = "w-full rounded-lg border border-line-strong bg-surface px-4 text-[14px] text-ink outline-none placeholder:text-ink-3 focus:border-accent";

/**
 * The hero's card, the page's one main call to action: drop, choose or paste a tee photo, or describe it, then open the studio with
 * the drafted pattern. Dark glass on the hero (`.hero-card` tokens: neutral, no pink); its button is the hero's CTA (`data-cta`).
 */
export default function PhotoPatternCard({ text, examples }: PhotoPatternCardProps) {
  const card = usePhotoToPattern();
  const isBusy = card.status !== "idle";
  usePasteImage(card.choose, !isBusy);
  const errorText = card.error ? text.errors[card.error] : null;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void card.submit();
      }}
      className="uran hero-card space-y-3.5 rounded-2xl border border-white/12 bg-black/50 p-3.5 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:p-5"
    >
      <PhotoTabs tab={card.tab} onChange={card.switchTab} text={text.tabs} />

      {card.tab === "photo" && (
        <PhotoDropArea previewUrl={card.previewUrl} onFile={card.choose} onRemove={card.removePhoto} text={text} />
      )}
      {card.tab === "describe" && (
        <label className="block space-y-2">
          <span className="text-[13px] font-medium text-ink">{text.describeLabel}</span>
          <textarea
            rows={4}
            value={card.description}
            onChange={(event) => card.setDescription(event.target.value)}
            placeholder={text.describePlaceholder}
            className={`${FIELD} resize-none py-3`}
          />
        </label>
      )}

      <button
        type="submit"
        disabled={isBusy}
        data-cta="hero"
        className="flex h-13 w-full items-center justify-center gap-2 rounded-lg bg-ivory text-[12.5px] font-semibold tracking-[0.2em] text-ink-black uppercase shadow-[0_18px_50px_-14px_rgba(247,245,240,0.45)] transition hover:bg-white disabled:opacity-70 max-md:h-12"
      >
        {isBusy && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
        {card.status === "reading" ? text.reading : card.status === "opening" ? text.opening : text.submit}
      </button>

      {errorText && (
        <p role="alert" className="rounded-lg border border-bad/40 bg-bad/10 p-3 text-[13px] text-ink">
          {errorText}
        </p>
      )}
      {card.closestTeeHref && (
        <div role="status" className="space-y-2 rounded-lg border border-warn/30 bg-warn/10 p-3 text-[13px] text-ink">
          <p>{text.notTee}</p>
          <Link href={card.closestTeeHref} className="inline-flex items-center gap-1 font-semibold text-accent-strong hover:underline">
            {text.openAnyway}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      )}

      {card.vestHref && (
        <Link href={card.vestHref} className="inline-flex items-center gap-1 text-[13px] font-semibold text-accent-strong hover:underline">
          {text.openAsVest}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      )}

      <ExampleChips label={text.examples} examples={examples} />
    </form>
  );
}
