import { DepthTexture, HalfFloatType, Vector2, WebGLRenderTarget } from "three";
import type { PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

/** How far (m) a surface looks round itself for what shades it: about the depth of a garment's folds. */
const REACH = { radius: 0.07, distanceExponent: 1.4, thickness: 0.06, distanceFallOff: 1, scale: 1.25, samples: 16 };
const SMOOTHING = { lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1.5, rings: 2, samples: 12 };
/** The deepest this shade gets (1 = black): light bounces about even in a narrow gap, such as between neck and neckband. */
const DEEPEST = 0.8;
/** Edge smoothing of the picture the shading is worked out from. */
const SAMPLES = 4;

/**
 * Draws a scene with the soft shade that gathers in folds, under arms and where cloth meets the body (ground-truth ambient occlusion,
 * Jimenez et al. 2016; three.js' own pass). It is worked out afresh from the depth of each picture and never belongs to the cloth.
 */
export function createDepthShading(gl: WebGLRenderer, scene: Scene, camera: PerspectiveCamera) {
  const drawn = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: SAMPLES, depthTexture: new DepthTexture(1, 1) });
  const shaded = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
  const shade = new GTAOPass(scene, camera, 1, 1);
  shade.setGBuffer(drawn.depthTexture!, undefined);
  shade.updateGtaoMaterial(REACH);
  shade.updatePdMaterial(SMOOTHING);
  shade.blendIntensity = DEEPEST;
  const output = new OutputPass();
  output.renderToScreen = true;
  // The backdrop shows through the canvas. Where an edge half covers it, the colour must be brightened for the screen before it is thinned out, or the edge glows white.
  output.material.fragmentShader = output.material.fragmentShader
    .replace("gl_FragColor = texture2D( tDiffuse, vUv );", "gl_FragColor = texture2D( tDiffuse, vUv );\n float cover = gl_FragColor.a;\n if ( cover > 0.0 ) gl_FragColor.rgb /= cover;")
    .replace(/}\s*$/, "gl_FragColor = vec4( gl_FragColor.rgb * cover, cover );\n}");
  const size = new Vector2();
  return {
    draw() {
      gl.getDrawingBufferSize(size);
      if (size.x !== drawn.width || size.y !== drawn.height) {
        drawn.setSize(size.x, size.y);
        shaded.setSize(size.x, size.y);
        // Half the detail is plenty for soft shade, at a quarter of the work.
        shade.setSize(Math.ceil(size.x / 2), Math.ceil(size.y / 2));
      }
      gl.setRenderTarget(drawn);
      gl.render(scene, camera);
      shade.render(gl, shaded, drawn, 0, false);
      output.render(gl, shaded, shaded, 0, false);
      gl.setRenderTarget(null);
    },
    dispose() {
      drawn.dispose();
      shaded.dispose();
      shade.dispose();
      output.dispose();
    },
  };
}
