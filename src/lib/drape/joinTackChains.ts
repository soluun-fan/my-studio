import type { TackChain } from "@/types/layers";

/** Two tack chains as one (D8's tacks and glue first, then the trims'): either alone is returned as it is. */
export function joinTackChains(first: TackChain | undefined, second: TackChain | undefined): TackChain | undefined {
  if (!first || !second) return first ?? second;
  const join = <T extends Uint32Array | Int32Array | Float64Array | Uint8Array | Float32Array>(a: T, b: T, make: (length: number) => T): T => {
    const joined = make(a.length + b.length);
    joined.set(a);
    joined.set(b, a.length);
    return joined;
  };
  return {
    a: join(first.a, second.a, (n) => new Uint32Array(n)), b: join(first.b, second.b, (n) => new Int32Array(n)),
    target: join(first.target, second.target, (n) => new Float64Array(n)), isAvatar: join(first.isAvatar, second.isAvatar, (n) => new Uint8Array(n)),
    isSet: join(first.isSet, second.isSet, (n) => new Uint8Array(n)), strength: join(first.strength, second.strength, (n) => new Float32Array(n)),
    ...(first.glue ? { glue: first.glue, gluedAt: first.gluedAt } : {}),
  };
}
