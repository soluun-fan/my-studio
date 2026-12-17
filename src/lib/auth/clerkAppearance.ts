import type { ComponentProps } from "react";
import type { ClerkProvider } from "@clerk/nextjs";

type ClerkAppearance = ComponentProps<typeof ClerkProvider>["appearance"];

/**
 * Clerk's windows (sign-in, sign-up, profile) as Uran's: the Uran mark at the top, linking home. The "Development mode" badge
 * is hidden (production keys never show it); "Secured by Clerk" is turned off in Clerk's own branding setting, not here.
 */
export const clerkAppearance: ClerkAppearance = {
  options: {
    logoImageUrl: "/icon.svg",
    logoLinkUrl: "/",
    logoPlacement: "inside",
    unsafe_disableDevelopmentModeWarnings: true,
  },
};
