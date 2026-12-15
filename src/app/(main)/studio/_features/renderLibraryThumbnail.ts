"use client";

import { Box3, BufferGeometry, Color, DirectionalLight, DoubleSide, Float32BufferAttribute, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import type { DrapedGarment } from "@/types/drape";
import type { MannequinMesh } from "@/types/mannequin";

/** Thumbnail size (px) and the camera's lens (degrees). */
const WIDTH = 192, HEIGHT = 240, FOV = 26;
// Light enough to read on the dark cards, dark enough for a pale garment to stand out on.
const BODY_COLOUR = "#7a7a86";

let renderer: WebGLRenderer | null = null;

/** One renderer for every thumbnail, drawing off screen: browsers allow only a few WebGL canvases at once. */
function sharedRenderer(): WebGLRenderer {
  if (renderer) return renderer;
  renderer = new WebGLRenderer({ canvas: document.createElement("canvas"), antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.setSize(WIDTH, HEIGHT, false);
  return renderer;
}

function meshOf(position: number[], index: number[], colour: string, drawCount?: number): Mesh {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  if (drawCount !== undefined) geometry.setDrawRange(0, drawCount);
  return new Mesh(geometry, new MeshStandardMaterial({ color: new Color(colour), roughness: 0.75, side: DoubleSide }));
}

/**
 * A Library thumbnail drawn by the real engine: the server's mannequin and, when there is one, the garment it draped, seen from
 * the front as the 3D window sees them. Returns a PNG data URL; everything made for it is freed.
 */
export function renderLibraryThumbnail(body: MannequinMesh, garment: DrapedGarment | null, colour: string): string {
  const scene = new Scene();
  const meshes = [meshOf(body.position, body.index, BODY_COLOUR, body.heads?.bodyIndexCount)];
  for (const part of [...(garment?.parts ?? []), ...(garment?.under ?? [])]) meshes.push(meshOf(part.position, part.index, colour));
  for (const mesh of meshes) scene.add(mesh);
  scene.add(new HemisphereLight("#ffffff", "#505058", 1.6));
  const key = new DirectionalLight("#ffffff", 2.2);
  key.position.set(1.5, 2.5, 3);
  scene.add(key);
  // Frame what is there: the garment with the body round it.
  const box = new Box3();
  for (const mesh of meshes) box.expandByObject(mesh);
  const centre = box.getCenter(new Vector3()), extent = box.getSize(new Vector3());
  const fit = Math.max(extent.y, extent.x * (HEIGHT / WIDTH)) * 1.08;
  const distance = fit / 2 / Math.tan((FOV * Math.PI) / 360);
  const camera = new PerspectiveCamera(FOV, WIDTH / HEIGHT, 0.05, 50);
  camera.position.set(centre.x + distance * 0.12, centre.y + distance * 0.04, centre.z + distance);
  camera.lookAt(centre);
  const drawer = sharedRenderer();
  drawer.setClearColor(0x000000, 0);
  drawer.render(scene, camera);
  const url = drawer.domElement.toDataURL("image/png");
  for (const mesh of meshes) {
    mesh.geometry.dispose();
    (mesh.material as MeshStandardMaterial).dispose();
  }
  return url;
}
