/**
 * Where the site lives and where people can reach Uran. The address comes from NEXT_PUBLIC_SITE_URL (canonical links and
 * share pictures need it), else the production address Vercel sets itself, else local; a link left empty is not shown.
 */
const vercelHost = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE = {
  url: process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000"),
  facebook: "",
  instagram: "",
  /** Contact address, shown in the footer. */
  email: "",
  /** Where "Send feedback" writes to (mailto). */
  feedbackEmail: "",
};
