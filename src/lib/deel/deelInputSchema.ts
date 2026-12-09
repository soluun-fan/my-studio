import { z } from "zod";

const cm = (min: number, max: number) => z.number().finite().min(min).max(max);

/** Allowed entries for the deel draft, in cm. Ranges keep the drawing meaningful (sleeve past the side, hem below the hip). */
export const deelInputSchema = z.object({
  measurements: z.object({
    length: cm(90, 160),
    sleeve: cm(50, 100),
    bust: cm(70, 150),
    hip: cm(70, 160),
    neck: cm(28, 48),
  }),
  options: z.object({
    fittedWaist: z.boolean(),
    napeToWaist: cm(30, 55),
    waistToHip: cm(15, 30),
    engerWidth: cm(11, 14.5),
  }),
});
