"use client";

import { useMemo, useState } from "react";
import { buildDeelPattern } from "@/lib/deel/buildDeelPattern";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelPatternSheet } from "@/lib/deel/sheet/deelPatternSheet";
import type { DeelInput } from "@/types/deel";
import type { DeelFit } from "@/types/deelPattern";
import type { Dictionary } from "@/types/i18n";
import { DEEL_FIELDS } from "./deelFields";
import { readDeelForm } from "./readDeelForm";
import type { DeelFieldError, DeelFieldKey, DeelFormValues } from "./readDeelForm";

const EMPTY = Object.fromEntries(DEEL_FIELDS.map((field) => [field.key, ""])) as DeelFormValues;

/**
 * The generator's state: the current step (0 photo, 1 measurements, 2 pattern, 3 print), the typed measurements and
 * fit, their errors, and the drafted pattern with its sheet (redrawn in the current language).
 */
export function useDeelGenerator(sheetText: Dictionary["deelSheet"]) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<DeelFormValues>(EMPTY);
  const [fit, setFit] = useState<DeelFit>("regular");
  const [fitPicked, setFitPicked] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<DeelFieldKey, DeelFieldError>>>({});
  const [drafted, setDrafted] = useState<{ input: DeelInput; fit: DeelFit } | null>(null);

  const result = useMemo(() => {
    if (!drafted) return null;
    const { pattern, draft } = buildDeelPattern(drafted.input, drafted.fit);
    return { pattern, draft, sheet: deelPatternSheet({ pattern, input: drafted.input, fit: drafted.fit, text: sheetText }) };
  }, [drafted, sheetText]);

  const setValue = (key: DeelFieldKey, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const fillExample = () => {
    const { measurements, options } = DEEL_DEMO_INPUT;
    const example = { ...measurements, napeToWaist: options.napeToWaist, waistToHip: options.waistToHip };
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
    if (!read.input) return false;
    setDrafted({ input: read.input, fit });
    setStep(2);
    return true;
  };

  const restart = () => {
    setDrafted(null);
    setStep(0);
  };

  return { step, setStep, values, setValue, fillExample, fit, pickFit, suggestFit, errors, generate, result, restart };
}
