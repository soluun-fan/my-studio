import { useContext } from "react";
import { sashPatternOf } from "@/lib/pattern/sashPatternOf";
import { withSashLook, type SashLook } from "@/lib/pattern/withSashLook";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { ClothLookContext } from "../_features/ClothLookContext";
import PillGroup from "./PillGroup";

const KINDS = ["sash", "plates", "leather", "cord", "corset"] as const;
const TIES = ["left", "right", "front", "back", "tucked"] as const;
const PATTERNS = ["plain", "brocade", "embroidered", "striped", "khee"] as const;

/**
 * How a dress's or deel's sash is worn (D-87): a wound cloth sash (бүс, the default), a silver-plated belt, a leather belt with its
 * buckle, a cord with tassels or a corset band; where a sash or cord is knotted, and the sash cloth's own surface. Each pick is one
 * change of the design (one undo step, saved with it); the width is the Sash pills above and the colour is in Parts & colours.
 */
export default function BeltLookSection() {
  const look = useContext(ClothLookContext), t = useDictionary().studio.customize;
  if (!look || !look.spec.style.hasSash) return null;
  const { beltKind, beltTie = "left" } = look.spec.style, kind = beltKind ?? "sash";
  const choose = (choice: SashLook) => look.setSpec((spec) => withSashLook(spec, choice));
  const isTied = kind === "sash" || kind === "cord";
  const ties = kind === "cord" ? TIES.filter((tie) => tie !== "tucked") : TIES;
  return (
    <div className="mt-3 space-y-3" data-belt-look="true">
      <PillGroup label={t.beltKind} value={kind} onChange={(value) => choose({ kind: value === "sash" ? null : value })}
        options={KINDS.map((value) => ({ value, label: t.beltKinds[value] }))} />
      {isTied && (
        <PillGroup label={t.beltTie} value={kind === "cord" && beltTie === "tucked" ? "left" : beltTie} onChange={(tie) => choose({ tie })}
          options={ties.map((value) => ({ value, label: t.beltTies[value] }))} />
      )}
      {kind === "sash" && (
        <PillGroup label={t.sashPattern} value={sashPatternOf(look.spec)} onChange={(pattern) => choose({ pattern })}
          options={PATTERNS.map((value) => ({ value, label: t.sashPatterns[value] }))} />
      )}
      <p className="text-[12px] text-ink-3">{t.beltLookHint}</p>
    </div>
  );
}
