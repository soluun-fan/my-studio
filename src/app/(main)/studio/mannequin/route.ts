import { getMannequin } from "../_features/getMannequin";
import { mannequinRequestSchema } from "../_features/mannequinRequestSchema";

/** POST /studio/mannequin: the mannequin for a set of measurements, ready to draw. */
export async function POST(request: Request) {
  const parsed = mannequinRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "This mannequin cannot be made." }, { status: 400 });
  try {
    const mesh = await getMannequin(parsed.data);
    if (mesh === null) return Response.json({ error: "Too many mannequins are being made. Try again." }, { status: 503 });
    return new Response(mesh, { headers: { "Content-Type": "application/json" } });
  } catch (error) {
    console.error("Mannequin failed", error);
    return Response.json({ error: "Could not make the mannequin. Try again." }, { status: 500 });
  }
}
