import { afterEach, expect, it, vi } from "vitest";
import { readPhotoToStudio } from "@/lib/photo/readPhotoToStudio";
import { postAiRequest } from "@/lib/photo/postAiRequest";
vi.mock("@/lib/photo/postAiRequest", () => ({ postAiRequest: vi.fn() }));
vi.mock("@/lib/photo/detectPose", () => ({ detectPose: vi.fn().mockResolvedValue(null) }));
vi.mock("@/lib/journey/currentPhotoRun", () => ({ currentPhotoRun: () => null }));
afterEach(() => vi.clearAllMocks());

it("turns a malformed successful response into a recoverable failure rather than leaving the UI reading forever", async () => {
  vi.mocked(postAiRequest).mockResolvedValue({ ok: true, data: {} });
  await expect(readPhotoToStudio(new Blob(), new AbortController().signal)).resolves.toEqual({ ok: false, code: "failed" });
});

it("does not submit an upload that was already cancelled", async () => {
  const controller = new AbortController();
  controller.abort();
  await expect(readPhotoToStudio(new Blob(), controller.signal)).resolves.toEqual({ ok: false, code: "cancelled" });
  expect(postAiRequest).not.toHaveBeenCalled();
});
