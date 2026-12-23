import type { FabricId } from "@/types/fabric";

export const fabricDescriptions = {
  jersey: "Soft and stretchy, with a matte knitted surface.", poplin: "Light, crisp cotton with a smooth plain weave.",
  linen: "Dry, textured fabric with more structured folds.", denim: "Twill that holds its shape and resists bending.",
  wool: "Soft, weighty folds with a fuzzy, matte finish.", silk: "Light and fluid, with fine folds and a soft lustre.",
  satin: "Fluid drape with a smooth, glossy surface.",
  ribKnit: "Ribbed knit that stretches a long way across and springs back: cuffs, bands, fitted tops.",
  interlock: "Double knit, smooth on both faces, firmer than jersey and does not curl.",
  fleece: "Knit brushed soft on the back: warm, thick and soft-folding.",
  mesh: "Open knit net, light and airy: sportswear and linings.",
  chiffon: "Sheer, very light and floaty, with a dry crepe touch.",
  georgette: "Sheer crepe, a little heavier than chiffon, with a grainy surface.",
  organza: "Sheer and crisp: holds puffs and stands away in stiff folds.",
  tulle: "Fine net: very light, gathered into volume.",
  charmeuse: "Liquid silk with a glossy face and a matte back.",
  brocade: "Jacquard silk with woven dragon medallions, a firm hand and a soft gleam (the хантааз cloth).",
  suiting: "Fine worsted wool: smooth, firm and clean in its folds.",
  denimHeavy: "Jeans-weight twill: stiff, heavy and slow to fold.",
  corduroy: "Cotton with soft raised ribs (wales) of cut pile.",
  velvet: "Short dense pile: deep colour, soft heavy folds.",
  suede: "Soft napped leather: supple, matt, heavy.",
  fauxLeather: "Polyurethane on a knit back: smooth, stiff, little give.",
} satisfies Record<FabricId, string>;
