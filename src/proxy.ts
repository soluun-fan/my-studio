import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isClerkConfigured } from "@/lib/auth/isClerkConfigured";

/**
 * Clerk reads the visitor's session on every request (Next 16 calls this file `proxy`). Nothing is protected: every page
 * works without an account; signing in only adds to it (higher limits on the server routes). Without Clerk's key, a pass-through.
 */
export default isClerkConfigured ? clerkMiddleware() : () => NextResponse.next();

export const config = {
  matcher: [
    // Every page and route, but not Next internals or static files (unless named in a search).
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|glb|hdr)).*)",
    "/(api|trpc)(.*)",
  ],
};
