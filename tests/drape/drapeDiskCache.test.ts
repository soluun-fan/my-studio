import { mkdirSync, mkdtempSync, readdirSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DrapeDiskCache } from "@/app/(main)/studio/_features/DrapeDiskCache";

const folder = () => mkdtempSync(path.join(tmpdir(), "drapes-"));
const filesIn = (root: string) => readdirSync(root).flatMap((build) => readdirSync(path.join(root, build)));

describe("drapes kept on disk", () => {
  it("gives back exactly the stored bytes, and nothing for a key never stored", async () => {
    const disk = new DrapeDiskCache(folder(), "build-1", 1e9);
    const garment = JSON.stringify({ parts: [{ positions: [0.1, 1 / 3, -2e-7] }], text: "ёү 日本 \u2028" });
    await disk.write("a", garment);
    expect(await disk.read("a")).toBe(garment);
    expect(await disk.has("a")).toBe(true);
    expect(await disk.read("b")).toBeNull();
    expect(await disk.has("b")).toBe(false);
  });

  it("survives a restart (a new cache on the same folder) but not a new build", async () => {
    const root = folder();
    await new DrapeDiskCache(root, "build-1", 1e9).write("a", "draped");
    expect(await new DrapeDiskCache(root, "build-1", 1e9).read("a")).toBe("draped");
    mkdirSync(path.join(root, "keep-me"));
    expect(await new DrapeDiskCache(root, "build-2", 1e9).read("a")).toBeNull();
    // The old build's folder is cleared; folders not named like a build are left alone.
    expect(readdirSync(root).filter((name) => name !== "keep-me")).toHaveLength(1);
    expect(readdirSync(root)).toContain("keep-me");
  });

  it("deletes the least recently used drapes past its size", async () => {
    const root = folder(), disk = new DrapeDiskCache(root, "b", 25);
    await disk.write("old", "x".repeat(10));
    await disk.write("used", "y".repeat(10));
    const build = path.join(root, readdirSync(root)[0]);
    // "old" written long ago, "used" too but read just now (a read touches it).
    for (const name of readdirSync(build)) utimesSync(path.join(build, name), new Date(2020, 0, 1), new Date(2020, 0, 1));
    await disk.read("used");
    await new Promise((resolve) => setTimeout(resolve, 20));
    await disk.write("new", "z".repeat(10));
    expect([await disk.read("old"), await disk.read("used"), await disk.read("new")]).toEqual([null, "y".repeat(10), "z".repeat(10)]);
  });

  it("never lets a reader see half a file, and leaves no temporary file behind", async () => {
    const root = folder(), disk = new DrapeDiskCache(root, "b", 1e9);
    const big = (letter: string) => letter.repeat(8 * 1024 * 1024);
    const seen = new Set<string | null>();
    const writing = Promise.all([disk.write("k", big("a")), disk.write("k", big("b"))]);
    let isDone = false;
    void writing.then(() => { isDone = true; });
    while (!isDone) { const read = await disk.read("k"); seen.add(read === null ? null : `${read[0]}${read.length}`); }
    seen.add(`${(await disk.read("k"))?.[0]}${(await disk.read("k"))?.length}`);
    for (const each of seen) expect([null, `a${8 * 1024 * 1024}`, `b${8 * 1024 * 1024}`]).toContain(each);
    expect(filesIn(root).filter((name) => name.endsWith(".tmp"))).toEqual([]);
  });

  it("swallows every disk error: a read is a miss, a write is skipped", async () => {
    const blocked = path.join(folder(), "a-file");
    writeFileSync(blocked, "not a folder");
    const disk = new DrapeDiskCache(path.join(blocked, "drapes"), "b", 1e9);
    await expect(disk.write("a", "draped")).resolves.toBeUndefined();
    expect(await disk.read("a")).toBeNull();
    expect(await disk.has("a")).toBe(false);
  });
});
