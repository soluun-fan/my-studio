import type { BodiceBlockInput } from "@/types/dress";

/** ALD p.13 standard women's chart, selected sizes (docs/drafting/measurements.md §2), in cm. */
export const ALD_STANDARD_CHART_CM: Record<string, BodiceBlockInput> = {
  size8: { bust: 80, backWidth: 32.4, chest: 30, shoulder: 11.75, neck: 35, dart: 5.8, napeToWaist: 40.2, armscyeDepth: 20.2, waistToHip: 20 },
  size12: { bust: 88, backWidth: 34.4, chest: 32.4, shoulder: 12.25, neck: 37, dart: 7, napeToWaist: 41, armscyeDepth: 21, waistToHip: 20.6 },
  size16: { bust: 96, backWidth: 36.4, chest: 34.8, shoulder: 12.75, neck: 39, dart: 8.2, napeToWaist: 41.8, armscyeDepth: 21.8, waistToHip: 21.2 },
  size20: { bust: 104, backWidth: 38.4, chest: 37.2, shoulder: 13.25, neck: 41, dart: 9.4, napeToWaist: 42.6, armscyeDepth: 22.6, waistToHip: 21.8 },
  size24: { bust: 116, backWidth: 41.2, chest: 40.8, shoulder: 13.9, neck: 43.8, dart: 10.6, napeToWaist: 43.4, armscyeDepth: 23.8, waistToHip: 22.4 },
};
