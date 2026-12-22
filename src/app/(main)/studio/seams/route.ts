import { readJsonBody } from "@/lib/http/readJsonBody";
import { BODY_LIMITS } from "@/lib/http/bodyLimits";
import { memberOrRefusal } from "@/lib/auth/memberOrRefusal";
import { specSchema } from "../_features/specSchema";
import { measureSeams } from "../_features/measureSeams";

export const runtime = "nodejs";

/** POST /studio/seams: every drafted seam of a spec with both sides' lengths, for the seam list and its length check (C4/C5). */
export async function POST(request: Request) {
  const member = await memberOrRefusal();
  if (!member.ok) return member.response;
  const parsed = specSchema.safeParse(await readJsonBody(request, BODY_LIMITS.spec));
  if (!parsed.success) return Response.json({ error: "These garment settings cannot be measured." }, { status: 400 });
  try {
    return Response.json(measureSeams(parsed.data));
  } catch (error) {
    console.error("Seam lengths failed", error);
    return Response.json({ error: "Could not measure the seams. Try again." }, { status: 500 });
  }
}
