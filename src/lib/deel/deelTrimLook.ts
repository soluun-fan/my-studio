/**
 * How a deel's trims are drawn on the 3D cloth (display only, never draped). `edgingCm`: the contrast edging (эмжээр) along every
 * free edge, wider than the 0.5 cm the bias strip shows on the face (DT11 p.110) so it reads at the viewer's distance.
 * `bandCm`: a wide contrast band (D-77), the D-74 facing turned to the outside (DT9 p.27: 6–8 cm). `doubleLineCm`/`doubleGapCm`: two
 * lines (photo 4), each as wide as the first, the cloth showing between them (Uran's own; no source gives it).
 * `cuffCm`: a turned-back contrast cuff, the sleeve facing turned out, as deep as it is cut (DT9 p.27: 6–8 cm, D-74).
 * TODO(pattern-maker): check both against a made deel.
 */
export const DEEL_TRIM_LOOK = { edgingCm: 1, bandCm: 6, doubleLineCm: 0.6, doubleGapCm: 0.7, cuffCm: 7 } as const;
