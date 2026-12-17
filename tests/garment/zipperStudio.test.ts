import { describe, expect, it } from "vitest";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { studioTrimsOf } from "@/app/(main)/studio/_features/studioTrimsOf";
import { withZippersClosed } from "@/lib/trims/withZippersClosed";
import { zipperOfSeam } from "@/lib/trims/zipperOfSeam";
import type { SavedButtons } from "@/types/buttons";
import { VIDEO_TOP } from "./videoTop";

// G2 zipper, studio side (ready-made trims): a seam sewn by hand becomes a zipper, zipped up; open / closed; what the drape gets.
describe("zipper from a seam", () => {
  const zipped = zipperOfSeam(VIDEO_TOP, "centreBack")!;
  const seam = VIDEO_TOP.seams!.added.find(({ id }) => id === "centreBack")!;

  it("takes the seam's two sides, zipped all the way up, and the seam goes", () => {
    expect(zipped.zippers).toEqual([{ id: "zipper-1", a: seam.a[0], b: seam.b[0], closed: 1 }]);
    expect(zipped.seams!.added.some(({ id }) => id === "centreBack")).toBe(false);
    expect(zipped.seams!.added.length).toBe(VIDEO_TOP.seams!.added.length - 1);
    expect(specSchema.safeParse(zipped).success).toBe(true);
  });

  it("numbers the next one on; refuses a seam that is not there or has more than one span a side", () => {
    expect(zipperOfSeam(zipped, "centreFront")!.zippers!.map(({ id }) => id)).toEqual(["zipper-1", "zipper-2"]);
    expect(zipperOfSeam(VIDEO_TOP, "nowhere")).toBeUndefined();
    const twoSpans = { ...VIDEO_TOP, seams: { added: [{ ...seam, a: [seam.a[0], seam.a[0]] }], removed: [] } };
    expect(zipperOfSeam(twoSpans, "centreBack")).toBeUndefined();
  });

  it("opens and zips up every zipper; a garment with none is left as it is", () => {
    expect(withZippersClosed(zipped, false).zippers![0].closed).toBe(0);
    expect(withZippersClosed(withZippersClosed(zipped, false), true).zippers![0].closed).toBe(1);
    expect(withZippersClosed(VIDEO_TOP, false)).toBe(VIDEO_TOP);
  });

  it("sends the drape only zippers zipped some of the way, beside buttoned buttons; nothing holding, nothing sent", () => {
    expect(studioTrimsOf(undefined, zipped.zippers)).toEqual({ zippers: zipped.zippers });
    expect(studioTrimsOf(undefined, withZippersClosed(zipped, false).zippers)).toBeUndefined();
    expect(studioTrimsOf(null, undefined)).toBeUndefined();
    const loose: SavedButtons = { kind: "round", buttons: [], holes: [] } as unknown as SavedButtons;
    expect(studioTrimsOf(loose, zipped.zippers)).toEqual({ zippers: zipped.zippers });
  });
});
