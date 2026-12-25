import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import { AUTH_PATHS } from "@/lib/auth/authPaths";
import { isClerkConfigured } from "@/lib/auth/isClerkConfigured";
import { accountText as enAccount } from "@/lib/i18n/en/accountText";
import { accountText as mnAccount } from "@/lib/i18n/mn/accountText";

/**
 * Clerk reads the visitor's session on every request (Next 16 calls this file `proxy`). Only the landing page (with its
 * share image, the files crawlers read, the photo reader its "photo → pattern" card calls and the visit counter) and the
 * sign-in pages are open; every other page and route asks the visitor to sign in first, then returns them to where they were going. A
 * protected API route answers a signed-out fetch with the sign-in page, which the card can only show as "failed".
 * Without Clerk's key nobody can sign in, so a production server refuses every product page and route (503) rather than
 * opening them to guests; only a local development server passes requests through.
 */
const isOpenRoute = createRouteMatcher([
  "/",
  "/api/analyse-tee-photo",
  "/api/journey",
  "/opengraph-image(.*)",
  "/pin-cover(.*)",
  "/robots.txt",
  "/sitemap.xml",
  `${AUTH_PATHS.signIn}(.*)`,
  `${AUTH_PATHS.signUp}(.*)`,
]);

export default isClerkConfigured
  ? clerkMiddleware(
      async (auth, request) => {
        if (isOpenRoute(request)) return;
        await auth.protect();
      },
      { signInUrl: AUTH_PATHS.signIn, signUpUrl: AUTH_PATHS.signUp },
    )
  : (request: NextRequest) =>
      process.env.NODE_ENV !== "production" || isOpenRoute(request)
        ? NextResponse.next()
        : new NextResponse(request.cookies.get("locale")?.value === "en" ? enAccount.signInUnavailable : mnAccount.signInUnavailable, {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });

export const config = {
  matcher: [
    // Every page and route, but not Next internals or static files (unless named in a search).
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|glb|hdr)).*)",
    "/(api|trpc)(.*)",
  ],
};
