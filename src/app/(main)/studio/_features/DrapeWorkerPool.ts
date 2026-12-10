import { availableParallelism } from "node:os";
import type { Worker } from "node:worker_threads";

/** Workers at most, leaving the machine a couple of cores for everything else. */
const MOST_WORKERS = 4;
/** An idle worker is kept this long (ms): a warm one drapes faster, but holds memory. */
const IDLE_MS = 60_000;
/**
 * A tee drapes in seconds, but an ankle-length deel takes about 90 s on an idle machine (settle ~50 s + refine ~37 s) and
 * passed 120 s under load, which failed it. A worker silent for this long (ms) is stuck and is replaced. Counted in checks,
 * so the time a computer sleeps is not.
 */
const STUCK_MS = 300_000;
const CHECK_MS = 2_000;

/** A few server threads that drape garments (or make mannequins), started when needed and closed after a minute without work. */
export class DrapeWorkerPool<Request> {
  readonly size = Math.max(2, Math.min(MOST_WORKERS, availableParallelism() - 2));
  private readonly idle: { worker: Worker; timer: NodeJS.Timeout }[] = [];
  private busy = 0;

  constructor(private readonly startWorker: () => Worker) {}

  get free() {
    return this.size - this.busy;
  }

  /** Runs one request on a free worker, which answers in JSON. Call only while `free` is above zero. */
  async run(request: Request): Promise<string> {
    const worker = this.take();
    this.busy++;
    // Only our own listeners are removed afterwards: the worker keeps its built-in ones, without which it goes deaf.
    const done = new AbortController();
    try {
      const answer = await new Promise<string>((resolve, reject) => {
        const onExit = () => reject(new Error("The drape worker stopped"));
        let silent = 0;
        const timer = setInterval(() => { silent += CHECK_MS; if (silent >= STUCK_MS) reject(new Error("The drape worker is stuck")); }, CHECK_MS);
        worker.once("message", resolve).once("error", reject).once("exit", onExit);
        done.signal.addEventListener("abort", () => {
          clearInterval(timer);
          worker.off("message", resolve).off("error", reject).off("exit", onExit);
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
