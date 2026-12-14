import { afterEach, describe, expect, it, vi } from "vitest";
import { tryOnChanges } from "@/app/(main)/studio/_features/tryOnChanges";
import { DEFAULT_SPEC } from "@/lib/constants";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import type { TeePhotoReading } from "@/types/ai";

vi.mock("server-only", () => ({}));

const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const FIRST: TeePhotoReading = {
  garment: "tee", fit: seen("regular"), neckline: seen("crew"), sleeve: seen("short"), bodyLength: seen("regular"),
  lengthClass: seen("medium"), fabric: seen("jersey"), print: seen("plain"), skirtShape: seen("straight"), details: [],
  garmentBox: { left: 200, top: 150, right: 800, bottom: 900 },
};
const CHECKED: TeePhotoReading = { ...FIRST, fit: seen("oversized"), sleeve: seen("three_quarter") };
const worn = (reading: TeePhotoReading) => ({ reading, spec: readingToSpec(reading, DEFAULT_SPEC) });
const IMAGE = new File([new Uint8Array([255, 216, 255])], "image.jpg", { type: "image/jpeg" });

function tryOnForm(reading: unknown = FIRST) {
  const form = new FormData();
  form.append("photo", IMAGE);
  form.append("worn", IMAGE);
  form.append("reading", typeof reading === "string" ? reading : JSON.stringify(reading));
  return new Request("http://localhost/api/check-tee-try-on", { method: "POST", body: form });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("photo try-on: the pattern comes from the reading checked on the model", () => {
  it("lists the choices the try-on corrected, and none when the worn garment matched the photo", () => {
    expect(tryOnChanges(worn(FIRST), worn(CHECKED))).toEqual(["fit", "sleeve"]);
    expect(tryOnChanges(worn(FIRST), worn({ ...FIRST, garmentBox: { left: 0, top: 0, right: 1000, bottom: 1000 } }))).toEqual([]);
  });

  it("an answer that drafts the same garment is no correction (a tank top read as 'other' is still drafted as the tee)", () => {
    expect(tryOnChanges(worn(FIRST), worn({ ...FIRST, garment: "other" }))).toEqual([]);
  });

  it("sends the photo first, then the worn model, with the first reading, and returns the corrected reading", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    const fetchMock = vi.fn(async () => Response.json({ content: [{ type: "tool_use", input: { ...CHECKED, details: ["sleeveless"] } }] }));
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("@/app/api/check-tee-try-on/route");

    const response = await POST(tryOnForm());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ reading: { ...CHECKED, details: ["sleeveless"] } });

    const sent = JSON.parse(String((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body));
    const content: { type: string; text?: string }[] = sent.messages[0].content;
    expect(content.map((block) => block.type)).toEqual(["image", "image", "text"]);
    expect(content[2].text).toContain(JSON.stringify(teePhotoReadingSchema.parse(FIRST)));
    expect(sent.system).toContain("virtual try-on");
  });

  it("refuses a request without the worn picture or with a reading that is not one", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    vi.stubGlobal("fetch", vi.fn());
    const { POST } = await import("@/app/api/check-tee-try-on/route");
    const noWorn = new FormData();
    noWorn.append("photo", IMAGE);
    noWorn.append("reading", JSON.stringify(FIRST));
    expect((await POST(new Request("http://localhost/x", { method: "POST", body: noWorn }))).status).toBe(400);
    expect((await POST(tryOnForm("{not json"))).status).toBe(400);
    expect((await POST(tryOnForm({ ...FIRST, fit: "huge" }))).status).toBe(400);
  });

  it("a corrected reading that breaks the schema is reported as unreadable, never passed on", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ content: [{ type: "tool_use", input: { garment: "tee" } }] })));
    const { POST } = await import("@/app/api/check-tee-try-on/route");
    const response = await POST(tryOnForm());
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "unreadable" });
  });
});
