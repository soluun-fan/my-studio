import { describe, expect, it, vi } from "vitest";
import { readGarmentType } from "@/lib/ai/readGarmentType";
import type { PhotoReader } from "@/types/ai";

vi.mock("server-only", () => ({}));

const PHOTO = { data: "AAAA", mediaType: "image/png" } as const;
const answering = (read: PhotoReader["read"]): PhotoReader => ({ name: "claude", read });

describe("the garment type asked in a request of its own (D-88)", () => {
  it("reads the first answer that passes, and never throws", async () => {
    await expect(readGarmentType([answering(() => Promise.resolve({ garmentType: "hoodie" }))], PHOTO)).resolves.toEqual({ garmentType: "hoodie" });
    await expect(readGarmentType([answering(() => Promise.resolve({ garmentType: "spacesuit" })), answering(() => Promise.resolve({ garmentType: "shirt" }))], PHOTO)).resolves.toEqual({ garmentType: "shirt" });
    await expect(readGarmentType([answering(() => Promise.reject(new Error("down")))], PHOTO)).resolves.toEqual({});
  });
});
