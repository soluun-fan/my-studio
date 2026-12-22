import { readFileSync } from "node:fs";
import path from "node:path";
import { DrapeDiskCache } from "./DrapeDiskCache";

/** The most finished drapes (bytes of JSON) kept on disk; a tee is about 1.9 MB. */
const MOST_DISK_BYTES = 1024 * 1024 * 1024;

/** Next's id of this build: drapes of an older build (whatever its `DRAPE_CACHE_VERSION`) are never served. */
function buildId(): string {
  try {
    return readFileSync(path.join(process.cwd(), ".next", "BUILD_ID"), "utf8").trim();
  } catch {
    return "";
  }
}

/**
 * Finished drapes on disk (`DrapeDiskCache`), or null when off. `DRAPE_DISK_CACHE_DIR` names the folder and "off" turns it off. Unset or
 * empty, it is on in production only, in `.cache/drapes` in the project: in development the drape code changes between
 * restarts without its version raised, and tests drape with stand-in workers.
 */
function storedDrapesOf(): DrapeDiskCache | null {
  const folder = process.env.DRAPE_DISK_CACHE_DIR?.trim();
  if (folder === "off") return null;
  if (!folder && process.env.NODE_ENV !== "production") return null;
  return new DrapeDiskCache(path.resolve(folder || path.join(process.cwd(), ".cache", "drapes")), buildId(), MOST_DISK_BYTES);
}

export const storedDrapes = storedDrapesOf();
