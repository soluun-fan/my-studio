import "server-only";
import { readBodyWithin } from "./readBodyWithin";

/**
 * The request's JSON body, or null when it cannot be read, is not JSON or is longer than `maxBytes`: the route's zod schema
 * then refuses it, as it refuses any other body it cannot use.
 */
export async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  try {
    const bytes = await readBodyWithin(request, maxBytes);
    return bytes ? (JSON.parse(new TextDecoder().decode(bytes)) as unknown) : null;
  } catch {
    return null;
  }
}
