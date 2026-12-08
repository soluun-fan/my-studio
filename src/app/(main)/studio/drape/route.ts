import { drapeRequestSchema } from "../_features/drapeRequestSchema";
import { getDrapedGarment } from "../_features/getDrapedGarment";

/** POST /studio/drape: the tee of a spec, fabric and mannequin, draped on the server and ready to draw. */
export async function POST(request: Request) {
  const parsed = drapeRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "These garment settings cannot be draped." }, { status: 400 });
  try {
    const garment = await getDrapedGarment(parsed.data, request.signal);
    if (garment === null) return Response.json({ error: "Too many garments are being draped. Try again." }, { status: 503 });
    return new Response(garment, { headers: { "Content-Type": "application/json" } });
  } catch (error) {
    if (!request.signal.aborted) console.error("Drape failed", error);
    return Response.json({ error: "Could not drape the garment. Try again." }, { status: 500 });
  }
}
