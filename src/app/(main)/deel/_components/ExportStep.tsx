"use client";

import { useState } from "react";
import type { DeelSheet } from "@/lib/deel/sheet/deelPatternSheet";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import { deelPrintHtml } from "../_features/deelPrintHtml";
import { deelTileGrid } from "../_features/deelTileGrid";
import { downloadSheetSvg } from "../_features/downloadSheetSvg";
import { openPrintPage } from "../_features/openPrintPage";

type ExportStepProps = { text: Dictionary["deelGenerator"]["export"]; sheetText: Dictionary["deelSheet"]; sheet: DeelSheet; onRestart: () => void };

const FILE = "deel-pattern";

/** Step 4: the SVG, a 1:1 PDF sheet and A4 tiles (both through the browser's "Save as PDF"). */
export default function ExportStep({ text, sheetText, sheet, onRestart }: ExportStepProps) {
  const [blocked, setBlocked] = useState(false);
  const tiles = deelTileGrid(sheet.width, sheet.height);
  const print = (mode: "full" | "tiles") => setBlocked(!openPrintPage(deelPrintHtml(sheet, mode, sheetText.title, sheetText)));
  const size = { width: (sheet.width / 10).toFixed(1), height: (sheet.height / 10).toFixed(1) };

  const options = [
    { label: text.tiled, hint: fillTemplate(text.tiledHint, { count: tiles.count }), run: () => print("tiles"), primary: true },
    { label: text.pdf, hint: fillTemplate(text.pdfHint, size), run: () => print("full"), primary: false },
    { label: text.svg, hint: `${size.width} × ${size.height} ${sheetText.unit} · SVG`, run: () => downloadSheetSvg(sheet.svg, `${FILE}.svg`), primary: false },
  ];

  return (
    <div className="max-w-[760px]">
      <h2 className="font-display text-[34px] leading-tight font-light text-ink">{text.title}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{text.lead}</p>
      <ul className="mt-6 grid gap-3">
        {options.map((option) => (
          <li key={option.label}>
            <button
              type="button"
              onClick={option.run}
              className={`flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-2xl border px-5 py-4 text-left transition ${option.primary ? "border-ink bg-ink text-paper hover:bg-accent" : "border-line-strong bg-[#fbf8f2] text-ink hover:border-ink"}`}
            >
              <span className="text-[15.5px] font-medium">{option.label}</span>
              <span className={`text-[13px] ${option.primary ? "text-paper/75" : "text-ink-3"}`}>{option.hint}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[13.5px] leading-relaxed text-ink-2">{text.printHint}</p>
      {blocked && (
        <p role="alert" className="mt-3 rounded-xl bg-accent-soft px-4 py-3 text-[14px] text-accent">
          {text.popupBlocked}
        </p>
      )}
      <button type="button" onClick={onRestart} className="mt-8 border-b border-ink-3 pb-0.5 text-[14px] text-ink-2 transition hover:border-gold hover:text-ink">
        {text.restart}
      </button>
    </div>
  );
}
