import type { PoseLandmarker } from "@mediapipe/tasks-vision";

/** MediaPipe's runtime and pose model (Apache-2.0), fetched once by the browser on first use; no photo ever leaves it. */
const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task";

let loading: Promise<PoseLandmarker> | null = null;

/** The pose model, loaded the first time a photo is measured and kept for the rest of the visit (a failed load is tried again next time). */
export function loadPoseLandmarker(): Promise<PoseLandmarker> {
  if (loading) return loading;
  const started = import("@mediapipe/tasks-vision").then(async ({ FilesetResolver, PoseLandmarker }) =>
    PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(WASM_URL), {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
      runningMode: "IMAGE",
      numPoses: 1,
    }),
  );
  loading = started;
  started.catch(() => {
    if (loading === started) loading = null;
  });
  return started;
}
