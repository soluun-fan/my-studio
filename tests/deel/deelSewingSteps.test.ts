import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { DEFAULT_SPEC } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { GarmentSpec, PieceId, StyleOptions } from "@/types/pattern";

// D-94, docs/drafting/deel-sewing.md: DT11 p.112's order on every combination of the deel's trims.
const base = applyGarmentKind(DEFAULT_SPEC, "deel");
const combos = [false, true].flatMap((isContrast) => [undefined, "band", "double"].flatMap((width) => ["plain", "contrast", "pointed"].flatMap((cuff) =>
  [false, true].flatMap((hasKnots) => [false, true].map((hasSash) => ({ isContrast, width, cuff, hasKnots, hasSash }))))));
const specOf = ({ isContrast, width, cuff, hasKnots, hasSash }: (typeof combos)[number]): GarmentSpec => {
  const style: StyleOptions = { ...base.style, hasSash, deelTrimWidth: width as StyleOptions["deelTrimWidth"], deelCuff: cuff === "pointed" ? "pointed" : undefined, deelButtons: hasKnots ? undefined : "none" };
  const pieces = { ...(isContrast && { deelCollarEdging: { hex: "#aa2233" } }), ...(cuff === "contrast" && { deelSleeveFacing: { hex: "#2233aa" } }) };
  return { ...base, style, prints: { pieces } };
};
const LANGS = ["en", "mn"] as const;
const DEEL_PIECES = Object.keys(getDictionary("en").pattern.pieces).filter((id) => id.startsWith("deel") || id === "sash") as PieceId[];
/** A piece's name as the steps write it: its label before any bracket or dot; in Mongolian before a comma, less its last letter (case endings change it). */
const nameOf = (label: string, lang: (typeof LANGS)[number]) => (lang === "mn" ? label.split(/,? \(| ·|, /)[0].slice(0, -1) : label.split(/ \(| ·/)[0]);

describe("deel sewing steps", () => {
  it.each(combos)("%o: ordered, both languages, naming only pieces the pattern cuts", (combo) => {
    const spec = specOf(combo);
    const made = new Set(draftPattern(spec).pieces.map(({ id }) => id));
    const byLang = LANGS.map((lang) => buildSewingSteps(spec, getDictionary(lang).sewing, "halfFold"));
    expect(byLang[0].length).toBe(byLang[1].length);
    for (const [k, lang] of LANGS.entries()) {
      const text = getDictionary(lang).sewing.deelSteps, steps = byLang[k], titles = steps.map(({ title }) => title);
      for (const { title, detail } of steps) expect(title.length * detail.length).toBeGreaterThan(0);
      const sleeves = combo.cuff === "pointed" ? text.cuffs : combo.cuff === "contrast" || combo.width === "band" ? text.sleevesTurned : text.sleeves;
      const order = [text.prepare, text.collar, sleeves, text.sides, text.edges, text.collarOn, text.tack, ...(combo.hasKnots ? [text.knots] : [])];
      expect(titles).toEqual([...order.map(({ title }) => title), ...(combo.hasSash ? [getDictionary(lang).sewing.deelSash.title] : [])]);
      const labels = getDictionary(lang).pattern.pieces;
      const names = (ids: PieceId[]) => ids.map((id) => nameOf(labels[id], lang)).sort((a, b) => b.length - a.length);
      const present = names(DEEL_PIECES.filter((id) => made.has(id))), absent = names(DEEL_PIECES.filter((id) => !made.has(id)));
      for (const { detail } of steps) {
        const rest = present.reduce((left, name) => left.replaceAll(name, "·"), detail);
        for (const name of absent) expect(rest, `${lang}: ${name}`).not.toContain(name);
        if (lang === "en") expect(rest.match(/\b[A-Z]{3,}\b/g) ?? []).toEqual([]);
      }
      expect(steps.some(({ detail }) => detail.includes(text.notes.contrastEdging))).toBe(combo.isContrast);
      expect(steps.some(({ detail }) => detail.includes(text.notes.double))).toBe(combo.width === "double");
      expect(steps.some(({ detail }) => detail.includes(text.notes.band))).toBe(combo.width === "band");
      expect(steps.some(({ detail }) => detail.includes(text.notes.collarKnot))).toBe(combo.hasKnots);
      expect(steps.some(({ detail }) => /\{\w+\}/.test(detail))).toBe(false);
    }
  });

  it("the cuts the steps name exist: cuff pieces replace the sleeve edging, knots bring their strips", () => {
    const pointed = new Set(draftPattern(specOf({ isContrast: false, width: undefined, cuff: "pointed", hasKnots: false, hasSash: false })).pieces.map(({ id }) => id));
    expect([pointed.has("deelCuff"), pointed.has("deelSleeveEdging"), pointed.has("deelButtonStrip")]).toEqual([true, false, false]);
  });
});
