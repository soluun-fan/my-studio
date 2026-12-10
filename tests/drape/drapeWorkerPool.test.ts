import { Worker } from "node:worker_threads";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { DrapeWorkerPool } from "@/app/(main)/studio/_features/DrapeWorkerPool";
import type { DrapeRequest } from "@/types/drape";

/** A real thread that answers with the fabric's name, and breaks on wool. */
const ECHO = `const { parentPort } = require("node:worker_threads");
parentPort.on("message", ({ fabric }) => { if (fabric === "wool") throw new Error("torn"); parentPort.postMessage(fabric); });`;
const request = (fabric: DrapeRequest["fabric"]): DrapeRequest => ({ spec: DEFAULT_SPEC, fabric, mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } });

describe("drape worker pool", () => {
  it("uses the same thread again for garment after garment", async () => {
    let started = 0;
    const pool = new DrapeWorkerPool<DrapeRequest>(() => { started++; return new Worker(ECHO, { eval: true }); });
    for (const fabric of ["jersey", "silk", "denim", "linen"] as const) expect(await pool.run(request(fabric))).toBe(fabric);
    expect(started).toBe(1);
    expect(pool.free).toBe(pool.size);
  });

  it("replaces a thread that broke", async () => {
    const pool = new DrapeWorkerPool<DrapeRequest>(() => new Worker(ECHO, { eval: true }));
    await expect(pool.run(request("wool"))).rejects.toThrow("torn");
    expect(pool.free).toBe(pool.size);
    expect(await pool.run(request("silk"))).toBe("silk");
  });

  it("gives up on a thread that stays silent, but not because the computer slept meanwhile", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout", "Date"] });
    try {
      const pool = new DrapeWorkerPool<DrapeRequest>(() => new Worker("require('node:worker_threads').parentPort.on('message', () => {});", { eval: true }));
      let failure = "";
      const run = pool.run(request("silk")).catch((error: Error) => { failure = error.message; });
      // Asleep for an hour: the clock jumps and whatever timer was due rings once.
      vi.setSystemTime(Date.now() + 3_600_000);
      vi.advanceTimersToNextTimer();
      await Promise.resolve();
      expect(failure).toBe("");
      vi.advanceTimersByTime(120_000);
      await run;
      expect(failure).toContain("stuck");
    } finally {
      vi.useRealTimers();
    }
  });
});
