import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { SizedLru } from "@/lib/cache/SizedLru";
import { drapeKeyOf } from "@/app/(main)/studio/_features/drapeKeyOf";
import type { DrapeRequest } from "@/types/drape";

const MB = 1024 * 1024;
const runs: string[] = [];
let failNext = false;

// Drapes at once; a jersey garment weighs its chest in MB, any other fabric a few bytes.
vi.mock("@/app/(main)/studio/_features/DrapeWorkerPool", () => ({
  DrapeWorkerPool: class {
    get free() { return 2; }
    async run(request: DrapeRequest) {
      const name = `${request.spec.measurements.chest}-${request.fabric}`;
      runs.push(name);
      if (failNext) { failNext = false; throw new Error("broke"); }
      return request.fabric === "jersey" ? "x".repeat(request.spec.measurements.chest * MB) : name;
    }
  },
}));

const request = (chest: number, fabric: DrapeRequest["fabric"] = "jersey"): DrapeRequest => ({
  spec: { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest } }, fabric, mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" },
});
const stay = () => new AbortController().signal;
const runsOf = (name: string) => runs.filter((run) => run === name).length;

describe("drape key", () => {
  it("is the same for the same request written in another key order", () => {
    const { spec, fabric, mannequin } = request(90);
    expect(drapeKeyOf({ mannequin, fabric, spec })).toBe(drapeKeyOf(request(90)));
  });

  it("differs when any field that decides the drape differs", () => {
    const base = request(90);
    const others: DrapeRequest[] = [
      request(91), request(90, "silk"), { ...base, tuning: { gsm: 200 } }, { ...base, quality: "fitting" }, { ...base, construction: "ruffle" },
      { ...base, mannequin: { ...base.mannequin, gender: "female" } }, { ...base, pieceFabrics: { front: "denim" } },
    ];
    const keys = new Set([base, ...others].map(drapeKeyOf));
    expect(keys.size).toBe(others.length + 1);
  });

  it("changes when the drape code's version is raised", async () => {
    vi.resetModules();
    vi.doMock("@/lib/constants", async (original) => ({ ...(await original<typeof import("@/lib/constants")>()), DRAPE_CACHE_VERSION: 999 }));
    const { drapeKeyOf: bumped } = await import("@/app/(main)/studio/_features/drapeKeyOf");
    expect(bumped(request(90))).not.toBe(drapeKeyOf(request(90)));
    vi.doUnmock("@/lib/constants");
  });
});

describe("drape service memory", () => {
  let getDrapedGarment: typeof import("@/app/(main)/studio/_features/getDrapedGarment").getDrapedGarment;
  beforeEach(async () => {
    runs.length = 0;
    failNext = false;
    vi.resetModules();
    ({ getDrapedGarment } = await import("@/app/(main)/studio/_features/getDrapedGarment"));
  });

  it("gives a repeat request the very same stored result without draping again", async () => {
    const first = await getDrapedGarment(request(1, "silk"), stay());
    const again = await getDrapedGarment(request(1, "silk"), stay());
    expect(again).toBe(first);
    expect(runsOf("1-silk")).toBe(1);
  });

  it("never keeps a failure", async () => {
    failNext = true;
    await expect(getDrapedGarment(request(1, "silk"), stay())).rejects.toThrow("broke");
    expect(await getDrapedGarment(request(1, "silk"), stay())).toBe("1-silk");
    expect(runsOf("1-silk")).toBe(2);
  });

  it("forgets the least recently asked for garment once the stored JSON passes 200 MB", async () => {
    await getDrapedGarment(request(70), stay());
    await getDrapedGarment(request(71), stay());
    await getDrapedGarment(request(72), stay());
    await getDrapedGarment(request(71), stay());
    expect(runsOf("71-jersey")).toBe(1);
    await getDrapedGarment(request(70), stay());
    expect(runsOf("70-jersey")).toBe(2);
  });
});

describe("browser memory (SizedLru)", () => {
  it("keeps texts, forgetting the least recently used past its entries or characters", () => {
    const memory = new SizedLru(2, 10);
    memory.set("a", "aaaa");
    memory.set("b", "bbbb");
    expect(memory.get("a")).toBe("aaaa");
    memory.set("c", "cc");
    expect([memory.get("a"), memory.get("b"), memory.get("c")]).toEqual(["aaaa", undefined, "cc"]);
    memory.set("d", "dddddddd");
    expect([memory.get("a"), memory.get("c"), memory.get("d")]).toEqual([undefined, "cc", "dddddddd"]);
    memory.set("e", "e".repeat(11));
    expect(memory.get("e")).toBeUndefined();
    expect(memory.size).toBe(2);
  });
});
