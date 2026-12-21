import type { SashWidth } from "@/types/style";

/** A sash's finished width (cm) by name (D-38, D-70): a tie, a broad sash, and a wide belt such as a deel's бүс. TODO(pattern-maker). */
export const SASH_WIDTHS_CM: Record<SashWidth, number> = { narrow: 4, medium: 8, wide: 14 };
