// Bakes the MakeHuman / MPFB2 body (CC0) into one compact file per gender for the 3D studio.
// Run once, offline: node scripts/body/bakeBody.mjs <path to mpfb2 src/mpfb/data> <commit>
// Output: public/body/{female,male}.bin; layout in src/lib/body/parseBodyFile.ts.
import { gunzipSync } from "node:zlib";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readBaseMesh } from "./readBaseMesh.mjs";
import { REGIONS, readRig } from "./readRig.mjs";

const [data, commit = "unknown"] = process.argv.slice(2);
if (!data) throw new Error("Usage: node scripts/body/bakeBody.mjs <mpfb2 data dir> <commit>");
const OUT = "public/body";
/** MakeHuman works in decimetres; the studio in metres. Deltas are stored as int16 in 0.1 mm (the files' own precision). */
const DM = 0.1;
const DELTA_UNIT = 1e-4;
const RACES = ["african", "asian", "caucasian"];
const LEVELS = ["min", "average", "max"];

const { all, keep, bodyCount, joints, triangles } = readBaseMesh(data);
const rig = readRig(data, keep, bodyCount);
const count = keep.size;

/** Sparse target restricted to kept points: [renumbered index, dx, dy, dz in metres]. */
function readTarget(path) {
  const text = gunzipSync(readFileSync(join(data, "targets", path))).toString("utf8");
  const rows = [];
  for (const line of text.split("\n")) {
    const parts = line.trim().split(/\s+/);
    if (parts.length !== 4 || line.startsWith("#")) continue;
    const local = keep.get(Number(parts[0]));
    if (local !== undefined) rows.push([local, ...parts.slice(1).map((value) => Number(value) * DM)]);
  }
  return rows;
}

function bake(gender) {
  const base = new Float32Array(count * 3);
  for (const [vertex, local] of keep) for (let k = 0; k < 3; k++) base[local * 3 + k] = all[vertex][k] * DM;
  // Even ethnic mix baked into the gender's base shape (MakeHuman's default race weights, a third each).
  for (const race of RACES) {
    for (const [i, dx, dy, dz] of readTarget(`macrodetails/${race}-${gender}-young.target.gz`)) {
      base[i * 3] += dx / 3; base[i * 3 + 1] += dy / 3; base[i * 3 + 2] += dz / 3;
    }
  }
  const targets = [];
  const add = (name, path) => { const rows = readTarget(path); if (rows.length) targets.push({ name, rows }); };
  for (const muscle of LEVELS) for (const weight of LEVELS) {
    add(`macro/${muscle}muscle-${weight}weight`, `macrodetails/universal-${gender}-young-${muscle}muscle-${weight}weight.target.gz`);
  }
  for (const height of ["min", "max"]) add(`height/${height}`, `macrodetails/height/${gender}-young-averagemuscle-averageweight-${height}height.target.gz`);
  const breast = readdirSync(join(data, "targets/breast"));
  if (gender === "female") {
    for (const cup of LEVELS) for (const firmness of LEVELS) {
      const file = `female-young-averagemuscle-averageweight-${cup}cup-${firmness}firmness.target.gz`;
      if (breast.includes(file)) add(`cup/${cup}cup-${firmness}firmness`, `breast/${file}`);
    }
  }
  for (const folder of ["torso", "breast", "hip", "stomach", "buttocks", "neck", "arms", "legs"]) {
    for (const file of readdirSync(join(data, "targets", folder)).sort()) {
      // Of the nipple targets only one is kept, never blended in: the points it moves mark the nipple patch smoothNipples flattens.
      const isNipplePatch = file === "nipple-point-decr.target.gz";
      if (!file.endsWith(".target.gz") || /young|old|child|baby/.test(file) || (/nipple/.test(file) && !isNipplePatch)) continue;
      // Neck, arms and legs: only their measurement targets (what fitBody fits to), as in the committed files.
      if (["neck", "arms", "legs"].includes(folder) && !file.startsWith("measure-")) continue;
      add(`${folder}/${file.replace(".target.gz", "")}`, `${folder}/${file}`);
    }
  }
  return { base, targets };
}

const align = (bytes) => (bytes + 3) & ~3;
function write(gender, { base, targets }) {
  const header = {
    source: "MakeHuman base mesh hm08, targets, game-engine skeleton and weights via MPFB2 (CC0 1.0)",
    repository: "https://github.com/makehumancommunity/mpfb2",
    commit, gender, unit: "metre", deltaUnit: DELTA_UNIT, vertexCount: count, bodyVertexCount: bodyCount,
    triangleCount: triangles.length / 3, regions: REGIONS, joints, bones: rig.bones,
    targets: targets.map(({ name, rows }) => ({ name, count: rows.length })),
  };
  const json = Buffer.from(JSON.stringify(header), "utf8");
  const blocks = [base, triangles, rig.region, rig.boneIndex, rig.boneWeight];
  let size = align(4 + json.length) + blocks.reduce((sum, block) => sum + align(block.byteLength), 0);
  for (const { rows } of targets) size += align(rows.length * 2) + align(rows.length * 6);
  const buffer = new ArrayBuffer(size);
  new DataView(buffer).setUint32(0, json.length, true);
  new Uint8Array(buffer, 4, json.length).set(json);
  let offset = align(4 + json.length);
  for (const block of blocks) {
    new Uint8Array(buffer, offset, block.byteLength).set(new Uint8Array(block.buffer, block.byteOffset, block.byteLength));
    offset += align(block.byteLength);
  }
  for (const { rows } of targets) {
    new Uint16Array(buffer, offset, rows.length).set(rows.map((row) => row[0])); offset += align(rows.length * 2);
    const deltas = new Int16Array(buffer, offset, rows.length * 3);
    rows.forEach(([, dx, dy, dz], k) => deltas.set([dx, dy, dz].map((value) => Math.round(value / DELTA_UNIT)), k * 3));
    offset += align(rows.length * 6);
  }
  writeFileSync(join(OUT, `${gender}.bin`), Buffer.from(buffer));
  return { bytes: size, targets: targets.length };
}

mkdirSync(OUT, { recursive: true });
for (const gender of ["female", "male"]) process.stdout.write(`${gender} ${JSON.stringify(write(gender, bake(gender)))}\n`);
