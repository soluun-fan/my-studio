import { tunedFabric } from "@/lib/cloth/tunedFabric";
import { clearTriangles } from "@/lib/drape/clearTriangles";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { elasticGrip } from "@/lib/drape/elasticGrip";
import { stepDrape } from "@/lib/drape/stepDrape";
import { bendArm } from "@/lib/mannequin/bendArm";
import { dressingForm } from "@/lib/mannequin/dressingForm";
import { mannequinOfMesh } from "@/lib/mannequin/mannequinOfMesh";
import type { DrapeMesh } from "@/types/drape";
import type { ArmRig } from "@/types/garment3d";
import type { GarmentFabrics } from "@/types/drape";
import type { LiveFabric, LiveFrame, LivePart, LivePhase, LiveRequest, LiveThreads } from "@/types/live";
import { carryCloth } from "./carryCloth";
import { ClothHand } from "./ClothHand";
import { ClothPins } from "./ClothPins";
import { layOutGarment } from "./layOutGarment";
import { pieceFabricSlots } from "./pieceFabricSlots";
import { livePartsOf } from "./livePartsOf";
import { liveView } from "./liveView";
import { pieceContactSlots } from "./pieceContactSlots";
import { prepareFall } from "./prepareFall";
import { seamOfThreads } from "./seamOfThreads";
import { sewingSteps } from "./sewingSteps";

/** Coarser and in longer steps than the server's finished garment, so it keeps up with the clock. */
const SPACING = 0.02;
const SUBSTEP = 1 / 360;
/** A coarse mesh lets the body through between its points: its triangles are checked too, every few substeps. */
const CLEAR_EVERY = 2;
/** Cloth rests once its points move less than this (m, on average) in this many substeps. The arms are in place well before `SETTLING` (s). */
const STILL = 0.0002;
const LOOK_EVERY = 90;
const SETTLING = 1.5;
/** Cloth carried over from an edited pattern starts this late (s) in the fall: the arms are already in their pose. */
const CARRIED_AT = 1;

/** A garment sewn and worn while you watch (the server's solver, a substep at a time), with a hand that can pull the cloth.
 * An edited pattern starts from the cloth before the edit (`carried`) and settles to its new shape. */
export class LiveCloth {
  static readonly substep = SUBSTEP;
  readonly parts: LivePart[];
  readonly threads: LiveThreads;
  phase: LivePhase = "sewing";
  private readonly laid: ReturnType<typeof layOutGarment>;
  private readonly sewing: ReturnType<typeof sewingSteps>;
  private loose: Float64Array;
  private fall: ReturnType<typeof prepareFall> | null = null;
  private fabric: GarmentFabrics;
  private hand: ClothHand | null = null;
  private pins: ClothPins | null = null;
  private lookedAt: Float64Array | null = null;
  private shownArms: ArmRig[] | null = null;
  private steps = 0;

  constructor(private readonly request: LiveRequest) {
    const { spec, wearer, body, relaxed, construction } = request;
    const mannequin = mannequinOfMesh(body);
    this.fabric = { main: tunedFabric(request.fabric, request.tuning), pieces: request.pieceFabrics, contacts: request.pieceContacts };
    this.laid = layOutGarment(spec, { ...dressingForm(wearer, mannequin, body === relaxed ? mannequin : mannequinOfMesh(relaxed)), worn: request.worn }, SPACING, construction);
    const { design, cut, arranged } = this.laid;
    this.sewing = sewingSteps(this.laid);
    this.loose = arranged;
    this.parts = livePartsOf(design, cut);
    this.threads = { ...cut.threads, seam: seamOfThreads(design, cut) };
    const carried = request.carried && carryCloth(request.carried, this.parts, cut.looseCount);
    if (carried) this.fallFrom(carried, CARRIED_AT);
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
  changeFabric({ fabric, tuning, pieceFabrics, pieceContacts }: LiveFabric): void {
    this.fabric = { main: tunedFabric(fabric, tuning), pieces: pieceFabrics, contacts: pieceContacts };
    if (!this.fall) return;
    this.letGo();
    const { mesh, state } = this.fall, { positions, previous, moved, elapsed } = state;
    Object.assign(mesh, { fabrics: undefined, cloth: undefined, contactLayers: pieceContactSlots(this.laid.design, this.laid.cut, pieceContacts) }, pieceFabricSlots(this.laid.design, this.laid.cut, this.fabric.main, pieceFabrics));
    Object.assign(state, createDrapeState(mesh, this.fabric.main), { positions, previous, moved, elapsed });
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

  /** The cloth as it is now; the mannequin's points too when its arms have moved since the last frame. */
  frame(): LiveFrame {
    const { cut, spread, mannequin } = this.laid;
    const view = this.fall ? liveView(cut, this.fall.state, this.fall.formAt(this.fall.state.elapsed).field) : { positions: Float32Array.from(this.loose), tightness: new Float32Array(cut.looseCount) };
    const arms = this.fall?.armsAt(this.fall.state.elapsed) ?? spread;
    const hasMoved = arms !== this.shownArms;
    this.shownArms = arms;
    const body = hasMoved ? Float32Array.from(mannequin.surface.positions) : null;
    if (body) arms.forEach((arm, k) => bendArm(mannequin.surface, mannequin.arms[k], arm, body));
    return { phase: this.phase, ...view, body, pins: this.pins?.positions() ?? new Float32Array(0) };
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
