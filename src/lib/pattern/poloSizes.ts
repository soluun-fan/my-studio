/**
 * A polo's sizes (cm). The opening at centre front and the placket come from ALDM ch.3 ref. 2 (`docs/drafting/mens-casual.md`):
 * the front gusset 10 deep × 3 wide, the placket piece 12 × 10 folded, here cut as two strips of 6 × 10 folded to 3, the over and
 * the under (D-49). The collar is ALD p.72 ref. 7 (`jersey-blocks.md`): as long as the whole neck, 4 × its finished fall deep,
 * folded in half lengthways. TODO(pattern-maker): the fall depth is ours.
 */
export const POLO_CM = { placketWidth: 3, placketDepth: 10, collarFall: 3.5 } as const;
