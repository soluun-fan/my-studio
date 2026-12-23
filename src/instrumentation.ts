/** A moment (ms) for the server to start serving before the warm-up begins. */
const WARM_AFTER_MS = 3_000;

/**
 * Runs once when a server starts. With `DRAPE_WARM_UP=on` it drapes the garments of a fresh visit in the background
 * (`warmDrapes`), giving way to every visitor. Off unless asked (2026-12-23): on a small host (Render) the warm drapes right after
 * start took the memory the server needed and visitors got 502. Never holds up the start.
 */
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const setting = process.env.DRAPE_WARM_UP;
  if (setting !== "on") return;
  setTimeout(() => {
    import("@/app/(main)/studio/_features/warmDrapes").then(({ warmDrapes }) => warmDrapes()).catch(() => undefined);
  }, WARM_AFTER_MS);
}
