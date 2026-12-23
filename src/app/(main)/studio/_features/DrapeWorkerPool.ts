import { availableParallelism, totalmem } from "node:os";
import type { Worker } from "node:worker_threads";
import { DrapeTooLongError } from "./DrapeTooLongError";

/** Workers at most, leaving the machine a couple of cores for everything else. */
const MOST_WORKERS = 4;
/** Memory (bytes) a draping worker may take, and what the server itself keeps: a small host (Render's 512 MB–2 GB) runs one worker. */
const WORKER_BYTES = 700 * 2 ** 20, SERVER_BYTES = 600 * 2 ** 20;
/** Workers the machine has cores and memory for; `DRAPE_WORKERS` sets it outright. */
const poolSize = () => {
  const set = Number(process.env.DRAPE_WORKERS);
  if (Number.isInteger(set) && set > 0) return set;
  const byMemory = Math.floor((totalmem() - SERVER_BYTES) / WORKER_BYTES);
  return Math.max(1, Math.min(MOST_WORKERS, availableParallelism() - 2, byMemory));
};
/** An idle worker is kept this long (ms): a warm one drapes faster, but holds memory. */
const IDLE_MS = 60_000;
/**
 * A worker silent for this long (ms) is stuck and is replaced: a drape says now and then that it is still working (any message but its
 * answer, which is a string), so a long garment is not mistaken for a stuck one. Counted in checks, so the time a computer sleeps is not.
 */
const STUCK_MS = 120_000;
const CHECK_MS = 2_000;
/**
 * The longest (ms) a drape may work, however often it says it is still working: past it the worker is ended and the visitor told
 * to try a coarser quality, never left waiting (2026-12-20: one tee waited 18 min). Under the route's 300 s, so the answer arrives
 * before the host cuts it off. Counted in checks too.
 */
const LONGEST_MS = 270_000;

/** A few server threads that drape garments (or make mannequins), started when needed and closed after a minute without work. */
export class DrapeWorkerPool<Request> {
  readonly size = poolSize();
  private readonly idle: { worker: Worker; timer: NodeJS.Timeout }[] = [];
  private busy = 0;

  constructor(private readonly startWorker: () => Worker, private readonly longestMs = LONGEST_MS) {}

  get free() {
    return this.size - this.busy;
  }

  /** Runs one request on a free worker, which answers in JSON. Call only while `free` is above zero. `signal` stops it: the worker is ended. */
  async run(request: Request, signal?: AbortSignal): Promise<string> {
    const worker = this.take();
    this.busy++;
    // Only our own listeners are removed afterwards: the worker keeps its built-in ones, without which it goes deaf.
    const done = new AbortController();
    try {
      const answer = await new Promise<string>((resolve, reject) => {
        const onExit = () => reject(new Error("The drape worker stopped"));
        let silent = 0, working = 0;
        const timer = setInterval(() => {
          silent += CHECK_MS;
          working += CHECK_MS;
          if (silent >= STUCK_MS) reject(new Error("The drape worker is stuck"));
          else if (working >= this.longestMs) reject(new DrapeTooLongError());
        }, CHECK_MS);
        const onMessage = (message: unknown) => { if (typeof message === "string") resolve(message); else silent = 0; };
        const onAbort = () => reject(new Error("No longer wanted"));
        worker.on("message", onMessage).once("error", reject).once("exit", onExit);
        signal?.addEventListener("abort", onAbort, { once: true });
        if (signal?.aborted) onAbort();
        done.signal.addEventListener("abort", () => {
          clearInterval(timer);
          signal?.removeEventListener("abort", onAbort);
          worker.off("message", onMessage).off("error", reject).off("exit", onExit);
        });
        worker.postMessage(request);
      });
      done.abort();
      this.rest(worker);
      return answer;
    } catch (error) {
      done.abort();
      void worker.terminate();
      throw error;
    } finally {
      this.busy--;
    }
  }

  private take(): Worker {
    const rested = this.idle.pop();
    if (!rested) return this.startWorker();
    clearTimeout(rested.timer);
    rested.worker.ref();
    return rested.worker;
  }

  private rest(worker: Worker) {
    worker.unref();
    const timer = setTimeout(() => {
      this.idle.splice(this.idle.findIndex((rested) => rested.worker === worker), 1);
      void worker.terminate();
    }, IDLE_MS);
    timer.unref();
    this.idle.push({ worker, timer });
  }
}
