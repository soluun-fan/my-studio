/** A moment (ms) for the server to start serving before the warm-up begins. */
const WARM_AFTER_MS = 3_000;

/**
 * Runs once when a server starts. In production (or with `DRAPE_WARM_UP=on`) it drapes the garments of a fresh visit in the
 * background (`warmDrapes`), giving way to every visitor; `DRAPE_WARM_UP=off` turns that off. Never holds up the start.
 */
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const setting = process.env.DRAPE_WARM_UP;
  if (setting === "off" || (setting !== "on" && process.env.NODE_ENV !== "production")) return;
  setTimeout(() => {
    import("@/app/(main)/studio/_features/warmDrapes").then(({ warmDrapes }) => warmDrapes()).catch(() => undefined);
  }, WARM_AFTER_MS);
}
