import { describe, expect, it } from "vitest";
import { assembleDress } from "@/lib/dress/assemble/assembleDress";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import { checkPiece } from "@/lib/dress/validate/checkPiece";
import { checkFabricWidth } from "@/lib/dress/validate/checkFabricWidth";
import { edgeLength } from "@/lib/dress/pattern/edgeLength";
import { templates } from "@/lib/garment/templates";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { projectSchema } from "@/lib/projects/projectSchema";
import { DRESS_DEMO_PROFILE_CM } from "@/lib/dress/measurements/dressDemoProfile";
import { exportPatternSvg } from "@/app/(main)/dress/_features/exportPatternSvg";
import { buildPatternPrint } from "@/app/(main)/dress/_features/buildPatternPrint";
import { getProfileLabel } from "@/app/(main)/dress/_features/getProfileLabel";

const m = measurementsCmToMm(DRESS_DEMO_PROFILE_CM);

describe("deliverable pattern checks", () => {
  it.each(templates.filter((t) => t.category !== "knit"))("$id has no unhandled pattern check failures", (template) => {
    const result = assembleDress(template.design, m);
    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    const failed = result.checks.filter((c) => c.severity === "error" && !c.passed);
    expect(failed.map((c) => c.check)).toEqual([]);
  });
  it("a translated cut outline is invalid even when its area is unchanged", () => {
    const result = assembleDress(templates[0].design, m);
    if (result.status !== "ok") throw new Error("draft failed");
    const piece = result.pattern.pieces[0];
    const shifted = { ...piece, cutLine: piece.cutLine.map((p) => ({ x: p.x + 100, y: p.y })) };
    expect(checkPiece(shifted).find((c) => c.check === "cut_line")?.passed).toBe(false);
  });
  it("sleeveless waist shaping preserves the measured waist target", () => {
    const result = assembleDress(templates[0].design, m);
    if (result.status !== "ok") throw new Error("draft failed");
    const waist = result.pattern.pieces.filter((p) => p.id.startsWith("bodice")).reduce((sum, p) => sum + edgeLength(p, `${p.id}.waist`) * 2, 0);
    // 60 mm ease target, with up to 5 mm added by the curved waist; old suppression produced ~120 mm ease.
    expect(waist - m.waist).toBeGreaterThanOrEqual(60);
    expect(waist - m.waist).toBeLessThan(65);
  });
  it("fold pieces are checked at their unfolded fabric width", () => {
    const result = assembleDress(templates.find((t) => t.id === "circle")!.design, m);
    if (result.status !== "ok") throw new Error("draft failed");
    const piece = result.pattern.pieces.find((p) => p.cutOnFold)!;
    const width = Math.max(...piece.cutLine.map((p) => p.x)) - Math.min(...piece.cutLine.map((p) => p.x));
    expect(checkFabricWidth([piece])[0].measured_mm).toBeCloseTo(width * 2, 5);
  });
});

describe("export and project fidelity", () => {
  it("SVG has true mm dimensions, all pieces, safe labels, and a 100 mm square", () => {
    const result = assembleDress(templates[1].design, m);
    if (result.status !== "ok") throw new Error("draft failed");
    const disclaimer = 'Pattern warning: <script>alert("x")</script>';
    const svg = exportPatternSvg(result.pattern, getDictionary("en").dress, '<script>alert("x")</script>', disclaimer);
    expect(svg).toMatch(/width="[\d.]+mm" height="[\d.]+mm"/);
    expect(svg).toContain('width="100" height="100"');
    expect(svg).not.toContain("<script>");
    expect(svg).not.toContain("var(--");
    expect(svg).toContain("<desc>Pattern warning: &lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;</desc>");
    for (const piece of result.pattern.pieces) expect(svg).toContain(`data-piece-id="${piece.id}"`);
    // ALD p.35: every piece states its seam allowance; the centre front and back are marked on their centre edges.
    expect(svg.match(/Seams 1\.5 cm/g)?.length).toBe(result.pattern.pieces.length);
    expect(svg).toContain(">CF</text>");
    expect(svg).toContain(">CB</text>");
    const print = buildPatternPrint(svg, 400, 600, "test", "100%");
    expect(print.match(/<section class="page">/g)?.length).toBe(10);
    expect(print).toContain('viewBox="180 267 190 277"');
  });
  it("labels the built-in sample honestly and switches to custom when measurements change", () => {
    const labels = getDictionary("en").dress.pattern.label;
    expect(getProfileLabel(DRESS_DEMO_PROFILE_CM, labels)).toBe(labels.sampleProfile);
    expect(getProfileLabel({ ...DRESS_DEMO_PROFILE_CM, bust: DRESS_DEMO_PROFILE_CM.bust + 1 }, labels)).toBe(labels.customProfile);
  });
  it("saved projects round-trip, invalid and incompatible inputs fail", () => {
    const project = { version: 1, name: "Test", design: templates[1].design, measurements: DRESS_DEMO_PROFILE_CM, view: "pattern" };
    expect(projectSchema.parse(JSON.parse(JSON.stringify(project)))).toEqual(project);
    expect(projectSchema.safeParse({ ...project, version: 2 }).success).toBe(false);
    expect(projectSchema.safeParse({ ...project, measurements: { ...project.measurements, bust: 0 } }).success).toBe(false);
  });
});
