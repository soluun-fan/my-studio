import { parentPort } from "node:worker_threads";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import type { MannequinRequest } from "@/types/mannequin";

// Server worker thread: one mannequin request in, its mesh as JSON out (see drapeWorker).
parentPort?.on("message", (request: MannequinRequest) => parentPort?.postMessage(JSON.stringify(meshOfMannequin(buildMannequin(request)))));
