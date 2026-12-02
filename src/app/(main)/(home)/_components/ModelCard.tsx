import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import type { StylePreset } from "@/types/pattern";
import PatternThumbnail from "./PatternThumbnail";

type ModelCardProps = {
  preset: StylePreset;
  text: { label: string; description: string };
  openLabel: string;
  patternText: Dictionary["pattern"];
};

export default function ModelCard({ preset, text, openLabel, patternText }: ModelCardProps) {
  return (
    <Link
      href={`/studio?model=${preset.slug}`}
      className="group flex flex-col rounded-lg border border-line bg-surface p-2 transition hover:border-line-strong hover:bg-surface-2"
    >
      <div className="cutting-mat aspect-[4/3] rounded-md p-3">
        <PatternThumbnail spec={preset.spec} label={text.label} labels={patternText} />
      </div>
      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <h3 className="text-[15px] font-semibold text-ink">{text.label}</h3>
        <p className="mt-1 flex-1 text-[13px] leading-relaxed text-ink-2">{text.description}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent">
          {openLabel}
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
