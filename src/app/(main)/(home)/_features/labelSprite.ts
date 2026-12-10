import { CanvasTexture, Sprite, SpriteMaterial } from "three";

/** Label size on screen (fraction of the view height) and its canvas resolution (px). */
const SCREEN_HEIGHT = 0.026;
const CANVAS_HEIGHT = 48;

/**
 * A draft point's chalk label (dot + name) as a sprite that keeps its size on screen, anchored on the dot.
 * Drawn on a canvas in a monospace face, so no DOM rides along with the 3D scene.
 */
export function labelSprite(name: string, color: string): Sprite {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const font = `500 ${CANVAS_HEIGHT * 0.5}px ui-monospace, "JetBrains Mono", Menlo, monospace`;
  let width = CANVAS_HEIGHT * 2;
  if (context) {
    context.font = font;
    width = Math.ceil(CANVAS_HEIGHT * 0.75 + context.measureText(name).width + 8);
  }
  canvas.width = width;
  canvas.height = CANVAS_HEIGHT;
  if (context) {
    context.font = font;
    context.fillStyle = color;
    context.beginPath();
    context.arc(CANVAS_HEIGHT * 0.25, CANVAS_HEIGHT / 2, CANVAS_HEIGHT * 0.09, 0, Math.PI * 2);
    context.fill();
    context.textBaseline = "middle";
    context.fillText(name, CANVAS_HEIGHT * 0.5, CANVAS_HEIGHT / 2 - 6);
  }
  const material = new SpriteMaterial({ map: new CanvasTexture(canvas), transparent: true, depthTest: false, sizeAttenuation: false });
  const sprite = new Sprite(material);
  sprite.center.set((CANVAS_HEIGHT * 0.25) / width, 0.5);
  sprite.scale.set((SCREEN_HEIGHT * width) / CANVAS_HEIGHT, SCREEN_HEIGHT, 1);
  sprite.renderOrder = 3;
  sprite.visible = false;
  return sprite;
}
