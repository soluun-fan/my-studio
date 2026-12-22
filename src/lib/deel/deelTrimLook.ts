/**
 * How a deel's trims are drawn on the 3D cloth (display only, never draped). `edgingCm`: the contrast edging (эмжээр) along every
 * free edge, wider than the 0.5 cm the bias strip shows on the face (DT11 p.110) so it reads at the viewer's distance.
 * `cuffCm`: a turned-back contrast cuff, the sleeve facing turned out, as deep as it is cut (DT9 p.27: 6–8 cm, D-74).
 * TODO(pattern-maker): check both against a made deel.
 */
export const DEEL_TRIM_LOOK = { edgingCm: 1, cuffCm: 7 } as const;
