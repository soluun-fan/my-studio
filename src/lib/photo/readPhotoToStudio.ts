import { lookForKind } from "@/lib/cloth/lookForKind";
import { readingToLook } from "@/lib/cloth/readingToLook";
import { DEFAULT_SPEC } from "@/lib/constants";
import { currentPhotoRun } from "@/lib/journey/currentPhotoRun";
import { detailsOfParts } from "@/lib/parts/detailsOfParts";
import { readPartsReview } from "@/lib/parts/readPartsReview";
import { withReadParts } from "@/lib/parts/withReadParts";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { withPlacedMotif } from "@/lib/prints/withPlacedMotif";
import { readingOfType } from "@/lib/pattern/readingOfType";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { undraftedDetailsOf } from "@/lib/pattern/undraftedDetailsOf";
import type { AiErrorCode, TeePhotoReading } from "@/types/ai";
import { decorationFrame } from "./decorationFrame";
import { detectPose } from "./detectPose";
import { fitFromWidth } from "./fitFromWidth";
import { kindFromPhoto } from "./kindFromPhoto";
import { hemOfReading } from "./hemOfReading";
import { keepStudioCrops } from "./keepStudioCrops";
import { keepStudioPhoto } from "./keepStudioPhoto";
import { keepStudioReview } from "./keepStudioReview";
import { loadClothesSegmenter } from "./loadClothesSegmenter";
import { photoColours } from "./photoColours";
import { photoCrops } from "./photoCrops";
import { photoDecorations } from "./photoDecorations";
import { photoGuides } from "./photoGuides";
import { photoMeasures } from "./photoMeasures";
import { photoReview } from "./photoReview";
import { postAiRequest } from "./postAiRequest";
import { scanPhoto } from "./scanPhoto";
import { splitReview } from "./splitReview";
import { withPhotoTrims } from "./withPhotoTrims";
import { lowerOfReading } from "./lowerOfReading";
import { withLowerHref } from "./withLowerHref";
import { withLowerReview } from "./withLowerReview";

/**
 * The studio link a photo opens, and whether the photo shows a garment Uran drafts (else the link is the closest tee, and
 * `vestHref` the same photo opened as a хантааз, offered in one click, D-98).
 */
export type PhotoToStudio = { ok: true; href: string; isDrafted: boolean; vestHref?: string } | { ok: false; code: AiErrorCode | "cancelled" };

/**
 * A garment photo read for the studio (home card and the studio's Open photo, plan P3): the server's reader names the style,
 * while this browser finds the person (pose), follows the hem and sleeve ends from the garment's colour and samples its colours.
 * The photo and what was read are kept in this tab's storage for the studio to show beside the garment.
 */
export async function readPhotoToStudio(picture: Blob, signal: AbortSignal): Promise<PhotoToStudio> {
  try {
    return await readPicture(picture, signal);
  } catch {
    return { ok: false, code: signal.aborted ? "cancelled" : "failed" };
  }
}

async function readPicture(picture: Blob, signal: AbortSignal): Promise<PhotoToStudio> {
  if (signal.aborted) return { ok: false, code: "cancelled" };
  const form = new FormData();
  form.append("photo", picture, "photo.jpg");
  // The person in the photo is found in this browser while the server reads the garment.
  const posing = detectPose(picture);
  // The clothes model is fetched meanwhile, so the first photo of a visit is measured with it too; a failed load is met in `scanPhoto`.
  loadClothesSegmenter().catch(() => undefined);
  const run = currentPhotoRun();
  const result = await postAiRequest<{ reading: TeePhotoReading; second?: TeePhotoReading | null }>(`/api/analyse-tee-photo${run ? `?run=${run}` : ""}`, form, signal);
  if (!result.ok) return result;
  // Every garment type opens as the nearest drafted garment (D-93): a shirt as the jacket with a shirt collar, a hoodie as the hooded tee.
  const read0 = result.data.reading, type = read0.garmentType, reading = readingOfType(read0), second = result.data.second ? readingOfType(result.data.second) : null;
  const [colours, isKept, found] = await Promise.all([photoColours(picture, reading.garmentBox), keepStudioPhoto(picture), posing]);
  const readKind = garmentKind(readingToSpec(reading, DEFAULT_SPEC));
  // The hem is followed from a clothes mask or the garment's colour; the AI's box, whose edges a small model places loosely, is the fallback.
  // A reader that could not single out one garment ("other") boxed the whole outfit: that box says nothing about a hem.
  const boxBottom = found && reading.garment !== "other" ? (reading.garmentBox.bottom / 1000) * found.height : undefined;
  const scan = found && (await scanPhoto(picture, found.pose, readKind, boxBottom));
  const hemY = found && scan ? hemOfReading(readKind, scan.hemY, (reading.garmentBox.bottom / 1000) * found.height, found.pose, found.height) : null;
  const seen = found && scan && photoMeasures(found.pose, hemY, scan.sleeveAt, found.height, scan.topY ?? null);
  // Where the hem and sleeves lie on the body overrule the reader's kind when they clearly disagree (a long tee read as a dress).
  const kind = seen ? kindFromPhoto(readKind, seen.hem, seen.sleeveAt) : readKind;
  const read = kind === readKind ? readingToSpec(reading, DEFAULT_SPEC) : readingToSpec({ ...reading, garment: kind }, DEFAULT_SPEC);
  // A dress opens with sleeves only when the reader saw them (D-57); else its measured sleeve was only used to tell it from a top.
  const isSleeveless = kind === "dress" && (!read.style.dressSleeve || read.style.neckline === "offShoulder");
  const measured = seen && (isSleeveless ? { ...seen, sleeveAt: null } : seen);
  // The garment's width on the body (clothes mask) settles the fit when the person faces the camera; else the AI's reading stays.
  const fit = measured && (!measured.quality || measured.quality.startsWith("hem_")) ? fitFromWidth(kind, scan.fitWidth ?? null, reading.fit.value) : null;
  // The sash and a deel's edgings in the colours measured at the waist and the collar; no knot buttons where the reader saw none.
  const spec = withPhotoTrims(withReadParts(fit ? { ...read, style: { ...read.style, fit } } : read, reading), reading, scan || null);
  const measures = measured && { ...measured, fit };
  const guides = found && scan && measures ? photoGuides(found, hemY, measures.sleeveAt) : null;
  if (signal.aborted) return { ok: false, code: "cancelled" };
  // The server read the photo twice: a choice the two readings disagree on is asked in the studio, not guessed (`splitReview`).
  const read3d = lookForKind(kind, readingToLook(reading, colours)), placed = reading.placedMotif?.value ?? "none";
  // A tile of the printed cloth and a badge cut from the photo itself, and a placed ornament's colour (D-79); "photo" needs its tile.
  const cut = found ? await photoCrops(picture, found.pose, { placed, wantsTile: read3d.print !== "plain", hemY }) : { crops: {}, motifHex: null };
  // Decorations seen on it, cut from the photo and found on the body (D-82); the body is kept so one can be boxed by hand too.
  const body = found && decorationFrame(found, kind === "skirt" || kind === "pants" ? (reading.garmentBox.top / 1000) * found.height : null, hemY);
  const decorations = body ? await photoDecorations(picture, body, reading.decorations ?? []) : [];
  keepStudioCrops(decorations.length ? { ...cut.crops, decorations } : cut.crops);
  const placedSpec = withPlacedMotif(spec, placed, cut.motifHex ?? read3d.printHex);
  const look = read3d.print === "photo" && !cut.crops.tile ? { ...read3d, print: "meander" as const } : read3d, other = second && { ...second, garment: reading.garment };
  const split = other && { spec: withPhotoTrims(readingToSpec({ ...other, garment: kind }, DEFAULT_SPEC), other, scan || null), look: lookForKind(kind, readingToLook(other, colours)) };
  // An edging the reader saw but whose colour the pixels could not find opens in the deel's own colour: it is asked about.
  const isTrimUnseen = reading.trimColour.value === "contrast" && !spec.prints?.pieces?.deelCollarEdging;
  const cuffDye = spec.prints?.pieces?.deelSleeveFacing ?? spec.prints?.pieces?.deelCuff, isCuffUnseen = reading.cuff.value === "contrast" && !cuffDye;
  const reviewed = {
    ...reading, garment: kind, ...(isTrimUnseen && { trimColour: { value: "none" as const, confidence: "low" as const, source: "guessed" as const } }),
    ...(isCuffUnseen && { cuff: { value: "plain" as const, confidence: "low" as const, source: "guessed" as const } }),
  };
  // What is worn below a top, put on under it in 3D in its measured colour (coverage audit item 1).
  const lower = lowerOfReading(reading, kind, scan ? scan.lowerHex : null);
  keepStudioReview({ ...(body && { body }), ...(type && { garmentType: type }), ...withLowerReview(splitReview(photoReview(reviewed, kind, measures, guides), { spec, look }, split), lower, reading), ...readPartsReview(reading.parts ?? [], spec.addedParts ?? []) });
  // A deel's cuffs seen in another colour are made (its sleeve facings turned out); a hoof cuff stays named as before.
  const details = kind === "deel" && cuffDye ? reading.details.filter((detail) => detail !== "cuffs") : reading.details;
  const href = withLowerHref(studioSpecHref(placedSpec, look, isKept, undraftedDetailsOf(kind, kind === "deel" && reading.deelSleeveEnd.value === "hoof_cuff" ? [...details, "cuffs"] : details, detailsOfParts(spec.addedParts)), measures), lower);
  // Only a photo of no garment, or one an older reader could not name, asks first: any clothing opens (D-93).
  if (type ? type !== "not_clothing" : read0.garment !== "other") return { ok: true, href, isDrafted: true };
  // The same photo opened as a хантааз, offered in one click (D-98).
  return { ok: true, href, isDrafted: false, vestHref: studioSpecHref(readingToSpec({ ...reading, garment: "vest" }, DEFAULT_SPEC), lookForKind("vest", look), isKept, []) };
}
