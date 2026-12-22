/**
 * The blazer's book allowances (cm, D-68): ALD p.129 the body's hem 4 and the sleeve's 4.5, a sleeve vent 10 long and 2 wide on the
 * back seam; p.130 a lining ends 2 above the cloth's cut hem and takes a 2 cm pleat at centre back. `facingExtra`: p.129's "a little
 * extra" on the facing's outer edge (ours: 0.3, TODO(pattern-maker), more for thick cloth); `topCollarExtra`: about 0.5 on the top
 * collar's style line and neck edge (p.129).
 */
export const BLAZER_ALLOWANCE = { hem: 4, sleeveHem: 4.5, vent: { length: 10, width: 2 }, liningAboveHem: 2, pleat: 2, facingExtra: 0.3, topCollarExtra: 0.5 } as const;
