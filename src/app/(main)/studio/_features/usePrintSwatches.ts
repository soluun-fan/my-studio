"use client";

import { useEffect, useState } from "react";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { FABRIC_TILE_MM } from "@/lib/constants";
import type { FabricDye, FabricPrint } from "@/types/fabric";
import { printShareAt } from "./printShareAt";

/** A swatch shows one repeat of the cloth, this many pixels wide. */
const PIXELS = 128;

function drawSwatch(print: FabricPrint, ground: number[], second: number[]): string {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = PIXELS;
  const context = canvas.getContext("2d");
  if (!context) return "";
  const image = context.createImageData(PIXELS, PIXELS), mmPerPixel = FABRIC_TILE_MM / PIXELS;
  for (let pixel = 0; pixel < PIXELS * PIXELS; pixel++) {
    const share = printShareAt(print, ((pixel % PIXELS) + 0.5) * mmPerPixel, (Math.floor(pixel / PIXELS) + 0.5) * mmPerPixel);
    for (let c = 0; c < 3; c++) image.data[pixel * 4 + c] = ground[c] + (second[c] - ground[c]) * share;
    image.data[pixel * 4 + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** A picture of every pattern in the chosen colours; null until drawn (there is no canvas on the server). */
export function usePrintSwatches({ hex, printHex }: FabricDye): Record<FabricPrint, string> | null {
  const [swatches, setSwatches] = useState<Record<FabricPrint, string> | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const [ground, second] = [hex, printHex].map((color) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)));
      setSwatches(Object.fromEntries(FABRIC_PRINTS.map((print) => [print, drawSwatch(print, ground, second)])) as Record<FabricPrint, string>);
    });
    return () => cancelAnimationFrame(frame);
  }, [hex, printHex]);
  return swatches;
}
