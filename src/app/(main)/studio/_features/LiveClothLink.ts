import type { LiveCommand, LiveFabric, LiveFrame, LiveMessage, LivePart, LivePhase, LiveRequest, LiveThreads } from "@/types/live";

/** `onRecut`: the pattern was cut again in place (`recut`), so the parts drawn have changed. */
type Listener = { onReady: () => void; onPhase: (phase: LivePhase) => void; onFail: () => void; onRecut?: () => void };

/** The page's end of the live cloth: talks to its worker and holds the newest frame for the 3D view to draw. React only hears of changes of phase. */
export class LiveClothLink {
  parts: LivePart[] = [];
  threads: LiveThreads | null = null;
  frame: LiveFrame | null = null;
  /** The mannequin's points when its arms last moved. */
  body: Float32Array | null = null;
  private readonly worker = new Worker(new URL("./liveClothWorker.ts", import.meta.url), { type: "module" });

  constructor(readonly request: LiveRequest, { onReady, onPhase, onFail, onRecut }: Listener) {
    this.worker.onmessage = ({ data }: MessageEvent<LiveMessage>) => {
      if (data.type === "failed") { onFail(); return; }
      if (data.type === "ready") { this.parts = data.parts; this.threads = data.threads; if (this.frame) onRecut?.(); return; }
      const before = this.frame;
      this.frame = data;
      this.body = data.body ?? this.body;
      if (!before) onReady();
      if (before?.phase !== data.phase) onPhase(data.phase);
    };
    this.worker.onerror = onFail;
    this.tell({ type: "start", request });
  }

  changeFabric(fabric: LiveFabric) { this.tell({ type: "fabric", ...fabric }); }
  /** An edit in 2D, cut into the cloth while it keeps simulating. */
  recut(spec: LiveRequest["spec"]) { this.tell({ type: "recut", spec }); }
  grab(point: number) { this.tell({ type: "grab", point }); }
  drag(to: [number, number, number]) { this.tell({ type: "drag", to }); }
  /** Lets go; `pin` leaves the cloth pinned there. */
  release(pin = false) { this.tell({ type: "release", pin }); }
  unpin() { this.tell({ type: "unpin" }); }
  stop() { this.worker.terminate(); }

  private tell(command: LiveCommand) { this.worker.postMessage(command); }
}
