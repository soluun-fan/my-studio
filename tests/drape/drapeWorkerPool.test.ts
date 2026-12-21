import { Worker } from "node:worker_threads";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { DrapeTooLongError } from "@/app/(main)/studio/_features/DrapeTooLongError";
import { DrapeWorkerPool } from "@/app/(main)/studio/_features/DrapeWorkerPool";
import type { DrapeRequest } from "@/types/drape";

/** A real thread that answers with the fabric's name, and breaks on wool. */
const ECHO = `const { parentPort } = require("node:worker_threads");
parentPort.on("message", ({ fabric }) => { if (fabric === "wool") throw new Error("torn"); parentPort.postMessage(fabric); });`;
/** A thread that never answers but says every moment that it is still working. */
const BEATING = `const { parentPort } = require("node:worker_threads");
parentPort.on("message", () => setInterval(() => parentPort.postMessage({ isWorking: true }), 10));`;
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

  it("is not stuck while the drape says it is still working", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout"] });
    try {
      // No time limit here: only the stuck rule is under test.
      const pool = new DrapeWorkerPool<DrapeRequest>(() => new Worker(BEATING, { eval: true }), Infinity);
      let failure = "";
      const run = pool.run(request("silk")).catch((error: Error) => { failure = error.message; });
      // Five minutes of checks, each after the thread has had a real moment to say it is working.
      const moment = new Int32Array(new SharedArrayBuffer(4));
      for (let second = 0; second < 300; second += 2) {
        Atomics.wait(moment, 0, 0, 15);
        await new Promise((done) => setImmediate(done));
        vi.advanceTimersByTime(2_000);
      }
      expect(failure).toBe("");
      void run;
    } finally {
      vi.useRealTimers();
    }
  });

  it("ends a drape that works past the time limit, though it keeps saying it is working, and frees its place", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout"] });
    try {
      let ended = 0;
      const pool = new DrapeWorkerPool<DrapeRequest>(() => {
        const worker = new Worker(BEATING, { eval: true });
        worker.once("exit", () => ended++);
        return worker;
      }, 10_000);
      let failure: unknown = null;
      const run = pool.run(request("silk")).catch((error: unknown) => { failure = error; });
      const moment = new Int32Array(new SharedArrayBuffer(4));
      for (let second = 0; second < 8; second += 2) {
        Atomics.wait(moment, 0, 0, 15);
        await new Promise((done) => setImmediate(done));
        vi.advanceTimersByTime(2_000);
      }
      expect(failure).toBeNull();
      vi.advanceTimersByTime(2_000);
      await run;
      expect(failure).toBeInstanceOf(DrapeTooLongError);
      expect(pool.free).toBe(pool.size);
      vi.useRealTimers();
      await vi.waitFor(() => expect(ended).toBe(1));
    } finally {
      vi.useRealTimers();
    }
  });

  it("stops a drape nobody wants any more, and frees its place", async () => {
    let ended = 0;
    const pool = new DrapeWorkerPool<DrapeRequest>(() => {
      const worker = new Worker("require('node:worker_threads').parentPort.on('message', () => {});", { eval: true });
      worker.once("exit", () => ended++);
      return worker;
    });
    const stop = new AbortController();
    const run = pool.run(request("silk"), stop.signal);
    stop.abort();
    await expect(run).rejects.toThrow("No longer wanted");
    expect(pool.free).toBe(pool.size);
    await vi.waitFor(() => expect(ended).toBe(1));
  });
});
