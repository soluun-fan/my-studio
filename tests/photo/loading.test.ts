import { afterEach, describe, expect, it, vi } from "vitest";
import { postAiRequest } from "@/lib/photo/postAiRequest";
import { segmentClothes } from "@/lib/photo/segmentClothes";
import { loadClothesSegmenter } from "@/lib/photo/loadClothesSegmenter";

vi.mock("@/lib/photo/loadClothesSegmenter", () => ({ loadClothesSegmenter: vi.fn() }));
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetAllMocks(); });

function stalledFetch() {
  vi.stubGlobal("fetch", vi.fn((_url, options: RequestInit) => new Promise((_resolve, reject) => {
    const signal = options.signal!;
    if (signal.aborted) reject(signal.reason);
    else signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  })));
}

describe("photo loading recovery", () => {
  it("stops a stalled server request and allows retry", async () => {
    vi.useFakeTimers();
    stalledFetch();
    const pending = postAiRequest("/api/analyse-tee-photo", new FormData());
    await vi.advanceTimersByTimeAsync(120_000);
    await expect(pending).resolves.toEqual({ ok: false, code: "busy" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ reading: "ok" })));
    await expect(postAiRequest("/api/analyse-tee-photo", {})).resolves.toEqual({ ok: true, data: { reading: "ok" } });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps explicit cancellation distinct from a timeout", async () => {
    vi.useFakeTimers();
    stalledFetch();
    const controller = new AbortController();
    const pending = postAiRequest("/api/analyse-tee-photo", {}, controller.signal);
    controller.abort();
    await expect(pending).resolves.toEqual({ ok: false, code: "cancelled" });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("falls back when the optional segmentation model never downloads", async () => {
    vi.useFakeTimers();
    vi.mocked(loadClothesSegmenter).mockReturnValue(new Promise(() => {}));
    const pending = segmentClothes({ width: 2, height: 2 } as ImageData);
    await vi.advanceTimersByTimeAsync(12_000);
    await expect(pending).resolves.toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("copies the mask before releasing the model-owned memory", async () => {
    vi.useFakeTimers();
    const pixels = new Uint8Array([4, 0, 4, 0]);
    vi.mocked(loadClothesSegmenter).mockResolvedValue({ segment: () => ({
      categoryMask: { width: 2, height: 2, getAsUint8Array: () => pixels },
      close: () => pixels.fill(0),
    }) } as unknown as Awaited<ReturnType<typeof loadClothesSegmenter>>);
    await expect(segmentClothes({ width: 2, height: 2 } as ImageData)).resolves.toEqual({ width: 2, height: 2, isClothes: new Uint8Array([1, 0, 1, 0]), isFigure: new Uint8Array([1, 0, 1, 0]) });
    expect(vi.getTimerCount()).toBe(0);
  });
});
