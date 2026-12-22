import type { SewAlongStep } from "@/types/sewAlong";

const BODY = ["deelBack", "deelOuterFront", "deelInnerFront"];
const SLEEVES = ["deelSleeveOuter", "deelSleeveBackLeft", "deelSleeveInner", "deelSleeveBackRight"];

/**
 * The deel's sew-along, in the order it is shown: reorder, retime or reframe here. Each step's title and caption are in the
 * `sewAlong.steps` texts under its action (mn and en). Camera positions are metres, the mannequin's feet at y = 0, facing +z.
 */
export const SEW_ALONG_STEPS: SewAlongStep[] = [
  { action: "pieces", seconds: 6, focus: [], camera: { position: [1.25, 1.2, 2.75], target: [0.05, 0.95, 0] } },
  { action: "enger", seconds: 5, focus: ["deelOuterFront", "deelInnerFront"], camera: { position: [-1.2, 1.25, 2.3], target: [-0.05, 0.92, 0.05] } },
  { action: "sleeves", seconds: 5, focus: [...SLEEVES, ...BODY], camera: { position: [0.35, 1.35, 2.5], target: [0, 1.08, 0] } },
  { action: "sides", seconds: 6, focus: [...BODY, ...SLEEVES], camera: { position: [2.6, 1.2, 1.8], target: [0.05, 0.95, 0] } },
  { action: "collar", seconds: 4.5, focus: ["deelCollar"], camera: { position: [0.5, 1.58, 1.5], target: [0, 1.3, 0] } },
  { action: "piping", seconds: 6, focus: ["deelOuterFront", "deelInnerFront", "deelCollar"], camera: { position: [-0.25, 1.32, 1.45], target: [-0.05, 1.18, 0.05] } },
  { action: "finish", seconds: 5, focus: [], camera: { position: [0, 1.05, 3.0], target: [0, 0.9, 0] } },
];
