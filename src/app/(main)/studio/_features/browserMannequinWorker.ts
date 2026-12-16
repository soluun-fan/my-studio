import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { bodyModelStore } from "@/lib/mannequin/bodyModelStore";
import { keepBodyModel } from "@/lib/mannequin/keepBodyModel";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import type { MannequinRequest } from "@/types/mannequin";

/** A request and the number that answers it, so answers that arrive out of order still reach their own asker. */
type Asked = { id: number; request: MannequinRequest };

// Browser worker (plan P4, free mode): the mannequin built on the visitor's computer, from the same public body file and code
// as the server's, so nothing but the photo read runs on the server.
self.onmessage = async ({ data: { id, request } }: MessageEvent<Asked>) => {
  try {
    const { gender } = request.mannequin;
    if (!bodyModelStore.has(gender)) {
      const response = await fetch(`/body/${gender}.bin`);
      if (!response.ok) throw new Error(`Body file ${response.status}`);
      keepBodyModel(gender, await response.arrayBuffer());
    }
    self.postMessage({ id, mesh: meshOfMannequin(buildMannequin(request)) });
  } catch {
    self.postMessage({ id, mesh: null });
  }
};
