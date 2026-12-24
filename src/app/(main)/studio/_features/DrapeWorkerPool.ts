import { availableParallelism } from "node:os";
import type { Worker } from "node:worker_threads";
import { DrapeTooLongError } from "./DrapeTooLongError";

/** Workers at most, leaving the machine a couple of cores for everything else. */
const MOST_WORKERS = 4;
/**
 * An idle worker is kept this long (ms): a warm one drapes faster (it remembers the mannequin and the sewn garment, about 5 s of a
 * tee's drape), but holds memory. A minute lost them whenever someone paused to look (2026-12-24).
 */
const IDLE_MS = 10 * 60_000;
/**
 * A worker silent for this long (ms) is stuck and is replaced: a drape says now and then that it is still working (any message but its
 * answer, which is a string), so a long garment is not mistaken for a stuck one. Counted in checks, so the time a computer sleeps is not.
 */
const STUCK_MS = 120_000;
const CHECK_MS = 2_000;
/**
 * The longest (ms) a drape may work while it keeps saying it is still working: none (owner, 2026-12-23: the person waits as long as
 * they want and the garment is never taken away for taking long). A worker that goes silent is still replaced (`STUCK_MS`). A pool
 * may be given a limit of its own, past which the worker is ended with `DrapeTooLongError`. Counted in checks.
 */
const LONGEST_MS = Number.POSITIVE_INFINITY;

/** A few server threads that drape garments (or make mannequins), started when needed and closed after a minute without work. */
export class DrapeWorkerPool<Request> {
  readonly size = Math.max(2, Math.min(MOST_WORKERS, availableParallelism() - 2));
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
