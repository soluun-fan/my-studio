import type { ImageSegmenter } from "@mediapipe/tasks-vision";

/**
 * MediaPipe's multiclass selfie segmenter (Apache-2.0; classes background, hair, body skin, face skin, clothes, others): the same
 * runtime as the pose model, fetched once by the browser on first use; no photo ever leaves it. Chosen over SegFormer clothes,
 * whose NVIDIA licence is research-only (lanes-talk 2026-12-21).
 */
const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite";

let loading: Promise<ImageSegmenter> | null = null;

/** The segmenter, loaded the first time a photo is measured and kept for the visit (a failed load is tried again next time). */
export function loadClothesSegmenter(): Promise<ImageSegmenter> {
  if (loading) return loading;
  const started = import("@mediapipe/tasks-vision").then(async ({ FilesetResolver, ImageSegmenter }) =>
    ImageSegmenter.createFromOptions(await FilesetResolver.forVisionTasks(WASM_URL), {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
      runningMode: "IMAGE",
      outputCategoryMask: true,
      outputConfidenceMasks: false,
    }),
  );
  loading = started;
  started.catch(() => {
    if (loading === started) loading = null;
  });
  return started;
}
