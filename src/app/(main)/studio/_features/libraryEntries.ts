import { DEFAULT_SPEC, GARMENT_KINDS, STYLE_PRESETS } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { DrapeRequest } from "@/types/drape";
import type { MannequinSettings } from "@/types/garment3d";
import type { Dictionary } from "@/types/i18n";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import type { LibraryItem } from "./libraryItemSchema";
import type { ProjectFile } from "./projectFileSchema";

export type LibraryTab = "garments" | "avatars" | "projects";

/**
 * A card: what loading it does, its name, what its thumbnail shows, and whether it is in use now.
 * `still`: a picture shipped in `public/library` (made once from the same drape, default colour), shown instead of draping
 * the thumbnail on every visit; only the visitor's own projects are drawn live.
 */
export type LibraryEntry = {
  id: string; item: LibraryItem; label: string; isCurrent: boolean;
  thumbnail: { request: DrapeRequest; colour: string; withGarment: boolean };
  still?: string;
};

type LibraryState = { spec: GarmentSpec; mannequin: MannequinSettings; colour: string; recent: ProjectFile[] };

/** Garments with no picture in `public/library` yet: their card drapes its own. TODO: make their pictures. */
const UNPICTURED: readonly GarmentKind[] = ["deel", "jacket", "vest"];

/**
 * The cards of one Library tab. Garments are draped in jersey on a standing body of the avatar's gender, so their thumbnails
 * do not change (and drape again) with every edit; only the colour follows the garment's.
 */
export function libraryEntries(tab: LibraryTab, state: LibraryState, t: Dictionary): LibraryEntry[] {
  const { mannequin, colour } = state;
  const stand: MannequinSettings = { kind: "body", gender: mannequin.gender, display: "full", pose: "relaxed" };
  const dressed = (spec: GarmentSpec) => ({ request: { spec, fabric: "jersey" as const, mannequin: stand }, colour, withGarment: true });
  const bare = (on: MannequinSettings) => ({ request: { spec: DEFAULT_SPEC, fabric: "jersey" as const, mannequin: on }, colour, withGarment: false });
  const still = <Entry extends { id: string }>(entry: Entry, byGender: boolean) => ({ ...entry, still: `/library/${entry.id}${byGender ? `-${mannequin.gender}` : ""}.png` });
  if (tab === "garments") return [
    ...GARMENT_KINDS.map((kind) => ({ id: `garment-${kind}`, item: { type: "garment" as const, garment: kind }, label: t.studio.customize.kinds[kind],
      isCurrent: garmentKind(state.spec) === kind, thumbnail: dressed(applyGarmentKind(DEFAULT_SPEC, kind)) })).map((entry) => (UNPICTURED.includes(entry.item.garment) ? entry : still(entry, true))),
    ...STYLE_PRESETS.map((preset) => ({ id: `preset-${preset.slug}`, item: { type: "preset" as const, slug: preset.slug }, label: t.studio.presets[preset.slug].label,
      isCurrent: false, thumbnail: dressed(preset.spec) })).map((entry) => still(entry, true)),
  ];
  if (tab === "avatars") return (["body", "form"] as const).flatMap((body) => (["female", "male"] as const).map((gender) => ({
    id: `avatar-${body}-${gender}`, item: { type: "avatar" as const, body, gender }, label: t.library.avatars[`${body}_${gender}`],
    isCurrent: mannequin.kind === body && mannequin.gender === gender,
    thumbnail: bare({ kind: body, gender, display: body === "body" ? "full" : "shoulders", pose: "relaxed" }),
  }))).map((entry) => still(entry, false));
  if (tab === "projects") return state.recent.map((project) => ({ id: `project-${project.name}`, item: { type: "project" as const, name: project.name }, label: project.name,
    isCurrent: false, thumbnail: { request: { spec: project.design.spec, fabric: project.fabrics.material, mannequin: project.avatar }, colour: project.design.fabricHex ?? colour, withGarment: true } }));
  return [];
}
