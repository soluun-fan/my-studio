"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { EaseLevel, EaseLine } from "../_features/easeRows";
import { lengthValue } from "../_features/lengthValue";
import { useStudioSettings } from "../_features/useStudioSettings";

/** `draped`: the ease (cm) taped round the finished drape on the avatar, at the levels it was taped. */
type EaseTableProps = { rows: EaseLine[] | null; draped: Partial<Record<EaseLevel, number>>; onClose: () => void };

const cell = "px-2 py-1.5 text-right tabular-nums";

/** The ease table window (plan H3): body, garment and ease at each level, in the studio's units. Esc or the button closes it. */
export default function EaseTable({ rows, draped, onClose }: EaseTableProps) {
  const dictionary = useDictionary(), t = dictionary.studio3d.easeTable, { units } = useStudioSettings();
  const unit = dictionary.pattern.units[units], length = (cm: number) => lengthValue(cm, units);
  const signed = (cm: number) => `${cm >= 0 ? "+" : ""}${length(cm)}`;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return (
    <dialog ref={dialog} onClose={onClose} aria-label={t.title}
      className="m-auto w-[min(680px,94vw)] rounded-lg border border-line bg-surface p-5 text-[13px] text-ink backdrop:bg-black/50">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">{t.title}</h2>
        <button type="button" onClick={() => dialog.current?.close()} aria-label={t.close} className="rounded p-1 text-ink-3 hover:bg-surface-2 hover:text-ink">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <p className="mb-4 text-[12px] text-ink-3">{t.hint}</p>
      {!rows ? <p aria-live="polite">{t.measuring}</p> : (
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-line text-[11.5px] text-ink-3">
              <th scope="col" className="px-2 py-1.5 text-left font-medium">{t.level}</th>
              <th scope="col" className={`${cell} font-medium`}>{t.body} ({unit})</th>
              <th scope="col" className={`${cell} font-medium`}>{t.garment} ({unit})</th>
              <th scope="col" className={`${cell} font-medium`}>{t.ease} ({unit})</th>
              <th scope="col" className={`${cell} font-medium`}>{t.share}</th>
              <th scope="col" className={`${cell} font-medium`}>{t.draped} ({unit})</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.level} className="border-b border-line/60 last:border-0">
                <th scope="row" className="px-2 py-1.5 text-left font-medium">{t.levels[row.level]}</th>
                <td className={cell}>{length(row.body)}</td>
                <td className={cell}>{length(row.garment)}</td>
                <td className={`${cell} font-semibold ${row.ease < 0 ? "text-warn" : ""}`}>{signed(row.ease)}</td>
                <td className={cell}>{row.share >= 0 ? "+" : ""}{(row.share * 100).toFixed(0)}%</td>
                <td className={cell}>{draped[row.level] === undefined ? "–" : signed(draped[row.level]!)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </dialog>
  );
}
