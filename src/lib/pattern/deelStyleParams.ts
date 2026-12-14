import type { DeelStyle } from "@/types/deelPattern";

/** A deel style as link parameters (read back by the studio's `readDeelStyleParams`): only what differs from the plain block. */
export function deelStyleParams(style: DeelStyle): Record<string, string> {
  const params: Record<string, string> = {};
  if (style.hemFlare !== null) params.flare = String(style.hemFlare);
  if (style.fitted) params.fitted = "1";
  if (style.cuffBand) params.cuff = "band";
  if (!style.collar) params.collar = "0";
  if (style.sash) params.sash = "1";
  if (style.length) params.length = style.length;
  if (style.trimHex) params.trim = style.trimHex;
  return params;
}
