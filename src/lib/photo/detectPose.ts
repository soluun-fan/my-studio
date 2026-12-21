import type { PhotoPose, PhotoPoseName } from "@/types/photo";
import { AI_SETTINGS } from "@/lib/ai/aiSettings";
import { loadPoseLandmarker } from "./loadPoseLandmarker";

/** MediaPipe Pose's numbers for the points Uran measures against. */
const INDEX: Record<PhotoPoseName, number> = {
  shoulderL: 11, shoulderR: 12, elbowL: 13, elbowR: 14, wristL: 15, wristR: 16,
  hipL: 23, hipR: 24, kneeL: 25, kneeR: 26, ankleL: 27, ankleR: 28,
};

export type FoundPose = { pose: PhotoPose; width: number; height: number };

/** The person wearing the garment in a photo, in the photo's pixels; null when nobody is found or the pose model cannot load. */
export async function detectPose(photo: Blob): Promise<FoundPose | null> {
  const giveUp = new Promise<null>((resolve) => setTimeout(() => resolve(null), AI_SETTINGS.poseTimeoutMs));
  return Promise.race([findPose(photo), giveUp]);
}

async function findPose(photo: Blob): Promise<FoundPose | null> {
  try {
    const [landmarker, bitmap] = await Promise.all([loadPoseLandmarker(), createImageBitmap(photo)]);
    const { width, height } = bitmap;
    const found = landmarker.detect(bitmap).landmarks[0];
    bitmap.close();
    if (!found) return null;
    const entries = Object.entries(INDEX).map(([name, at]) => [name, { x: found[at].x * width, y: found[at].y * height, visibility: found[at].visibility ?? 0 }]);
    return { pose: Object.fromEntries(entries) as PhotoPose, width, height };
  } catch {
    return null;
  }
}
