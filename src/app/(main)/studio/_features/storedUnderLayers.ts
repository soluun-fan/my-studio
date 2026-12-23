import { readFileSync } from "node:fs";
import path from "node:path";
import { UnderLayerDiskCache } from "./UnderLayerDiskCache";

/** The most outfits' under-layers kept on disk; a tee's is about 3 MB. */
const MOST_FILES = 64;

/** Next's id of this build: layers draped by an older build are never used. */
function buildId(): string {
  try {
    return readFileSync(path.join(process.cwd(), ".next", "BUILD_ID"), "utf8").trim();
  } catch {
    return "";
  }
}

/**
 * Outfits' draped under-layers on disk (`UnderLayerDiskCache`, read by the drape worker), on and off as the finished drapes are
 * (`storedDrapes`): `DRAPE_DISK_CACHE_DIR` names the folder ("off" turns it off); unset, on in production only. Kept in its `under` folder.
 */
function storedUnderLayersOf(): UnderLayerDiskCache | null {
  const folder = process.env.DRAPE_DISK_CACHE_DIR?.trim();
  if (folder === "off") return null;
  if (!folder && process.env.NODE_ENV !== "production") return null;
  return new UnderLayerDiskCache(path.join(path.resolve(folder || path.join(process.cwd(), ".cache", "drapes")), "under"), buildId(), MOST_FILES);
}

export const storedUnderLayers = storedUnderLayersOf();
