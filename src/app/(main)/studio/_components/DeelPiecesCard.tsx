import { Download } from "lucide-react";
import Image from "next/image";
import { useMemo } from "react";
import { downloadSheetSvg } from "@/lib/deel/sheet/downloadSheetSvg";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { DeelInput } from "@/types/deel";
import { deelPieceSheet } from "../_features/deelPieceSheet";

type DeelPiecesCardProps = { input: DeelInput; colour: string; className: string; button: string };

/** The deel's whole cutting pieces beside its block, in the fabric's colour, with a true-size SVG download. */
export default function DeelPiecesCard({ input, colour, className, button }: DeelPiecesCardProps) {
  const dictionary = useDictionary();
  const text = dictionary.deel;
  const layout = useMemo(() => deelPieceSheet(input, colour, dictionary.deelSheet.layout), [input, colour, dictionary.deelSheet.layout]);
  const source = useMemo(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(layout.svg)}`, [layout.svg]);

  return (
    <section className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[14px] font-semibold text-ink">{text.piecesTitle}</h2>
        <button type="button" className={button} onClick={() => downloadSheetSvg(layout.svg, "uran-deel-pieces.svg")}>
          <Download className="size-3.5" aria-hidden />
          {text.download}
        </button>
      </div>
      <p className="mt-2 text-[12.5px] leading-relaxed text-ink-2">{text.piecesNote}</p>
      <div className="mt-3 rounded-lg border border-line bg-white p-2">
        <Image src={source} alt={text.piecesTitle} width={layout.width} height={layout.height} unoptimized className="mx-auto h-auto w-full" />
      </div>
    </section>
  );
}
