import type { ClothPieceId } from "@/types/freePiece";
import type { Tack } from "@/types/layers";
import type { Point } from "@/types/pattern";

/** Where a tack starts: a point of a piece (cm, its flat frame) and where that point lies now (m, the drape's frame). */
/** `cut`: which cut of a piece cut twice was clicked (the part `key`, e.g. sleeveLeft); absent on a piece cut once. */
export type TackStart = { piece: ClothPieceId; at: Point; world: [number, number, number]; cut?: string };
type TackEnd = { piece: ClothPieceId; at: Point; cut?: string };
export type TackToolState = { isOn: boolean; start: TackStart | null };
/** Adds a finished tack to the piece it starts on (registered by that piece's Property Editor section). */
type TackWriter = { piece: ClothPieceId; add: (tack: Tack) => void };

/** A new tack holds fast. */
const FULL_STRENGTH = 1;

/**
 * The Tack tool (plan D8, CLO's Tack): on, a click on the cloth picks the tack's start, a second click on cloth (this piece or another)
 * its other end; the avatar or a pin where the start lies are chosen in the piece's panel. Shared by the 3D window, which is clicked,
 * the toolbar and menu, which turn it on, and the Property Editor, which keeps the tacks.
 */
class TackToolStore {
  private state: TackToolState = { isOn: false, start: null };
  private listeners = new Set<() => void>();
  private writer: TackWriter | null = null;
  readonly subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  readonly snapshot = () => this.state;
  private set(state: TackToolState) { this.state = state; this.listeners.forEach((listener) => listener()); }
  setOn(isOn: boolean) { this.set({ isOn, start: null }); }
  register(writer: TackWriter | null) { this.writer = writer; }
  /** A click on the cloth: the start, or (with a start) the other end on a piece. */
  clickCloth(end: TackEnd, world: [number, number, number]) {
    const { start } = this.state;
    if (!start) return this.set({ ...this.state, start: { ...end, world } });
    this.finish(end);
  }
  /** The other end on the avatar (held where it lies once sewn) or a pin where the start lies now. */
  finish(to: TackEnd | "avatar" | "pin") {
    const { start } = this.state;
    if (!start) return;
    const end: Tack["to"] = to === "avatar" ? { avatar: true } : to === "pin" ? { world: start.world } : to;
    if (this.writer?.piece === start.piece) this.writer.add({ at: start.at, ...(start.cut ? { cut: start.cut } : {}), to: end, strength: FULL_STRENGTH });
    this.set({ ...this.state, start: null });
  }
  cancel() { this.set({ ...this.state, start: null }); }
}

export const tackTool = new TackToolStore();
