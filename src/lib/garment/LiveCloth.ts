import { tunedFabric } from "@/lib/cloth/tunedFabric";
import { clearTriangles } from "@/lib/drape/clearTriangles";
import { elasticGrip } from "@/lib/drape/elasticGrip";
import { stepDrape } from "@/lib/drape/stepDrape";
import { dressingForm } from "@/lib/mannequin/dressingForm";
import { mannequinOfMesh } from "@/lib/mannequin/mannequinOfMesh";
import type { DrapeMesh } from "@/types/drape";
import type { ArmRig } from "@/types/garment3d";
import type { GarmentFabrics } from "@/types/drape";
import type { LiveFabric, LiveFrame, LivePart, LivePhase, LiveRequest, LiveStage, LiveThreads } from "@/types/live";
import { bentBody } from "./bentBody";
import { carryCloth } from "./carryCloth";
import { cutLiveGarment } from "./cutLiveGarment";
import { ClothHand } from "./ClothHand";
import { ClothPins } from "./ClothPins";
import { liveViewOf } from "./liveViewOf";
import { pieceDrapeState } from "./pieceDrapeState";
import { pieceSlots } from "./pieceSlots";
import { prepareFall } from "./prepareFall";

type LiveCut = ReturnType<typeof cutLiveGarment>;

/** Coarser and in longer steps than the server's finished garment, so it keeps up with the clock. */
const SUBSTEP = 1 / 360;
/** A coarse mesh lets the body through between its points: its triangles are checked too, every few substeps. */
const CLEAR_EVERY = 2;
/** Cloth rests once its points move less than this (m, on average) in this many substeps. The arms are in place well before `SETTLING` (s). */
const STILL = 0.0002;
const LOOK_EVERY = 90, SETTLING = 1.5;
/** Cloth carried over from an edited pattern starts this late (s) in the fall: the arms are already in their pose. */
const CARRIED_AT = 1;

/** A garment sewn and worn while you watch (the server's solver, a substep at a time), with a hand that can pull the cloth.
 * An edited pattern starts from the cloth before the edit (`carried`, or `recut` in place) and settles to its new shape. */
export class LiveCloth {
  static readonly substep = SUBSTEP;
  parts!: LivePart[]; threads!: LiveThreads; stages?: LiveStage[];
  phase: LivePhase = "sewing";
  private laid!: LiveCut["laid"]; private sewing!: LiveCut["sewing"]; private loose!: Float64Array;
  private readonly form: Parameters<typeof cutLiveGarment>[1];
  private fall: ReturnType<typeof prepareFall> | null = null;
  private fabric: GarmentFabrics;
  private hand: ClothHand | null = null; private pins: ClothPins | null = null;
  private lookedAt: Float64Array | null = null; private shownArms: ArmRig[] | null = null; private steps = 0;

  constructor(private request: LiveRequest) {
    const { wearer, body, relaxed } = request;
    const mannequin = mannequinOfMesh(body);
    this.fabric = { main: tunedFabric(request.fabric, request.tuning), pieces: request.pieceFabrics, contacts: request.pieceContacts, trims: request.trims };
    this.form = { ...dressingForm(wearer, mannequin, body === relaxed ? mannequin : mannequinOfMesh(relaxed)), worn: request.worn };
    this.cutOut(request.carried, CARRIED_AT);
  }

  /** The pattern edited in 2D, cut again while the cloth keeps simulating: carried over from where it hangs now, on the same form. */
  recut(spec: LiveRequest["spec"]): void {
    const hanging = this.fall ? { parts: this.parts, positions: this.view().positions } : undefined;
    const elapsed = Math.max(CARRIED_AT, this.fall?.state.elapsed ?? 0);
    this.letGo();
    Object.assign(this, { request: { ...this.request, spec }, fall: null, pins: null, phase: "sewing", steps: 0, lookedAt: null });
    this.cutOut(hanging, elapsed);
  }

  /** Moves the cloth on by one substep. */
  step(): void {
    if (this.phase === "still") return;
    if (!this.fall) {
      const next = this.sewing.next();
      if (!next.done) { this.loose = next.value.positions; return; }
      this.fallFrom(next.value, 0);
    }
    const { state, formAt } = this.fall!;
    this.hand?.pull(SUBSTEP);
    const form = formAt(state.elapsed);
    stepDrape(state, form, SUBSTEP);
    if (form.field && this.steps % CLEAR_EVERY === 0) clearTriangles(state, form.field);
    if (++this.steps % LOOK_EVERY === 0) this.look();
  }

  /** The same garment in other cloth (pieces too), from where it hangs now. */
  changeFabric({ fabric, tuning, pieceFabrics, pieceContacts, trims }: LiveFabric): void {
    this.fabric = { main: tunedFabric(fabric, tuning), pieces: pieceFabrics, contacts: pieceContacts, trims };
    if (!this.fall) return;
    this.letGo();
    const { mesh, state } = this.fall, { positions, previous, moved, elapsed } = state;
    Object.assign(mesh, pieceSlots(this.laid.design, this.laid.cut, this.fabric.main, pieceFabrics, pieceContacts));
    Object.assign(state, pieceDrapeState(mesh, this.fabric.main, this.laid.design, this.laid.cut, pieceContacts, positions, trims, this.laid.pattern), { positions, previous, moved, elapsed });
    this.pins?.reapply();
    this.steadyBands(mesh);
    this.wake();
  }

  /** Takes hold of the cloth at one of a frame's points. */
  grab(point: number): void {
    if (!this.fall) return;
    this.letGo();
    this.hand = new ClothHand(this.fall.state, this.laid.cut, point);
    this.wake();
  }

  drag(to: [number, number, number]): void { if (this.hand) this.hand.to = to; }
  /** Lets go of the cloth; `pin` leaves it pinned where the hand let go (CLO's pins). */
  release(pin = false): void {
    if (pin && this.hand) { this.pins?.add(this.hand.pin()); this.hand = null; }
    this.letGo(); this.wake();
  }

  clearPins(): void { this.pins?.clear(); this.wake(); }
  /** On to the garment's next assembly step at once, while it is sewn. */
  nextStage(): void { this.sewing.skip(); }

  /** The cloth as it is now; the mannequin's points too when its arms have moved since the last frame. */
  frame(): LiveFrame {
    const { spread, mannequin } = this.laid;
    const view = this.view();
    const arms = this.fall?.armsAt(this.fall.state.elapsed) ?? spread;
    const body = arms !== this.shownArms ? bentBody(mannequin, arms) : null;
    this.shownArms = arms;
    return { phase: this.phase, ...view, body, pins: this.pins?.positions() ?? new Float32Array(0), stage: this.fall ? undefined : this.sewing.stage };
  }

  private view() { return liveViewOf(this.laid.cut, this.fall, this.loose); }
  /** Cuts the request's pattern on the form; with cloth `carried` in, it falls from there (`elapsed` s into the fall), else it is sewn. */
  private cutOut(carried: LiveRequest["carried"], elapsed: number): void {
    Object.assign(this, cutLiveGarment(this.request, this.form));
    const cloth = carried && carryCloth(carried, this.parts, this.laid.cut.looseCount);
    if (cloth) this.fallFrom(cloth, elapsed);
  }

  /** Lets the sewn cloth fall from `loose`, `elapsed` (s) into the fall. */
  private fallFrom(loose: Float64Array, elapsed: number): void {
    this.loose = loose;
    this.fall = prepareFall(this.laid, loose, this.request.wearer, this.fabric);
    this.fall.state.elapsed = elapsed;
    this.pins = new ClothPins(this.fall.state);
    this.steadyBands(this.fall.mesh);
    this.phase = "falling";
  }

  private steadyBands(mesh: DrapeMesh): void { if (this.fall) this.fall.state.grip = elasticGrip(mesh, this.fall.state.grain, this.fall.state.inverseMass, SUBSTEP); }
  private letGo(): void { this.hand?.letGo(); this.hand = null; }
  private wake(): void { if (this.phase === "still") this.phase = "falling"; this.lookedAt = null; }

  private look(): void {
    const { positions, elapsed } = this.fall!.state, before = this.lookedAt;
    this.lookedAt = positions.slice();
    if (!before || this.hand || elapsed < SETTLING) return;
    const moved = Math.sqrt(positions.reduce((sum, value, i) => sum + (value - before[i]) ** 2, 0) / (positions.length / 3));
    if (moved < STILL) this.phase = "still";
  }
}
