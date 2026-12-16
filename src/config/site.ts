/**
 * Where the site lives and where people can reach Uran. The address comes from NEXT_PUBLIC_SITE_URL (canonical links and
 * share pictures need it); a link left empty is not shown on the page.
 */
export const SITE = {
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  facebook: "",
  instagram: "",
  /** Contact address, shown in the footer. */
  email: "",
  /** Where "Send feedback" writes to (mailto). */
  feedbackEmail: "",
};
