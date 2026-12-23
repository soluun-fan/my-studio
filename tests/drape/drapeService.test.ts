import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import type { DrapeRequest } from "@/types/drape";
import type { StyleOptions } from "@/types/pattern";
import { drapeRequestSchema } from "@/app/(main)/studio/_features/drapeRequestSchema";

type Job = { request: DrapeRequest; finish: () => void; fail: () => void };
const jobs: Job[] = [];
const SIZE = 2;

vi.mock("@/app/(main)/studio/_features/DrapeWorkerPool", () => ({
  DrapeWorkerPool: class {
    private busy = 0;
    get free() { return SIZE - this.busy; }
    run(request: DrapeRequest) {
      this.busy++;
      return new Promise<string>((resolve, reject) => {
        jobs.push({ request, finish: () => { this.busy--; resolve(`${request.spec.measurements.chest}-${request.fabric}`); }, fail: () => { this.busy--; reject(new Error("stopped")); } });
      });
    }
  },
}));

const request = (chest: number, fabric: DrapeRequest["fabric"] = "jersey", display: "shoulders" | "none" = "shoulders"): DrapeRequest => ({
  spec: { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest } }, fabric, mannequin: { kind: "form", gender: "male", display, pose: "relaxed" },
});
const stay = () => new AbortController().signal;
const names = () => jobs.map((job) => `${job.request.spec.measurements.chest}-${job.request.fabric}`);

describe("drape service", () => {
  let getDrapedGarment: typeof import("@/app/(main)/studio/_features/getDrapedGarment").getDrapedGarment;
  beforeEach(async () => {
    jobs.length = 0;
    vi.resetModules();
    ({ getDrapedGarment } = await import("@/app/(main)/studio/_features/getDrapedGarment"));
  });

  it("drapes a garment once for everyone who asks, with the form shown or hidden", async () => {
    const answers = [getDrapedGarment(request(90), stay()), getDrapedGarment(request(90), stay()), getDrapedGarment(request(90, "jersey", "none"), stay())];
    expect(names()).toEqual(["90-jersey"]);
    jobs[0].finish();
    expect(await Promise.all(answers)).toEqual(["90-jersey", "90-jersey", "90-jersey"]);
  });

  it("drapes a tee of another sleeve style as another garment (2026-12-20: one sleeve style was served another's drape)", async () => {
    const puff: DrapeRequest = { ...request(90), spec: { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest: 90 }, style: { ...DEFAULT_SPEC.style, sleeveStyle: "puff" } } };
    void getDrapedGarment(request(90), stay());
    void getDrapedGarment(puff, stay());
    expect(jobs.map(({ request: { spec } }) => spec.style.sleeveStyle ?? "setIn")).toEqual(["setIn", "puff"]);
  });

  it("drapes a garment differing in any one style choice as another garment (the key is the whole request)", async () => {
    // Typed over every field: a new style choice fails the typecheck here until it has a value to try.
    const other: { [K in keyof Required<StyleOptions>]: StyleOptions[K] } = { fit: "oversized", neckline: "vneck", seamAllowance: 1.5, skirt: "flared", hasSash: true, sashWidth: "wide", sashFit: "loose", dressSleeve: "long", sleeveStyle: "puff", collar: "polo", closure: "zip", hem: "shirttail", hasSideSlits: true, hasPocket: true, hasCuffs: true, backZip: true, deelCuff: "pointed", deelButtons: "none", deelTrimWidth: "band", beltKind: "leather", beltTie: "right", legShape: "wide", jacketCut: "blazer" };
    for (const [field, value] of Object.entries(other)) {
      jobs.length = 0;
      vi.resetModules();
      ({ getDrapedGarment } = await import("@/app/(main)/studio/_features/getDrapedGarment"));
      void getDrapedGarment(request(90), stay());
      void getDrapedGarment({ ...request(90), spec: { ...request(90).spec, style: { ...DEFAULT_SPEC.style, [field]: value } } }, stay());
      expect(jobs.length, field).toBe(2);
    }
  });

  it("then drapes the other fabrics ahead, keeping a worker free, so choosing one is immediate", async () => {
    const first = getDrapedGarment(request(90), stay());
    jobs[0].finish();
    await first;
    await vi.waitFor(() => expect(jobs.length).toBe(2));
    for (let k = 1; k <= 6; k++) { await vi.waitFor(() => expect(jobs.length).toBe(k + 1)); jobs[k].finish(); }
    expect(new Set(names()).size).toBe(7);
    expect(await getDrapedGarment(request(90, "silk"), stay())).toBe("90-silk");
    expect(jobs.length).toBe(7);
  });

  it("drops a garment nobody waits for any more, and starts the newest choice first", async () => {
    void getDrapedGarment(request(90), stay());
    void getDrapedGarment(request(91), stay());
    const left = new AbortController();
    const dropped = getDrapedGarment(request(92), left.signal);
    void getDrapedGarment(request(93), stay());
    void getDrapedGarment(request(94), stay());
    left.abort();
    await expect(dropped).rejects.toThrow();
    jobs[0].finish();
    await vi.waitFor(() => expect(names()).toEqual(["90-jersey", "91-jersey", "94-jersey"]));
  });

  it("forgets a failed drape, so trying again works", async () => {
    const failed = getDrapedGarment(request(90), stay());
    jobs[0].fail();
    await expect(failed).rejects.toThrow("stopped");
    const again = getDrapedGarment(request(90), stay());
    jobs[1].finish();
    expect(await again).toBe("90-jersey");
  });

  it("turns visitors away when the queue is full instead of piling up work", async () => {
    for (let chest = 71; chest < 71 + SIZE + 24; chest++) void getDrapedGarment(request(chest), stay());
    expect(await getDrapedGarment(request(120), stay())).toBeNull();
  });

  it("only accepts the studio's own choices", () => {
    expect(drapeRequestSchema.safeParse(request(96)).success).toBe(true);
    expect(drapeRequestSchema.safeParse(request(1e9)).success).toBe(false);
    expect(drapeRequestSchema.safeParse({ ...request(96), fabric: "toString" }).success).toBe(false);
    expect(drapeRequestSchema.safeParse(null).success).toBe(false);
  });
});
