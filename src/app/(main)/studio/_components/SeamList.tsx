import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { userSeamLengths } from "@/lib/sewing/userSeamLengths";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import type { SeamGroup } from "@/types/seamList";
import { useSeamList } from "../_features/useSeamList";
import SeamRow from "./SeamRow";

type SeamListProps = {
  spec: GarmentSpec; pattern: DraftedPattern;
  /** The seam picked in 2D (a seam sewn by hand, by id). */
  picked: string | null; onPick: (id: string | null) => void;
  seams: { unpickDrafted: (ids: string[]) => void; restoreDrafted: (ids: string[]) => void };
};

/** A seam an edit has put further than this (cm) off what the draft meant shows in the warning colour (C4). */
const OFF_WARN_CM = 0.3;
const cm = (value: number) => value.toFixed(1);

/**
 * The Object Browser's Sewing tab (C4/C5, CLO's sewing list): every drafted seam with both sides' lengths and what the draft meant
 * (eased in, gathered …), in the warning colour once an edit puts it off; unpick one, or sew it again. Then the seams sewn by hand.
 */
export default function SeamList({ spec, pattern, picked, onPick, seams }: SeamListProps) {
  const dictionary = useDictionary(), t = dictionary.seamList;
  const { groups, hasFailed } = useSeamList(spec);
  const removed = new Set(spec.seams?.removed ?? []);
  const labelOf = ({ name, place }: SeamGroup) => {
    const base = name === "bandJoin" && place.band ? `${t.names.bandJoin} (${t.bands[place.band]})` : t.names[name];
    const where = [place.part && t.places[place.part], place.side && t.places[place.side]].filter(Boolean).join(", ");
    return where ? `${base}, ${where}` : base;
  };
  const byHand = userSeamLengths(spec.seams?.added ?? [], pattern);
  return (
    <div className="space-y-2 px-2 py-2">
      <p className="px-2 text-[11px] leading-snug text-ink-3">{fillTemplate(t.intro, { tolerance: `${OFF_WARN_CM} ${dictionary.pattern.units.cm}` })}</p>
      {!groups && <p role="status" className="px-2 text-[12px] text-ink-2">{hasFailed ? t.failed : t.measuring}</p>}
      <ul className="space-y-0.5">
        {groups?.map((group) => {
          const isUnpicked = group.ids.every((id) => removed.has(id)), isOff = Math.abs(group.off) > OFF_WARN_CM;
          return (
            <SeamRow key={group.key} label={labelOf(group)} lengths={fillTemplate(t.lengths, { a: cm(group.a), b: cm(group.b) })}
              note={isUnpicked ? t.unpicked : isOff ? fillTemplate(t.off, { off: cm(group.off) }) : t.fits[group.fit]} isOff={isOff && !isUnpicked} isUnpicked={isUnpicked}
              action={isUnpicked ? { label: t.restore, run: () => seams.restoreDrafted(group.ids) } : { label: t.unpick, run: () => seams.unpickDrafted(group.ids) }} />
          );
        })}
        {byHand.map((seam, k) => (
          <SeamRow key={seam.id} label={fillTemplate(t.byHand, { n: String(k + 1) })} lengths={fillTemplate(t.lengths, { a: cm(seam.a), b: cm(seam.b) })}
            note={fillTemplate(t.difference, { d: cm(seam.a - seam.b) })} isOff={false} isPicked={picked === seam.id} onPick={() => onPick(picked === seam.id ? null : seam.id)} />
        ))}
      </ul>
    </div>
  );
}
