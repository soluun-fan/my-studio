import { createHash, randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, stat, utimes, writeFile } from "node:fs/promises";
import path from "node:path";

const hashOf = (text: string) => createHash("sha256").update(text).digest("hex");
/** A build's own folder: the first 16 hex characters of its stamp's hash. Only folders named so are ever cleared. */
const BUILD_FOLDER = /^[0-9a-f]{16}$/;

/**
 * Finished drapes kept on disk, so a restarted server has them at once: one file per drape key (its sha256), holding exactly the
 * JSON a fresh drape sends. Files are written whole (a temporary file, then renamed), so a reader never sees half of one; at most
 * `mostBytes` are kept, the least recently used (file time, touched on every read) deleted first. Drapes of another build
 * (`build`, e.g. Next's build id) live in another folder, cleared on first use. Every disk error is swallowed: a read that fails
 * is a miss, a write that fails is skipped, and the garment is simply draped.
 */
export class DrapeDiskCache {
  private ready: Promise<string> | null = null;
  private isEvicting = false;

  constructor(private readonly root: string, private readonly build: string, private readonly mostBytes: number) {}

  /** The build's folder, made on first use, once the folders of other builds are cleared away. */
  private folder(): Promise<string> {
    this.ready ??= (async () => {
      const own = hashOf(this.build).slice(0, 16), folder = path.join(this.root, own);
      await mkdir(folder, { recursive: true });
      for (const entry of await readdir(this.root)) {
        if (entry !== own && BUILD_FOLDER.test(entry)) await rm(path.join(this.root, entry), { recursive: true, force: true });
      }
      return folder;
    })();
    // Failed (no disk, no rights): tried again next time.
    this.ready.catch(() => { this.ready = null; });
    return this.ready;
  }

  private async fileOf(key: string) {
    return path.join(await this.folder(), `${hashOf(key)}.json`);
  }

  /** The stored JSON of `key`, or null. */
  async read(key: string): Promise<string | null> {
    try {
      const file = await this.fileOf(key);
      const garment = await readFile(file, "utf8");
      const now = new Date();
      void utimes(file, now, now).catch(() => undefined);
      return garment.length > 0 ? garment : null;
    } catch {
      return null;
    }
  }

  /** Whether `key` is stored. */
  async has(key: string): Promise<boolean> {
    try {
      return (await stat(await this.fileOf(key))).size > 0;
    } catch {
      return false;
    }
  }

  /** Keeps `garment` under `key`; never throws. */
  async write(key: string, garment: string): Promise<void> {
    let temporary = "";
    try {
      const file = await this.fileOf(key);
      temporary = path.join(path.dirname(file), `.${randomUUID()}.tmp`);
      await writeFile(temporary, garment, "utf8");
      await rename(temporary, file);
      await this.evict(path.dirname(file));
    } catch {
      if (temporary) await rm(temporary, { force: true }).catch(() => undefined);
    }
  }

  /** Deletes the least recently used drapes until the folder holds at most `mostBytes`. */
  private async evict(folder: string) {
    if (this.isEvicting) return;
    this.isEvicting = true;
    try {
      const names = (await readdir(folder)).filter((name) => name.endsWith(".json"));
      const files = (await Promise.all(names.map(async (name) => {
        const file = path.join(folder, name);
        try { const { size, mtimeMs } = await stat(file); return { file, size, mtimeMs }; } catch { return null; }
      }))).filter((file) => file !== null).sort((a, b) => a.mtimeMs - b.mtimeMs);
      let bytes = files.reduce((sum, file) => sum + file.size, 0);
      for (const { file, size } of files) {
        if (bytes <= this.mostBytes) break;
        await rm(file, { force: true });
        bytes -= size;
      }
    } finally {
      this.isEvicting = false;
    }
  }
}
