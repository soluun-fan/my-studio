import { FABRIC_TEXTURE_PX } from "@/lib/constants";
import type { FabricDye, FabricMipmaps, FabricWeave } from "@/types/fabric";
import { drawFabric } from "./drawFabric";
import { fabricMipmaps } from "./fabricMipmaps";

// Browser worker: draws a fabric's million yarn pixels off the page's main thread, which froze the 3D view for up to a
// second on the first use of a fabric, and its smaller versions with them.
self.onmessage = ({ data }: MessageEvent<{ id: number; weave: FabricWeave; dye: FabricDye }>) => {
  const { color, height, roughness } = drawFabric(data.weave, data.dye);
  const maps: FabricMipmaps = {
    color: fabricMipmaps(color, FABRIC_TEXTURE_PX, true),
    height: fabricMipmaps(height, FABRIC_TEXTURE_PX, false),
    roughness: fabricMipmaps(roughness, FABRIC_TEXTURE_PX, false),
  };
  self.postMessage({ id: data.id, maps }, { transfer: Object.values(maps).flat().map((level) => level.buffer) });
};
