import { parentPort } from "node:worker_threads";
import { drapeGarment } from "@/lib/garment/drapeGarment";
import type { DrapeRequest } from "@/types/drape";

// Server worker thread: one drape request in, the finished garment as JSON out. Runs off the server's main thread, so
// pages keep loading while cloth settles.
parentPort?.on("message", (request: DrapeRequest) => parentPort?.postMessage(JSON.stringify(drapeGarment(request))));
