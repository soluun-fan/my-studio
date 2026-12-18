/** The 3D window alone, filling the screen (Esc leaves). */
export function fullScreen3d() {
  void document.querySelector(".studio-stage")?.requestFullscreen?.().catch(() => undefined);
}
