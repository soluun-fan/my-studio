import { z } from "zod";
import { DEEL_DEMO_INPUT } from "./deelDemoInput";

const cm = (min: number, max: number) => z.number().finite().min(min).max(max);
const { measurements: demo, options: demoOptions } = DEEL_DEMO_INPUT;

/**
 * Allowed entries for the deel draft, in cm. Ranges keep the drawing meaningful (sleeve past the side, hem below the hip); ease
 * and flare are the textbooks' ranges (DT9 p.25, DT11 p.97). Entries saved before the wrist, ease and flare existed get the demo's.
 */
export const deelInputSchema = z.object({
  measurements: z.object({
    length: cm(90, 160),
    sleeve: cm(50, 100),
    bust: cm(70, 150),
    hip: cm(70, 160),
    neck: cm(28, 48),
    wrist: cm(12, 26).default(demo.wrist),
  }),
  options: z.object({
    fittedWaist: z.boolean(),
    bodyEase: cm(3, 6).default(demoOptions.bodyEase),
    hemFlare: cm(6, 12).default(demoOptions.hemFlare),
    sleeveEase: cm(0, 5).default(demoOptions.sleeveEase),
    napeToWaist: cm(30, 55),
    waistToHip: cm(15, 30),
  }),
});
