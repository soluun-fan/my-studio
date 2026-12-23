"use client";

import { ImagePlus, X } from "lucide-react";
import { useState } from "react";

type PhotoDropAreaProps = {
  previewUrl: string | null;
  onFile: (file: File) => void;
  onRemove: () => void;
  /** `dropTouch`/`dropHintTouch`: the words on phones, where nothing is dragged or pasted with a keyboard. */
  text: { drop: string; dropHint: string; dropTouch: string; dropHintTouch: string; remove: string; previewAlt: string };
};

/** Dashed drop area: drag a picture in or click (tap) to choose one; shows the chosen picture with a remove button. */
export default function PhotoDropArea({ previewUrl, onFile, onRemove, text }: PhotoDropAreaProps) {
  const [isOver, setIsOver] = useState(false);
  const pick = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onFile(file);
  };

  if (previewUrl) {
    return (
      <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-lg border border-line bg-surface-2 max-md:h-36">
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview, not an optimisable asset */}
        <img src={previewUrl} alt={text.previewAlt} className="h-full w-full object-contain" />
        <button
          type="button"
          onClick={onRemove}
          aria-label={text.remove}
          title={text.remove}
          className="absolute top-2 right-2 rounded-full bg-surface p-1.5 text-ink shadow hover:bg-surface-3"
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        pick(event.dataTransfer.files);
      }}
      data-over={isOver}
      className="flex h-44 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed max-md:h-36 border-line-strong bg-surface-2/60 px-6 text-center transition hover:border-accent data-[over=true]:border-accent data-[over=true]:bg-accent-soft"
    >
      <ImagePlus aria-hidden className="mb-1 size-9 text-accent-strong max-md:size-8" />
      <span className="text-[15.5px] font-semibold text-ink max-md:hidden">{text.drop}</span>
      <span className="text-[15.5px] font-semibold text-ink md:hidden">{text.dropTouch}</span>
      <span className="max-w-sm text-[12.5px] leading-relaxed text-ink-2 max-md:hidden">{text.dropHint}</span>
      <span className="text-[12.5px] text-ink-2 md:hidden">{text.dropHintTouch}</span>
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => {
          pick(event.currentTarget.files);
          // Let the user retry the same file after a decode error.
          event.currentTarget.value = "";
        }}
      />
    </label>
  );
}
