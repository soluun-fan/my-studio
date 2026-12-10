"use client";

import Image from "next/image";
import { useMemo } from "react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { DeelPieceLayout } from "@/lib/deel/sheet/deelPieceLayout";
import type { DeelDesign } from "@/types/deelPattern";
import type { Dictionary } from "@/types/i18n";
import { downloadSheetSvg } from "@/lib/deel/sheet/downloadSheetSvg";

type PieceLayoutPanelProps = { text: Dictionary["deelGenerator"]["pattern"]; download: string; layout: DeelPieceLayout; design: DeelDesign };

/** The deel's whole pieces, large, in the photo's colours, with what the photo changed and a 1:1 download. */
export default function PieceLayoutPanel({ text, download, layout, design }: PieceLayoutPanelProps) {
  const source = useMemo(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(layout.svg)}`, [layout.svg]);
  const fromPhoto = [
    design.hemFlare !== null ? fillTemplate(text.fromPhoto.flare, { cm: design.hemFlare }) : null,
    design.cuffBand ? text.fromPhoto.cuff : null,
    design.collar ? null : text.fromPhoto.noCollar,
  ].filter((line): line is string => line !== null);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[28px] leading-tight font-light text-ink">{text.layoutTitle}</h2>
        <button
          type="button"
          onClick={() => downloadSheetSvg(layout.svg, "deel-pieces.svg")}
          className="h-11 rounded-full bg-ink px-6 text-[14.5px] font-medium text-paper transition hover:bg-accent"
        >
          {download}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <p className="inline-block rounded-xl border border-gold bg-[#efe3c8] px-4 py-1.5 text-[13px] font-medium text-gold-ink">{text.pocBadge}</p>
        {fromPhoto.length > 0 && (
          <p className="text-[13.5px] text-ink-2">
            <span className="font-semibold text-ink">{text.fromPhotoTitle}:</span> {fromPhoto.join(" · ")}
          </p>
        )}
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white p-3 shadow-[0_1px_0_var(--line)] sm:p-5">
        <Image src={source} alt={text.layoutTitle} width={layout.width} height={layout.height} unoptimized className="mx-auto h-auto w-full" />
      </div>
    </section>
  );
}
