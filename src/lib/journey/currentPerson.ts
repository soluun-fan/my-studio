import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import type { JourneyPerson } from "@/types/journey";
import { currentMemberKey } from "./currentMemberKey";
import { JOURNEY } from "./journeySettings";

/** Who is asking, giving a new browser its random id. Call it in a route handler, before the response (it may set a cookie). */
export async function currentPerson(): Promise<JourneyPerson> {
  const jar = await cookies();
  const known = z.uuid().safeParse(jar.get(JOURNEY.cookie)?.value);
  const visitorId = known.success ? known.data : crypto.randomUUID();
  if (!known.success) {
    jar.set(JOURNEY.cookie, visitorId, {
      path: "/", maxAge: JOURNEY.cookieSeconds, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    });
  }
  return { visitorId, memberKey: await currentMemberKey() };
}
