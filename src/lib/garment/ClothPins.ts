import type { DrapeState } from "@/types/drape";

/** A handful of cloth pinned in place: its particles, what they weighed (inverse mass) and the one the pin is drawn at. */
type Pin = { particles: number[]; inverseMass: number[]; centre: number };

/**
 * Cloth pinned where a hand let go of it, as CLO's pins hold it: those points keep still whatever pulls on them, and the rest of the
 * garment hangs from them, until the pins are taken out.
 */
export class ClothPins {
  private pins: Pin[] = [];

  constructor(private readonly state: DrapeState) {}

  add(pin: Pin): void {
    this.pins.push(pin);
    for (const v of pin.particles) this.state.inverseMass[v] = 0;
  }

  /** Pins again after the cloth was remade (another fabric weighs differently): what each point weighs now is kept for later. */
  reapply(): void {
    for (const pin of this.pins) pin.inverseMass = pin.particles.map((v) => this.state.inverseMass[v]);
    for (const pin of this.pins) for (const v of pin.particles) this.state.inverseMass[v] = 0;
  }

  clear(): void {
    /** Last pinned first: a point under two pins gets back what it weighed before either. */
    for (const { particles, inverseMass } of [...this.pins].reverse()) particles.forEach((v, k) => { this.state.inverseMass[v] = inverseMass[k]; });
    this.pins = [];
  }

  /** Where each pin is drawn (world m, x y z per pin). */
  positions(): Float32Array {
    const p = this.state.positions;
    return Float32Array.from(this.pins.flatMap(({ centre }) => [p[centre * 3], p[centre * 3 + 1], p[centre * 3 + 2]]));
  }
}
