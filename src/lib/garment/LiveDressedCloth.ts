import type { WornCloth } from "@/types/drape";
import type { LiveFabric, LiveFrame, LivePart, LivePhase, LiveRequest, LiveThreads } from "@/types/live";
import type { GarmentSpec } from "@/types/pattern";
import { dressedLastSplit } from "./dressedLastSplit";
import { joinWornCloth } from "./joinWornCloth";
import { LiveCloth } from "./LiveCloth";

/**
 * Live cloth for a garment with pieces dressed last (`dressedLastSplit`), as the server drapes it: the inner garment sewn and let
 * fall while you watch, then, once it rests, the dressed-last pieces sewn over its finished cloth (which they meet but do not move).
 * Its parts grow when they go on (`partsVersion`). The hand, pins and fabric act on the garment being draped.
 */
export class LiveDressedCloth {
  static readonly substep = LiveCloth.substep;
  partsVersion = 0;
  private inner: LiveCloth;
  private outer: LiveCloth | null = null;
  private innerFrame: LiveFrame | null = null;

  constructor(private request: LiveRequest, private split: { inner: GarmentSpec; outer: GarmentSpec }) {
    this.inner = new LiveCloth({ ...request, spec: split.inner });
  }

  get parts(): LivePart[] {
    if (!this.outer) return this.inner.parts;
    const shift = this.innerCount();
    return [...this.inner.parts, ...this.outer.parts.map((part) => ({ ...part, first: part.first + shift }))];
  }

  get threads(): LiveThreads {
    if (!this.outer) return this.inner.threads;
    const { a, b, seam } = this.inner.threads, over = this.outer.threads, shift = this.innerCount(), seams = Math.max(-1, ...seam) + 1;
    return { a: Uint32Array.from([...a, ...Array.from(over.a, (v) => v + shift)]), b: Uint32Array.from([...b, ...Array.from(over.b, (v) => v + shift)]), seam: Uint32Array.from([...seam, ...Array.from(over.seam, (s) => s + seams)]) };
  }

  get phase(): LivePhase {
    if (this.outer) return this.outer.phase;
    return this.inner.phase === "still" ? "falling" : this.inner.phase;
  }

  /** Moves the cloth on by one substep; the inner garment at rest, the dressed-last pieces go on. */
  step(): void {
    if (this.outer) return this.outer.step();
    this.inner.step();
    if (this.inner.phase === "still") this.dressOuter();
  }

  frame(): LiveFrame {
    if (!this.outer || !this.innerFrame) return this.inner.frame();
    const over = this.outer.frame(), under = this.innerFrame;
    const joined = (a: Float32Array, b: Float32Array) => { const all = new Float32Array(a.length + b.length); all.set(a); all.set(b, a.length); return all; };
    return { ...over, positions: joined(under.positions, over.positions), tightness: joined(under.tightness, over.tightness) };
  }

  /** The pattern edited in 2D: both garments start again, the inner one first. */
  recut(spec: GarmentSpec): void {
    this.split = dressedLastSplit(spec) ?? this.split;
    this.inner = new LiveCloth({ ...this.request, spec: this.split.inner });
    this.outer = null;
    this.innerFrame = null;
    this.partsVersion++;
  }

  changeFabric(fabric: LiveFabric): void { this.active().changeFabric(this.outer ? { ...fabric, trims: undefined } : fabric); }
  grab(point: number): void {
    if (!this.outer) return this.inner.grab(point);
    if (point >= this.innerCount()) this.outer.grab(point - this.innerCount());
  }
  drag(to: [number, number, number]): void { this.active().drag(to); }
  release(pin = false): void { this.active().release(pin); }
  clearPins(): void { this.active().clearPins(); }

  private active(): LiveCloth { return this.outer ?? this.inner; }
  private innerCount(): number { return this.innerFrame ? this.innerFrame.positions.length / 3 : 0; }

  /** The inner garment's cloth as it rests now, worn under the dressed-last pieces, which are then cut and sewn over it. */
  private dressOuter(): void {
    const frame = this.inner.frame();
    const triangles = this.inner.parts.flatMap((part) => part.index.map((local) => local + part.first));
    const worn: WornCloth = joinWornCloth(this.request.worn, "dressedLast", Float64Array.from(frame.positions), triangles);
    this.innerFrame = { ...frame, positions: frame.positions.slice(), tightness: frame.tightness.slice() };
    this.outer = new LiveCloth({ ...this.request, spec: this.split.outer, trims: undefined, carried: undefined, worn });
    this.partsVersion++;
  }
}
