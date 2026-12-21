import { DepthTexture, HalfFloatType, Vector2, WebGLRenderTarget } from "three";
import type { PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import type { StillSettings } from "@/types/renderStill";
import { DEPTH_SHADE } from "./depthShade";
import { stillPng } from "./stillPng";
import { withStillLights } from "./stillLights";
import { STILL } from "./stillSettings";
import { stillSize } from "./stillSize";

/**
 * Renders the 3D view as a still (I1): the same camera at 2K or 4K, drawn into targets off screen so the window keeps its size,
 * with the fold shade the window shows (unless `isShaded` is off, as for pieces laid apart), tone-mapped as on screen, under the
 * chosen light preset, then read back as a PNG. Lights and render target are put back before it returns.
 */
export function renderStill(gl: WebGLRenderer, scene: Scene, camera: PerspectiveCamera, settings: StillSettings, isShaded: boolean): Promise<Blob | null> {
  const view = gl.getDrawingBufferSize(new Vector2());
  const { width, height } = stillSize(settings.size, view.x / view.y);
  const lens = camera.clone();
  lens.aspect = width / height;
  lens.updateProjectionMatrix();
  const drawn = new WebGLRenderTarget(width, height, { type: HalfFloatType, samples: STILL.samples[settings.size], depthTexture: new DepthTexture(width, height) });
  const shaded = new WebGLRenderTarget(width, height, { type: HalfFloatType, depthBuffer: false });
  const still = new WebGLRenderTarget(width, height, { depthBuffer: false });
  const shade = new GTAOPass(scene, lens, Math.ceil(width / 2), Math.ceil(height / 2));
  const output = new OutputPass();
  // Colour comes out unmultiplied by cover, as a PNG keeps it; the cover itself stays as alpha.
  output.material.fragmentShader = output.material.fragmentShader.replace(
    "gl_FragColor = texture2D( tDiffuse, vUv );",
    "gl_FragColor = texture2D( tDiffuse, vUv );\n if ( gl_FragColor.a > 0.0 ) gl_FragColor.rgb /= gl_FragColor.a;",
  );
  const before = gl.getRenderTarget(), undoLights = withStillLights(scene, settings.light);
  const pixels = new Uint8Array(width * height * 4);
  try {
    gl.setRenderTarget(drawn);
    gl.render(scene, lens);
    if (isShaded) {
      shade.setGBuffer(drawn.depthTexture!, undefined);
      shade.updateGtaoMaterial(DEPTH_SHADE.reach);
      shade.updatePdMaterial(DEPTH_SHADE.smoothing);
      shade.blendIntensity = DEPTH_SHADE.deepest;
      shade.render(gl, shaded, drawn, 0, false);
    }
    output.render(gl, still, isShaded ? shaded : drawn, 0, false);
    gl.readRenderTargetPixels(still, 0, 0, width, height, pixels);
  } finally {
    undoLights();
    gl.setRenderTarget(before);
    for (const done of [drawn, shaded, still, shade, output]) done.dispose();
  }
  return stillPng(pixels, width, height, settings);
}
