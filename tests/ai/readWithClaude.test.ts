import { afterEach, describe, expect, it, vi } from "vitest";
import { photoAsk } from "@/lib/ai/photoAsk";
import { readWithClaude } from "@/lib/ai/readWithClaude";
import type { TeePhotoReading } from "@/types/ai";

vi.mock("server-only", () => ({}));

const PHOTO = { data: "AAAA", mediaType: "image/jpeg" } as const;
const field = <Value>(value: Value) => ({ value, confidence: "high", source: "detected" }) as const;
const READING: TeePhotoReading = {
  garment: "tee",
  fit: field("oversized"),
  neckline: field("crew"),
  skirtShape: field("straight"), sleeveStyle: field("setIn"),
  sleeve: field("long"),
  bodyLength: field("regular"),
  collar: field("none"), deelCollar: field("stand"), deelSleeveEnd: field("plain"), deelOpening: field("right"), lengthClass: field("medium"),
  fabric: field("jersey"), hemShape: field("straight"), beltWidth: field("narrow"), trimColour: field("none"), knotButtons: field("none"), cuff: field("plain"), trimWidth: field("line"), sashPattern: field("plain"), beltKind: field("sash"), sideSlits: field("none"), legShape: field("straight"), clothKind: field("knit"), clothWeight: field("medium"), clothDrape: field("soft"), clothSheen: field("matt"), clothStretch: field("some"), clothSurface: field("smooth"),
  print: field("plain"),
  garmentBox: { left: 100, top: 100, right: 900, bottom: 900 },
  details: [],
};

/** Answers every request the SDK sends with one canned Messages API reply, and keeps the request bodies. */
function answerWith(status: number, body: unknown) {
  const sent: Record<string, unknown>[] = [];
  vi.stubGlobal("fetch", vi.fn(async (_url: string, init: RequestInit) => {
    sent.push(JSON.parse(String(init.body)));
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "x-should-retry": "false" } });
  }));
  return sent;
}

const message = (text: string, stopReason = "end_turn") => ({
  id: "msg_1", type: "message", role: "assistant", model: "claude-haiku-5-5", stop_reason: stopReason, stop_sequence: null,
  content: [{ type: "text", text }], usage: { input_tokens: 10, output_tokens: 10 },
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("readWithClaude", () => {
  it("asks Claude Haiku 5.5 for the schema as structured output, at low effort, and returns the parsed reading", async () => {
    const sent = answerWith(200, message(JSON.stringify(READING)));
    await expect(readWithClaude(photoAsk(PHOTO), "key")).resolves.toEqual(READING);
    const [request] = sent as { model: string; output_config: { effort: string; format: { type: string } }; messages: { content: { type: string }[] }[] }[];
    expect(request.model).toBe("claude-haiku-5-5");
    expect(request.output_config.effort).toBe("low");
    expect(request.output_config.format.type).toBe("json_schema");
    expect(request.messages[0].content.map((block) => block.type)).toEqual(["image", "text"]);
  });

  it("uses the model named in ANTHROPIC_VISION_MODEL", async () => {
    vi.stubEnv("ANTHROPIC_VISION_MODEL", "claude-sonnet-5-5");
    const sent = answerWith(200, message(JSON.stringify(READING)));
    await readWithClaude(photoAsk(PHOTO), "key");
    expect(sent[0].model).toBe("claude-sonnet-5-5");
  });

  it("turns the API's failures into the codes the browser shows", async () => {
    const error = (type: string) => ({ type: "error", error: { type, message: "no" } });
    answerWith(401, error("authentication_error"));
    await expect(readWithClaude(photoAsk(PHOTO), "bad")).rejects.toMatchObject({ code: "not_configured" });
    answerWith(429, error("rate_limit_error"));
    await expect(readWithClaude(photoAsk(PHOTO), "key")).rejects.toMatchObject({ code: "busy" });
    answerWith(400, error("invalid_request_error"));
    await expect(readWithClaude(photoAsk(PHOTO), "key")).rejects.toMatchObject({ code: "bad_image" });
  });

  it("reports a refusal as refused, so the next reader gets the photo", async () => {
    answerWith(200, message("", "refusal"));
    await expect(readWithClaude(photoAsk(PHOTO), "key")).rejects.toMatchObject({ code: "refused" });
  });
});
