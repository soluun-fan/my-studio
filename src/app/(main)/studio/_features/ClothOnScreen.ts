import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import type { LiveClothLink } from "./LiveClothLink";

type Kept = { link: LiveClothLink; spec: GarmentSpec; mannequin: MannequinSettings };

/**
 * The live cloth a 3D window holds: the link on screen, and the last one that came to rest with what it was sewn for, which
 * Stop in the middle of sewing goes back to (2026-12-24). A link neither on screen nor kept is stopped.
 */
export class ClothOnScreen {
  shown: LiveClothLink | null = null;
  private kept: Kept | null = null;

  /** Puts `made` on screen (null: nothing); the link it replaces is stopped unless kept. */
  show(made: LiveClothLink | null): void {
    const old = this.shown;
    this.shown = made;
    this.letGo(old);
  }

  /** Halts the cloth on screen where it is, still drawn, once a new run will take its place; one kept to go back to stays live. */
  freeze(): void {
    if (this.shown !== this.kept?.link) this.shown?.stop();
  }

  /** `made` came to rest, sewn for `spec` on `mannequin`: the garment to go back to. */
  keep(made: LiveClothLink, spec: GarmentSpec, mannequin: MannequinSettings): void {
    const old = this.kept?.link;
    this.kept = { link: made, spec, mannequin };
    this.letGo(old);
  }

  /** The garment last at rest, and whether it was sewn for this spec on this mannequin (else for an earlier one). */
  keptFor(spec: GarmentSpec, mannequin: MannequinSettings): { link: LiveClothLink; isCurrent: boolean } | null {
    return this.kept && { link: this.kept.link, isCurrent: this.kept.spec === spec && this.kept.mannequin === mannequin };
  }

  /** Stops `link` unless it is on screen or kept. */
  letGo(link: LiveClothLink | null | undefined): void {
    if (link && link !== this.shown && link !== this.kept?.link) link.stop();
  }

  /** Stops every link held. */
  clear(): void {
    const held = [this.shown, this.kept?.link];
    this.shown = null;
    this.kept = null;
    for (const link of held) link?.stop();
  }
}
