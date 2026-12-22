import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SPEC, STYLE_PRESETS } from "@/lib/constants";
import { withHeadOpening } from "@/lib/pattern/withHeadOpening";
import { DrapeDiskCache } from "@/app/(main)/studio/_features/DrapeDiskCache";
import { drapeKeyOf } from "@/app/(main)/studio/_features/drapeKeyOf";
import { drapeRequestSchema } from "@/app/(main)/studio/_features/drapeRequestSchema";
import { freshVisitRequests } from "@/app/(main)/studio/_features/freshVisitRequests";
import { studioTrimsOf } from "@/app/(main)/studio/_features/studioTrimsOf";
import { DISPLAY_FIGURES } from "@/app/(main)/studio/_features/displayFigures";
import type { DrapeRequest } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";

type Job = { name: string; isStopped: boolean; finish: () => void };
const jobs: Job[] = [];
const disk = { cache: null as DrapeDiskCache | null };
/** Each restart's service has its own pool; jobs of an earlier one (its drapes ahead) are not counted. */
const now = { service: 0 };
const nameOf = (request: DrapeRequest) => `${request.spec.measurements.chest}-${request.fabric}`;

vi.mock("@/app/(main)/studio/_features/storedDrapes", () => ({ get storedDrapes() { return disk.cache; } }));
// Two workers that drape when told to (`finish`) and stop when the drape is no longer wanted.
vi.mock("@/app/(main)/studio/_features/DrapeWorkerPool", () => ({
  DrapeWorkerPool: class {
    private busy = 0;
    private readonly service = now.service;
    get free() { return 2 - this.busy; }
    run(request: DrapeRequest, signal?: AbortSignal) {
      this.busy++;
      return new Promise<string>((resolve, reject) => {
        const job: Job = { name: nameOf(request), isStopped: false, finish: () => { if (job.isStopped) return; Object.assign(job, { done: true }); this.busy--; resolve(`draped ${job.name}`); } };
        signal?.addEventListener("abort", () => { job.isStopped = true; this.busy--; reject(new Error("No longer wanted")); }, { once: true });
        if (this.service === now.service) jobs.push(job);
      });
    }
  },
}));

const request = (chest: number, fabric: DrapeRequest["fabric"] = "jersey"): DrapeRequest => ({
  spec: { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest } }, fabric, mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" },
});
const stay = () => new AbortController().signal;
const live = () => jobs.filter((job) => !job.isStopped && !("done" in job));
type Service = typeof import("@/app/(main)/studio/_features/getDrapedGarment");
const restart = async () => { vi.resetModules(); now.service++; return (await import("@/app/(main)/studio/_features/getDrapedGarment")) as Service; };

/** The first request the studio sends for `design`, built as the browser builds it (`useStudioState`, `useClothSpec`, `useStudioDrape`, `useDrapedGarment`) and read as the route reads it. */
function clientRequest(design: GarmentSpec) {
  const spec = JSON.parse(JSON.stringify({ ...withHeadOpening(design, "jersey"), graphics: undefined, prints: undefined }));
  const trims = JSON.parse(JSON.stringify(studioTrimsOf(spec.zippers) ?? null)) ?? undefined;
  const mannequin = { kind: "body", gender: "female", display: "full", pose: "relaxed", ...DISPLAY_FIGURES.female };
  const fitting = { spec, fabric: "jersey", tuning: undefined, pieceFabrics: undefined, pieceContacts: undefined, mannequin, construction: undefined, under: undefined, outfit: undefined, quality: undefined, ...(trims ? { trims } : {}) };
  return drapeRequestSchema.parse(JSON.parse(JSON.stringify(fitting)));
}

describe("drapes on disk in the drape service", () => {
  beforeEach(() => { jobs.length = 0; disk.cache = new DrapeDiskCache(mkdtempSync(path.join(tmpdir(), "drapes-")), "b", 1e9); });

  it("serves the very same bytes after a restart without draping again", async () => {
    let service = await restart();
    const first = service.getDrapedGarment(request(90), stay());
    await vi.waitFor(() => expect(jobs).toHaveLength(1));
    jobs[0].finish();
    const fresh = await first;
    await vi.waitFor(async () => expect(await disk.cache!.read(drapeKeyOf(request(90)))).toBe(fresh));
    service = await restart();
    jobs.length = 0;
    expect(await service.getDrapedGarment(request(90), stay())).toBe(fresh);
    expect(jobs.filter((job) => job.name === "90-jersey")).toHaveLength(0);
  });

  it("drapes as before when the disk fails", async () => {
    const blocked = path.join(mkdtempSync(path.join(tmpdir(), "drapes-")), "a-file");
    writeFileSync(blocked, "");
    disk.cache = new DrapeDiskCache(blocked, "b", 1e9);
    const service = await restart();
    const answer = service.getDrapedGarment(request(91), stay());
    await vi.waitFor(() => expect(jobs.map((job) => job.name)).toContain("91-jersey"));
    jobs.find((job) => job.name === "91-jersey")?.finish();
    expect(await answer).toBe("draped 91-jersey");
  });
});

describe("warm-up", () => {
  beforeEach(() => { jobs.length = 0; disk.cache = null; });

  it("asks for the first garment under the very key the studio's first request has, then the Library's presets", () => {
    const warm = freshVisitRequests().map(drapeKeyOf);
    expect(warm[0]).toBe(drapeKeyOf(clientRequest(DEFAULT_SPEC)));
    for (const preset of STYLE_PRESETS) expect(warm).toContain(drapeKeyOf(clientRequest(preset.spec)));
    expect(new Set(warm).size).toBe(warm.length);
  });

  it("gives way to a visitor, then finishes", async () => {
    const service = await restart();
    const { warmDrapes } = await import("@/app/(main)/studio/_features/warmDrapes");
    const warming = warmDrapes([request(80)], 0);
    await vi.waitFor(() => expect(live().map((job) => job.name)).toEqual(["80-jersey"]));
    const visitor = service.getDrapedGarment(request(95), stay());
    // The warm drape is stopped at once; only the visitor's runs, with no drape ahead beside it.
    await vi.waitFor(() => expect(live().map((job) => job.name)).toEqual(["95-jersey"]));
    expect(jobs[0].isStopped).toBe(true);
    live()[0].finish();
    expect(await visitor).toBe("draped 95-jersey");
    // Then the ahead drapes (the visitor's other fabrics, the warm garment) run one at a time until the warm-up is done.
    let isDone = false;
    void warming.then(() => { isDone = true; });
    while (!isDone) {
      await new Promise((resolve) => setTimeout(resolve, 1));
      expect(live().length).toBeLessThanOrEqual(1);
      live()[0]?.finish();
    }
    expect(await warming).toBe(1);
    expect(jobs.filter((job) => job.name === "80-jersey" && "done" in job)).toHaveLength(1);
  });

  it("leaves a garment already on disk", async () => {
    disk.cache = new DrapeDiskCache(mkdtempSync(path.join(tmpdir(), "drapes-")), "b", 1e9);
    await disk.cache.write(drapeKeyOf(request(81)), "kept");
    await restart();
    const { warmDrapes } = await import("@/app/(main)/studio/_features/warmDrapes");
    expect(await warmDrapes([request(81)], 0)).toBe(0);
    expect(jobs).toHaveLength(0);
  });
});
