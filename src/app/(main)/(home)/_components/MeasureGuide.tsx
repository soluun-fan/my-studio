"use client";

import { useState } from "react";
import type { Dictionary } from "@/types/i18n";
import BodyGuide from "./BodyGuide";
import StatusChip from "./StatusChip";

type MeasureGuideProps = {
  text: Dictionary["homeFeatures"]["guide"];
  labels: Dictionary["homeStory"]["measure"]["fields"];
  hints: Dictionary["deelGenerator"]["measure"]["fields"];
  soon: string;
};

const ORDER = ["neck", "bust", "hip", "sleeve", "length"] as const;

export default function MeasureGuide({ text, labels, hints, soon }: MeasureGuideProps) {
  const [active, setActive] = useState<string | undefined>(undefined);

  return (
    <div className="grid gap-10 border-t border-line pt-14 md:grid-cols-[minmax(0,240px)_1fr] md:items-center">
      <div className="mx-auto h-[380px] w-full max-w-[220px]">
        <BodyGuide label={text.title} active={active} />
      </div>
      <div>
        <h3 className="font-display text-[34px] leading-tight text-ink">{text.title}</h3>
        <p className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-ink-2">{text.lead}</p>
        <ol className="mt-6 grid gap-x-8 sm:grid-cols-2">
          {ORDER.map((field, index) => (
            <li
              key={field}
              onPointerEnter={() => setActive(field)}
              onPointerLeave={() => setActive(undefined)}
              className="flex gap-4 border-b border-line py-4"
            >
              <span className="font-tech text-[12px] text-gold">{index + 1}</span>
              <span>
                <span className="block text-[15px] text-ink">{labels[field]}</span>
                <span className="mt-1 block text-[14px] leading-relaxed text-ink-3">{hints[field].hint}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-6 flex flex-wrap items-center gap-3 text-[14px] text-ink-2">
          {text.profiles}
          <StatusChip tone="soon">{soon}</StatusChip>
        </p>
      </div>
    </div>
  );
}
