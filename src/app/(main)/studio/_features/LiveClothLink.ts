import type { FabricId, FabricTuning } from "@/types/fabric";
import type { LiveCommand, LiveFrame, LiveMessage, LivePart, LivePhase, LiveRequest, LiveThreads } from "@/types/live";

type Listener = { onReady: () => void; onPhase: (phase: LivePhase) => void; onFail: () => void };

/** The page's end of the live cloth: talks to its worker and holds the newest frame for the 3D view to draw. React only hears of changes of phase. */
export class LiveClothLink {
  parts: LivePart[] = [];
  threads: LiveThreads | null = null;
  frame: LiveFrame | null = null;
  /** The mannequin's points when its arms last moved. */
  body: Float32Array | null = null;
  private readonly worker = new Worker(new URL("./liveClothWorker.ts", import.meta.url), { type: "module" });

  constructor(readonly request: LiveRequest, { onReady, onPhase, onFail }: Listener) {
    this.worker.onmessage = ({ data }: MessageEvent<LiveMessage>) => {
      if (data.type === "failed") { onFail(); return; }
      if (data.type === "ready") { this.parts = data.parts; this.threads = data.threads; return; }
      const before = this.frame;
      this.frame = data;
      this.body = data.body ?? this.body;
      if (!before) onReady();
      if (before?.phase !== data.phase) onPhase(data.phase);
    };
    this.worker.onerror = onFail;
    this.tell({ type: "start", request });
  }

  changeFabric(fabric: FabricId, tuning?: FabricTuning) { this.tell({ type: "fabric", fabric, tuning }); }
  grab(point: number) { this.tell({ type: "grab", point }); }
  drag(to: [number, number, number]) { this.tell({ type: "drag", to }); }
  /** Lets go; `pin` leaves the cloth pinned there. */
  release(pin = false) { this.tell({ type: "release", pin }); }
  unpin() { this.tell({ type: "unpin" }); }
  stop() { this.worker.terminate(); }

  private tell(command: LiveCommand) { this.worker.postMessage(command); }
}
