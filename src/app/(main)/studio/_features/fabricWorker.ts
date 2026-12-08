import type { FabricDye, FabricWeave } from "@/types/fabric";
import { drawFabric } from "./drawFabric";

// Browser worker: draws a fabric's million yarn pixels off the page's main thread, which froze the 3D view for up to a
// second on the first use of a fabric.
self.onmessage = ({ data }: MessageEvent<{ id: number; weave: FabricWeave; dye: FabricDye }>) => {
  const pixels = drawFabric(data.weave, data.dye);
  self.postMessage({ id: data.id, pixels }, { transfer: [pixels.color.buffer, pixels.height.buffer, pixels.roughness.buffer] });
};
