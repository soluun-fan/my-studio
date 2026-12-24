"use client";

import { useState } from "react";
import { LONG_SLEEVE_MIN_CM } from "@/lib/constants";
import type { BodyProfile, GarmentKind, MeasurementKey, Measurements, Wearer, WizardField, WizardFieldId } from "@/types/pattern";
import { parseCentimetres } from "./parseCentimetres";
import { wizardFields } from "./wizardFields";

export type WizardStep = "wearer" | "body" | "lengths";
type WizardStart = { profile: BodyProfile | null; measurements: Measurements; kind: GarmentKind };
type WizardResult = { profile: BodyProfile; measurements: Measurements };

const STEPS: WizardStep[] = ["wearer", "body", "lengths"];

const startAnswers = (measurements: Measurements): Record<MeasurementKey, string> => ({
  chest: String(measurements.chest),
  waist: String(measurements.waist),
  hip: String(measurements.hip),
  length: String(measurements.length),
  sleeve: String(measurements.sleeve),
  shoulder: measurements.shoulder === undefined ? "" : String(measurements.shoulder),
});

const isValid = (field: WizardField, text: string) => {
  const value = parseCentimetres(text);
  return value !== null && value >= field.min && value <= field.max;
};

/**
 * The "who is it for, then measure" dialog: three steps (wearer → body girths → garment lengths). Answers stay text
 * until "Next", then each step is checked against the slider ranges. `activeId` is the question being answered,
 * so the figure can light up its line. The questions are the garment's (`kind`, D-105), read again on every render.
 */
export function useMeasureWizard({ profile, measurements, kind }: WizardStart, onFinish: (result: WizardResult) => void) {
  const [step, setStep] = useState<WizardStep>("wearer");
  const [wearer, setWearer] = useState<Wearer | null>(profile?.wearer ?? null);
  const [answers, setAnswers] = useState(() => startAnswers(measurements));
  const [showErrors, setShowErrors] = useState(false);
  const [focusedId, setFocusedId] = useState<WizardFieldId | null>(null);

  const isLongSleeve = measurements.sleeve >= LONG_SLEEVE_MIN_CM;
  const fields = step === "wearer" || !wearer ? [] : wizardFields(step, wearer, kind, isLongSleeve);
  const invalidIds = fields.filter((field) => !isValid(field, answers[field.key])).map((field) => field.id);
  const stepIndex = STEPS.indexOf(step);
  const activeId = fields.some((field) => field.id === focusedId) ? focusedId : (fields[0]?.id ?? null);

  const goTo = (next: WizardStep) => {
    setShowErrors(false);
    setFocusedId(null);
    setStep(next);
  };

  const next = () => {
    if (!wearer) return;
    if (invalidIds.length > 0) return setShowErrors(true);
    if (step !== "lengths") return goTo(STEPS[stepIndex + 1]);
    const value = (key: Exclude<MeasurementKey, "shoulder">) => parseCentimetres(answers[key]) ?? measurements[key];
    const shoulder = parseCentimetres(answers.shoulder) ?? measurements.shoulder;
    onFinish({
      profile: { wearer },
      measurements: { chest: value("chest"), waist: value("waist"), hip: value("hip"), length: value("length"), sleeve: value("sleeve"), ...(shoulder !== undefined && { shoulder }) },
    });
  };

  return {
    step,
    stepIndex,
    stepCount: STEPS.length,
    wearer,
    /** Picking a figure is the whole first step, so it moves straight on to the measurements. */
    chooseWearer: (chosen: Wearer) => {
      setWearer(chosen);
      goTo("body");
    },
    fields,
    answers,
    setAnswer: (key: MeasurementKey, text: string) => setAnswers((current) => ({ ...current, [key]: text })),
    activeId,
    focusField: setFocusedId,
    errorIds: showErrors ? invalidIds : [],
    canGoBack: stepIndex > 0,
    back: () => goTo(STEPS[Math.max(0, stepIndex - 1)]),
    next,
  };
}
