import type { BodiceBlockInput, DraftedBlock, DressFit } from "@/types/dress";
import { draftCloseBodice } from "./closeBodice/draftCloseBodice";
import { draftEasyBodice } from "./easyBodice/draftEasyBodice";

/** SPEC §7.3 fit presets: fitted → close fitting block (ALD p.16); semi-fitted and relaxed → easy block (p.18). */
export function draftBodiceBlock(fit: DressFit, m: BodiceBlockInput): DraftedBlock {
  if (fit === "fitted") return draftCloseBodice(m);
  return draftEasyBodice(m);
}
