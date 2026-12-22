import { createHash, randomUUID } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DRAPE_CACHE_VERSION } from "@/lib/constants";
import type { WornCloth } from "@/types/drape";
import type { UnderLayers, UnderLayerStore } from "@/types/outfit";

/** Raised whenever what a file holds changes shape. */
const FORMAT = 1;
const hashOf = (text: string) => createHash("sha256").update(text).digest("hex");
/** A build's own folder (as `DrapeDiskCache`): the first 16 hex characters of its stamp's hash. Only folders named so are cleared. */
const BUILD_FOLDER = /^[0-9a-f]{16}$/;
type Kept = { layers: UnderLayers["layers"]; worn: (Omit<WornCloth, "positions" | "triangles"> & { positions: string; triangles: string }) | null };
/** A typed array's bytes as base64, and back: every double exactly, negative zero too (JSON numbers would lose it). */
const bytesOf = (values: Float64Array | Uint32Array) => Buffer.from(values.buffer, values.byteOffset, values.byteLength).toString("base64");
const copyOf = (text: string) => { const bytes = Buffer.from(text, "base64"); return new Uint8Array(bytes).buffer; };

/**
 * An outfit's draped under-layers kept on disk (`UnderLayerStore`), read and written by the drape worker itself (it waits on nothing
 * else): one file per key, written whole (a temporary file, then renamed), touched on every read, at most `mostFiles` kept, the least
 * recently used deleted first. The worn cloth's numbers are kept as their bytes, so they come back to the bit. Another build's files are cleared on
 * first use. Every disk error is swallowed: the layers are simply draped.
 */
export class UnderLayerDiskCache implements UnderLayerStore {
  private folder: string | null = null;

  constructor(private readonly root: string, private readonly build: string, private readonly mostFiles: number) {}

  private fileOf(key: string) {
    if (!this.folder) {
      const own = hashOf(this.build).slice(0, 16);
      mkdirSync(path.join(this.root, own), { recursive: true });
      for (const entry of readdirSync(this.root)) if (entry !== own && BUILD_FOLDER.test(entry)) rmSync(path.join(this.root, entry), { recursive: true, force: true });
      this.folder = path.join(this.root, own);
    }
    return path.join(this.folder, `${hashOf(JSON.stringify([DRAPE_CACHE_VERSION, FORMAT, key]))}.json`);
  }

  read(key: string): UnderLayers | null {
    try {
      const file = this.fileOf(key), kept = JSON.parse(readFileSync(file, "utf8")) as Kept;
      try { const now = new Date(); utimesSync(file, now, now); } catch { /* only its place in the eviction order */ }
      const worn = kept.worn && { ...kept.worn, positions: new Float64Array(copyOf(kept.worn.positions)), triangles: new Uint32Array(copyOf(kept.worn.triangles)) };
      return { layers: kept.layers, worn: worn ?? undefined };
    } catch {
      return null;
    }
  }

  write(key: string, { layers, worn }: UnderLayers): void {
    let temporary = "";
    try {
      const file = this.fileOf(key);
      const kept: Kept = { layers, worn: worn ? { ...worn, positions: bytesOf(worn.positions), triangles: bytesOf(worn.triangles) } : null };
      temporary = path.join(path.dirname(file), `.${randomUUID()}.tmp`);
      writeFileSync(temporary, JSON.stringify(kept), "utf8");
      renameSync(temporary, file);
      this.evict(path.dirname(file));
    } catch {
      try { if (temporary) rmSync(temporary, { force: true }); } catch { /* left for the next eviction */ }
    }
  }

  private evict(folder: string) {
    const files = readdirSync(folder).filter((name) => name.endsWith(".json")).map((name) => {
      const file = path.join(folder, name);
      try { return { file, at: statSync(file).mtimeMs }; } catch { return null; }
    }).filter((each) => each !== null).sort((a, b) => a.at - b.at);
    for (const { file } of files.slice(0, Math.max(0, files.length - this.mostFiles))) rmSync(file, { force: true });
  }
}
