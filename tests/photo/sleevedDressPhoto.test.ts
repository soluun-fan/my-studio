import { afterEach, describe, expect, it, vi } from "vitest";
import { measuredSpec } from "@/app/(main)/studio/_features/measuredSpec";
import { photoChoice } from "@/app/(main)/studio/_features/photoChoice";
import { readSleeveParam } from "@/app/(main)/studio/_features/readSleeveParam";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { reviewChoices } from "@/app/(main)/studio/_features/reviewChoices";
import { DEFAULT_SPEC } from "@/lib/constants";
import { photoReview } from "@/lib/photo/photoReview";
import { postAiRequest } from "@/lib/photo/postAiRequest";
import { readPhotoToStudio } from "@/lib/photo/readPhotoToStudio";
import { scanPhoto } from "@/lib/photo/scanPhoto";
import type { SetStateAction } from "react";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";

const at = (x: number, y: number) => ({ x, y, visibility: 1 });
const pose = {
  shoulderL: at(160, 50), shoulderR: at(40, 50), elbowL: at(160, 150), elbowR: at(40, 150), wristL: at(160, 250), wristR: at(40, 250),
  hipL: at(130, 200), hipR: at(70, 200), kneeL: at(130, 300), kneeR: at(70, 300), ankleL: at(130, 400), ankleR: at(70, 400),
};
vi.mock("@/lib/photo/postAiRequest", () => ({ postAiRequest: vi.fn() }));
vi.mock("@/lib/photo/detectPose", () => ({ detectPose: vi.fn(async () => ({ pose, width: 200, height: 450 })) }));
vi.mock("@/lib/photo/scanPhoto", () => ({ scanPhoto: vi.fn() }));
vi.mock("@/lib/photo/photoColours", () => ({ photoColours: vi.fn(async () => null) }));
vi.mock("@/lib/photo/keepStudioPhoto", () => ({ keepStudioPhoto: vi.fn(async () => false) }));
vi.mock("@/lib/photo/keepStudioReview", () => ({ keepStudioReview: vi.fn() }));
vi.mock("@/lib/photo/loadClothesSegmenter", () => ({ loadClothesSegmenter: vi.fn(async () => null) }));
vi.mock("@/lib/journey/currentPhotoRun", () => ({ currentPhotoRun: () => null }));
afterEach(() => vi.clearAllMocks());

const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const READING: TeePhotoReading = {
  garment: "dress", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeve: seen("long"), sleeveStyle: seen("setIn"), bodyLength: seen("regular"),
  collar: seen("none"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), lengthClass: seen("medium"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"),
  fabric: seen("poplin"), clothKind: seen("woven"), clothWeight: seen("medium"), clothDrape: seen("stiff"), clothSheen: seen("matt"), clothStretch: seen("none"), clothSurface: seen("smooth"),
  print: seen("plain"), garmentBox: { left: 200, top: 150, right: 800, bottom: 800 }, details: [],
};

/** The photo read as `reading`, its hem at mid-calf and its sleeves measured to `sleeveAt`; then the garment the studio opens from the link. */
async function opened(reading: TeePhotoReading, sleeveAt: number) {
  vi.mocked(postAiRequest).mockResolvedValue({ ok: true, data: { reading } });
  vi.mocked(scanPhoto).mockResolvedValue({ hemY: 350, sleeveAt });
  const result = await readPhotoToStudio(new Blob(), new AbortController().signal);
  if (!result.ok) throw new Error(result.code);
  const params = Object.fromEntries(new URLSearchParams(result.href.split("?")[1]));
  const measuredAt = readSleeveParam(params);
  return { measuredAt, dressSleeve: measuredSpec(readSpecParams(params)!, null, measuredAt).style.dressSleeve };
}

describe("a photo of a dress with sleeves (D-57)", () => {
  it("opens sleeved, the sleeve as long as the photo measured it", async () => {
    expect(await opened(READING, 1.9)).toEqual({ measuredAt: 1.9, dressSleeve: "long" });
    expect(await opened({ ...READING, sleeve: seen("three_quarter") }, 1.5)).toEqual({ measuredAt: 1.5, dressSleeve: "threeQuarter" });
    // The measurement overrules the reader's name, both ways.
    expect((await opened(READING, 0.8)).dressSleeve).toBe("short");
    expect((await opened({ ...READING, sleeve: seen("short") }, 1.8)).dressSleeve).toBe("long");
  }, 30_000);

  it("stays sleeveless when no sleeves were seen, whatever the mask measured on the arm", async () => {
    expect(await opened({ ...READING, details: ["sleeveless"] }, 0.4)).toEqual({ measuredAt: null, dressSleeve: undefined });
    const guessed = { ...READING, sleeve: { value: "short" as const, confidence: "low" as const, source: "guessed" as const } };
    expect(await opened(guessed, 0.4)).toEqual({ measuredAt: null, dressSleeve: undefined });
    expect((await opened({ ...READING, neckline: seen("off_shoulder") }, 1.9)).measuredAt).toBeNull();
  });

  it("asks on the review card whether the dress has no, short, three-quarter (D-81) or long sleeves, and applies the answer", () => {
    expect(reviewChoices("sleeve", "dress", "long")).toEqual(["none", "short", "threeQuarter", "long"]);
    expect(reviewChoices("sleeve", "tee", 22)).toBeNull();
    let spec: GarmentSpec = { ...DEFAULT_SPEC, kind: "dress" };
    const setSpec = (next: SetStateAction<GarmentSpec>) => { spec = typeof next === "function" ? next(spec) : next; };
    photoChoice({ setSpec, setMaterial: vi.fn(), changeDye: vi.fn(), dyeHex: "#ffffff" })("sleeve", "long");
    expect(spec.style.dressSleeve).toBe("long");
    const rows = (reading: TeePhotoReading) => photoReview(reading, "dress", null).items.map(({ field }) => field);
    expect(rows(READING)).toContain("sleeve");
    expect(rows({ ...READING, neckline: seen("off_shoulder") })).not.toContain("sleeve");
  });

  it("offers no sleeve line to drag on a dress, whose sleeve is short or long", () => {
    const guides = { ladder: { shoulder: 0.1 }, arm: [], hemY: 0.8, sleeveAt: 1.5 };
    expect(photoReview(READING, "dress", null, guides).guides?.sleeveAt).toBeNull();
    expect(photoReview(READING, "tee", null, guides).guides?.sleeveAt).toBe(1.5);
  });
});
