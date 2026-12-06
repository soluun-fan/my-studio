import type { BodyModel, BodyTarget } from "@/types/body";

type Header = Pick<BodyModel, "gender" | "deltaUnit" | "vertexCount" | "bodyVertexCount" | "regions" | "bones" | "joints"> & {
  triangleCount: number;
  targets: { name: string; count: number }[];
};

const align = (bytes: number) => (bytes + 3) & ~3;

/**
 * Reads a baked body file (`scripts/body/bakeBody.mjs`). Layout, each block padded to 4 bytes: header length (uint32),
 * JSON header, base points (float32 × 3), triangles (uint16 × 3), body part per surface point (uint8), four bone
 * indices and four weights per surface point (uint8), then per target its point indices (uint16) and offsets (int16 × 3).
 */
export function parseBodyFile(buffer: ArrayBuffer): BodyModel {
  const headerBytes = new DataView(buffer).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, headerBytes))) as Header;
  let offset = align(4 + headerBytes);
  const take = <T extends { byteLength: number }>(make: (at: number) => T): T => {
    const block = make(offset);
    offset += align(block.byteLength);
    return block;
  };
  const surface = header.bodyVertexCount;
  const base = take((at) => new Float32Array(buffer, at, header.vertexCount * 3));
  const triangles = take((at) => new Uint16Array(buffer, at, header.triangleCount * 3));
  const region = take((at) => new Uint8Array(buffer, at, surface));
  const boneIndex = take((at) => new Uint8Array(buffer, at, surface * 4));
  const boneWeight = take((at) => new Uint8Array(buffer, at, surface * 4));
  const targets = new Map<string, BodyTarget>();
  for (const { name, count } of header.targets) {
    const indices = take((at) => new Uint16Array(buffer, at, count));
    const deltas = take((at) => new Int16Array(buffer, at, count * 3));
    targets.set(name, { indices, deltas });
  }
  const { gender, deltaUnit, vertexCount, bodyVertexCount, regions, bones, joints } = header;
  return { gender, vertexCount, bodyVertexCount, base, triangles, region, regions, boneIndex, boneWeight, bones, joints, deltaUnit, targets };
}
