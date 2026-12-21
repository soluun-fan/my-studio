import { expect, type Page } from "playwright/test";
import { showBothWindows } from "./showBothWindows";
import { drawPolygon } from "./drawPolygon";
import { selectPiece } from "./selectPiece";
import { sewSeam } from "./sewSeam";
import { sheetSettled } from "./sheetSettled";
import { studioMenu } from "./studioMenu";
import { VIDEO_PARTS } from "./videoParts";

/**
 * Video step 4: draw a sleeve, mirror it, set it in: the cap (two edges) sewn M:N to the front and back armholes, the underarm
 * closed; the mirror sleeve follows through linked sewing. The 3D threads (C3) show while a sewing tool is on, in WebGL only;
 * Sewing › Show sewing lines turns them off and on. Arrangement points (C6) are a `test.fixme`.
 */
export async function videoStep4(page: Page) {
  const { sleeve } = VIDEO_PARTS;
  await drawPolygon(page, [...sleeve.corners]);
  await selectPiece(page, sleeve.id);
  await (await studioMenu(page, "2D Pattern", "Symmetric pattern")).click();
  await (await studioMenu(page, "2D Pattern", "Fit to window")).click();
  await sheetSettled(page);
  await (await studioMenu(page, "Sewing", "Segment sewing")).click();
  await sewSeam(page, [{ piece: sleeve.id, edge: 0, from: 0 }, { piece: sleeve.id, edge: 1, from: 0 }], [{ piece: "free-1", edge: 2, from: 1 }, { piece: "free-2", edge: 3, from: 1 }]);
  await sewSeam(page, [{ piece: sleeve.id, edge: 4, from: 1 }], [{ piece: sleeve.id, edge: 2, from: 0 }]);
  await expect(page.getByText("Seams sewn by hand: 6")).toBeVisible();
  await page.keyboard.press("Escape");
  await showBothWindows(page);
  // Sewing › Show sewing lines (C3) hides the seams and threads and shows them again; a checked row shows a tick (an svg).
  for (const isShown of [false, true]) {
    await (await studioMenu(page, "Sewing", "Show sewing lines")).click();
    await expect((await studioMenu(page, "Sewing", "Show sewing lines")).locator("svg")).toHaveCount(isShown ? 1 : 0);
    await page.keyboard.press("Escape");
  }
}
