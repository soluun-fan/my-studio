"use client";

import { Trash2 } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GarmentSpec } from "@/types/pattern";
import { trimRemoval, type TrimTarget } from "../_features/trimRemoval";

/** The belts, ties and zips on the garment (D-64), each with a button that takes it out again (Undo brings it back). */
export default function AddedTrimsList({ spec }: { spec: GarmentSpec }) {
  const t = useDictionary().toolbox;
  const items: { key: string; name: string; target: TrimTarget }[] = [
    ...(spec.freePieces ?? []).flatMap((piece) => (piece.trim ? [{ key: piece.id, name: piece.name ?? piece.id, target: { piece: piece.id } }] : [])),
    ...(spec.zippers ?? []).map((zipper, k) => ({ key: zipper.id, name: t.zipperName.replace("{n}", String(k + 1)), target: { zipper: zipper.id } })),
  ];
  if (!items.length) return null;
  return (
    <section aria-label={t.addedList} className="rounded-lg border border-line p-3">
      <h3 className="text-sm font-semibold">{t.addedList}</h3>
      <ul className="mt-2 space-y-1">
        {items.map(({ key, name, target }) => (
          <li key={key} className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate">{name}</span>
            <button type="button" onClick={() => trimRemoval.remove(target)} aria-label={t.remove.replace("{name}", name)} title={t.remove.replace("{name}", name)}
              className="rounded-md p-1.5 text-ink-2 transition hover:bg-bad/10 hover:text-bad focus-visible:outline-2 focus-visible:outline-accent">
              <Trash2 className="size-3.5" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
