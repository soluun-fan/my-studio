"use client";

import { useMemo, useState, useTransition } from "react";
import { buildDeelPattern } from "@/lib/deel/buildDeelPattern";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";
import { deelGarmentPieces } from "@/lib/deel/deelGarmentPieces";
import { deelPieceLayout } from "@/lib/deel/sheet/deelPieceLayout";
import { deelPatternSheet } from "@/lib/deel/sheet/deelPatternSheet";
import type { DeelInput } from "@/types/deel";
import type { DeelColours, DeelDesign, DeelFit } from "@/types/deelPattern";
import type { Dictionary } from "@/types/i18n";
import { DEEL_FIELDS } from "./deelFields";
import { readDeelForm } from "./readDeelForm";
import type { DeelFieldError, DeelFieldKey, DeelFormValues } from "./readDeelForm";

export type DeelLook = { design: DeelDesign; colours: DeelColours };
export type DeelResult = NonNullable<ReturnType<typeof useDeelGenerator>["result"]>;

const NO_PHOTO: DeelLook = { design: { hemFlare: null, cuffBand: false, collar: true }, colours: { main: "#d8c9a8", accent: null } };

const EMPTY = Object.fromEntries(DEEL_FIELDS.map((field) => [field.key, ""])) as DeelFormValues;

/**
 * The generator's state: the typed measurements and fit, their errors, what the photo changes (flare, cuff, collar,
 * colours), and the drafted pattern with its true-size quarter sheet and piece layout (redrawn in the current
 * language). `canGenerate` once every required measurement is typed; `generating` while the pattern is drawn.
 */
export function useDeelGenerator(sheetText: Dictionary["deelSheet"]) {
  const [values, setValues] = useState<DeelFormValues>(EMPTY);
  const [fit, setFit] = useState<DeelFit>("regular");
  const [fitPicked, setFitPicked] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<DeelFieldKey, DeelFieldError>>>({});
  const [drafted, setDrafted] = useState<{ input: DeelInput; fit: DeelFit; heightCm: number } | null>(null);
  const [generating, startGenerating] = useTransition();
  const [look, setLook] = useState(NO_PHOTO);

  const result = useMemo(() => {
    if (!drafted) return null;
    const { pattern, draft } = buildDeelPattern(drafted.input, drafted.fit);
    const pieces = deelGarmentPieces(draft, look.design, pattern.allowances);
    const sheet = deelPatternSheet({ pattern, input: drafted.input, fit: drafted.fit, text: sheetText });
    return { input: drafted.input, heightCm: drafted.heightCm, pattern, draft, sheet, layout: deelPieceLayout(pieces, look.colours, sheetText.layout) };
  }, [drafted, look, sheetText]);

  const setValue = (key: DeelFieldKey, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const fillExample = () => {
    const { measurements, options } = DEEL_DEMO_INPUT;
    const example = { ...measurements, height: DEEL_PATTERN_SETTINGS.exampleHeight, napeToWaist: options.napeToWaist, waistToHip: options.waistToHip };
    setValues(Object.fromEntries(DEEL_FIELDS.map((field) => [field.key, String(example[field.key])])) as DeelFormValues);
    setErrors({});
  };

  const pickFit = (next: DeelFit) => {
    setFit(next);
    setFitPicked(true);
  };

  /** A fit suggested by the photo, used only while the user has not chosen one. */
  const suggestFit = (next: DeelFit | null) => {
    if (next && !fitPicked) setFit(next);
  };

  const generate = (): boolean => {
    const read = readDeelForm(values);
    setErrors(read.errors);
    if (!read.input || read.heightCm === null) return false;
    const input = read.input;
    const heightCm = read.heightCm;
    const hemFlare = look.design.hemFlare ?? input.options.hemFlare;
    startGenerating(() => setDrafted({ input: { ...input, options: { ...input.options, hemFlare } }, fit, heightCm }));
    return true;
  };

  const restart = () => {
    setDrafted(null);
    setLook(NO_PHOTO);
  };

  const canGenerate = DEEL_FIELDS.every((field) => !field.required || values[field.key].trim() !== "");

  return { canGenerate, generating, values, setValue, fillExample, fit, pickFit, suggestFit, look, setLook, errors, generate, result, restart };
}
