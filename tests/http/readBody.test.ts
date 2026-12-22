import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { readBodyWithin } = await import("@/lib/http/readBodyWithin");
const { readJsonBody } = await import("@/lib/http/readJsonBody");

/** A request whose body arrives in chunks and does not say how long it is, as a chunked upload does. */
function streamed(parts: string[]): Request {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      parts.forEach((part) => controller.enqueue(encoder.encode(part)));
      controller.close();
    },
  });
  return new Request("http://localhost/x", { method: "POST", body, duplex: "half" } as RequestInit);
}

describe("request bodies read within a limit", () => {
  it("reads a body under the limit whole, across chunks", async () => {
    const bytes = await readBodyWithin(streamed(["ab", "cd", "e"]), 5);
    expect(new TextDecoder().decode(bytes!)).toBe("abcde");
  });

  it("stops at the limit when the body does not declare its length", async () => {
    expect(await readBodyWithin(streamed(["abc", "def"]), 5)).toBeNull();
  });

  it("refuses a declared length over the limit without reading", async () => {
    const request = new Request("http://localhost/x", { method: "POST", body: "x".repeat(10), headers: { "content-length": "10" } });
    expect(await readBodyWithin(request, 5)).toBeNull();
  });

  it("gives JSON, or null for too long, broken or empty JSON", async () => {
    expect(await readJsonBody(streamed(['{"a":', "1}"]), 100)).toEqual({ a: 1 });
    expect(await readJsonBody(streamed(['{"a":1}']), 3)).toBeNull();
    expect(await readJsonBody(streamed(["{nope"]), 100)).toBeNull();
    expect(await readJsonBody(new Request("http://localhost/x", { method: "POST" }), 100)).toBeNull();
  });
});
