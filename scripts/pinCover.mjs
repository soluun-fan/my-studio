// Saves the Pinterest cover (1000 × 1500, same design as the og:image) to public/pin-cover.png.
// Needs the app running: `npm run dev`, then `node scripts/pinCover.mjs [base-url]` (default http://localhost:3000).
import { writeFile } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3000";
const response = await fetch(`${base}/pin-cover`);
if (!response.ok) throw new Error(`Could not draw the cover: ${response.status} ${response.statusText}`);
await writeFile(new URL("../public/pin-cover.png", import.meta.url), Buffer.from(await response.arrayBuffer()));
process.stdout.write("Saved public/pin-cover.png\n");
