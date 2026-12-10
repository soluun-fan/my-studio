import { Vector2, type Camera, type Scene, type WebGLRenderer } from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { CopyShader } from "three/examples/jsm/shaders/CopyShader.js";
import { GammaCorrectionShader } from "three/examples/jsm/shaders/GammaCorrectionShader.js";
import { finalPassShader } from "./finalPassShader";

export function createStarfieldComposers(renderer: WebGLRenderer, scene: Scene, camera: Camera) {
  const size = new Vector2(window.innerWidth, window.innerHeight);
  const renderScene = new RenderPass(scene, camera);

  const torus = new EffectComposer(renderer);
  torus.renderToScreen = false;
  torus.addPass(renderScene);
  torus.addPass(new ShaderPass(GammaCorrectionShader));
  torus.addPass(new UnrealBloomPass(size, 0.22, 0.2, 0));
  torus.addPass(new ShaderPass(CopyShader));

  const bloom = new EffectComposer(renderer);
  bloom.renderToScreen = false;
  bloom.addPass(renderScene);
  bloom.addPass(new UnrealBloomPass(size, 0.4, 0.55, 0));
  bloom.addPass(new ShaderPass(GammaCorrectionShader));

  const final = new EffectComposer(renderer);
  const finalPass = new ShaderPass(finalPassShader());
  final.addPass(renderScene);
  final.addPass(finalPass);
  finalPass.uniforms.bloomTexture.value = bloom.renderTarget1.texture;
  finalPass.uniforms.torusTexture.value = torus.renderTarget1.texture;

  return { torus, bloom, final, finalPass, all: [torus, bloom, final] };
}
