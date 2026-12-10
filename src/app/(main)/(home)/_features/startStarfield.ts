import { Color, Fog, LinearSRGBColorSpace, PerspectiveCamera, Scene, Vector3, VSMShadowMap, WebGLRenderer } from "three";
import { buildStarfield } from "./buildStarfield";
import { createStarfieldComposers } from "./createStarfieldComposers";
import { STARFIELD } from "./starfieldConfig";

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function startStarfield(canvas: HTMLCanvasElement): () => void {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap;

  const scene = new Scene();
  scene.background = new Color(0x000000);
  scene.fog = new Fog(0x000000, 0, 15);
  const camera = new PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(0, 0, 5);
  const { layers } = STARFIELD;
  camera.layers.enable(layers.torus);
  camera.layers.enable(layers.bloom);
  camera.layers.enable(layers.entire);
  scene.add(camera);

  const { group, geometry, material } = buildStarfield();
  scene.add(group);
  const composers = createStarfieldComposers(renderer, scene, camera);
  const uniforms = material.uniforms;

  const pointer = { x: 0, y: 0, isActive: false, lastMove: 0, world: new Vector3(), activity: 0 };
  const scroll = { target: 0, smooth: 0, current: 0 };
  const mouse = { x: 0, y: 0 };
  const aim = new Vector3();
  const ray = new Vector3();

  const onMove = (event: MouseEvent) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
    pointer.isActive = true;
    pointer.lastMove = performance.now();
  };
  const onOut = (event: MouseEvent) => {
    if (!event.relatedTarget) pointer.isActive = false;
  };
  const onScroll = () => {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    scroll.target = range > 0 ? clamp01(window.scrollY / range) : 0;
  };

  const updatePointer = () => {
    aim.set(0, 0, 0);
    if (pointer.isActive) {
      ray.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position).normalize();
      const distance = -camera.position.z / ray.z;
      if (Math.abs(ray.z) > 1e-4 && distance > 0 && Number.isFinite(distance)) aim.copy(camera.position).addScaledVector(ray, distance);
    }
    pointer.world.lerp(aim, 0.12);
    const idleSeconds = (performance.now() - pointer.lastMove) / 1000;
    const wanted = pointer.isActive && idleSeconds < 3 ? 1 : 0;
    pointer.activity += (wanted - pointer.activity) * 0.06;
    uniforms.uCursor.value.copy(pointer.world);
    uniforms.uActivity.value = pointer.activity;
  };

  const appearStart = performance.now();
  let lastTime = appearStart / 1000;
  let frame = 0;
  const render = () => {
    frame = requestAnimationFrame(render);
    const now = performance.now();
    const time = now / 1000;
    const delta = Math.min(0.05, time - lastTime);
    lastTime = time;
    composers.finalPass.uniforms.iTime.value = time;

    scroll.smooth = lerp(scroll.smooth, scroll.target, 0.1);
    scroll.current = lerp(scroll.current, scroll.smooth, 0.06);
    mouse.x = lerp(mouse.x, pointer.x, 0.06);
    mouse.y = lerp(mouse.y, pointer.y, 0.06);
    updatePointer();

    uniforms.uTime.value = time;
    uniforms.uDrift.value += delta * (STARFIELD.drift + scroll.current * STARFIELD.scrollDrift);
    const lookX = mouse.x * STARFIELD.parallax;
    const lookY = mouse.y * STARFIELD.parallax;
    camera.position.set(lookX, lookY, 5 - scroll.current * STARFIELD.scrollPush);
    camera.lookAt(lookX, lookY, -10);
    uniforms.uOpacity.value = clamp01((now - appearStart - 300) / 1400) * STARFIELD.opacity;
    group.rotation.z += delta * (STARFIELD.spin + scroll.current * STARFIELD.scrollSpin);

    camera.layers.set(layers.torus);
    composers.torus.render();
    camera.layers.set(layers.bloom);
    composers.bloom.render();
    camera.layers.set(layers.entire);
    composers.final.render();
  };

  const onResize = () => {
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    for (const composer of composers.all) {
      composer.setPixelRatio(window.devicePixelRatio);
      composer.setSize(window.innerWidth, window.innerHeight);
    }
    onScroll();
  };

  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseout", onOut);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  onScroll();
  render();

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseout", onOut);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    for (const composer of composers.all) composer.dispose();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
