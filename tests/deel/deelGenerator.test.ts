import { describe, expect, it } from "vitest";
import { deelTileGrid } from "@/app/(main)/deel/_features/deelTileGrid";
import { readDeelForm } from "@/app/(main)/deel/_features/readDeelForm";
import type { DeelFormValues } from "@/app/(main)/deel/_features/readDeelForm";
import { readingCoverage } from "@/app/(main)/deel/_features/readingCoverage";
import { suggestedFit } from "@/app/(main)/deel/_features/suggestedFit";
import type { DeelPhotoReading } from "@/types/ai";

const typed: DeelFormValues = { height: "165", length: "120", sleeve: "76", bust: "92", hip: "98", neck: "36", wrist: "", napeToWaist: "", waistToHip: "" };

const reading: DeelPhotoReading = {
  isDeel: true,
  style: "women_traditional",
  silhouette: "a_line",
  length: "ankle",
  collar: "stand",
  opening: "side_enger",
  closure: "knot_buttons",
  sleeves: "cut_in_one",
  cuff: "nudarga",
  waist: "fitted",
  decorations: ["piping", "none"],
  primaryColor: "#1f4e9c",
  summaryMn: "Энгэртэй дээл.",
  confidence: "high",
};

describe("deel generator form", () => {
  it("reads centimetres (comma decimals too) and fills empty options with the source's example", () => {
    const { input, errors } = readDeelForm({ ...typed, bust: "96,5" });
    expect(errors).toEqual({});
    expect(input?.measurements.bust).toBe(96.5);
    expect(input?.options.napeToWaist).toBe(42);
    expect(input?.options.waistToHip).toBe(23);
  });

  it("takes the neck's shown fallback when it is left empty, and the height for the mannequin", () => {
    const { input, heightCm } = readDeelForm({ ...typed, neck: "" });
    expect(input?.measurements.neck).toBe(36);
    expect(heightCm).toBe(165);
    expect(readDeelForm({ ...typed, height: "" }).errors).toEqual({ height: "notNumber" });
  });

  it("flags missing, non-numeric and out-of-range measurements and returns no input", () => {
    const { input, errors } = readDeelForm({ ...typed, length: "", neck: "abc", bust: "200", waistToHip: "40" });
    expect(input).toBeNull();
    expect(errors).toEqual({ length: "notNumber", neck: "notNumber", bust: "outOfRange", waistToHip: "outOfRange" });
  });
});

describe("photo reading → pattern", () => {
  it("separates what the OYU pattern covers from what the user must add", () => {
    const rows = Object.fromEntries(readingCoverage(reading).map((row) => [row.field, row.status]));
    expect(rows).toMatchObject({ style: "covered", collar: "covered", opening: "covered", sleeves: "covered", waist: "adjusted" });
    expect(rows).toMatchObject({ closure: "missing", cuff: "missing", decorations: "missing" });
    expect(readingCoverage({ ...reading, decorations: ["none"] }).some((row) => row.field === "decorations")).toBe(false);
    expect(readingCoverage({ ...reading, sleeves: "set_in" }).find((row) => row.field === "sleeves")?.status).toBe("missing");
  });

  it("suggests a fit only from what the photo shows", () => {
    expect(suggestedFit(reading)).toBe("slim");
    expect(suggestedFit({ ...reading, waist: "sash", silhouette: "loose" })).toBe("loose");
    expect(suggestedFit({ ...reading, waist: "sash", silhouette: "unclear" })).toBeNull();
    expect(suggestedFit(null)).toBeNull();
  });
});

describe("A4 tiles", () => {
  it("covers the sheet with 190 × 277 mm printable areas", () => {
    expect(deelTileGrid(908, 1361)).toEqual({ columns: 5, rows: 5, count: 25 });
    expect(deelTileGrid(190, 277).count).toBe(1);
  });
});
