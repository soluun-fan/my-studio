import { expect, type Page } from "playwright/test";
import { showBothWindows } from "./showBothWindows";
import { drawPolygon } from "./drawPolygon";
import { selectPiece } from "./selectPiece";
import { sewSeam } from "./sewSeam";
import { sheetSettled } from "./sheetSettled";
import { studioMenu } from "./studioMenu";
import { VIDEO_PARTS } from "./videoParts";

/** Video step 7: a 24 cm cuff, mirrored, sewn to the sleeve's 36 cm hem, so the sleeve gathers into it (C2); its ends closed. */
export async function videoStep7(page: Page) {
  const { cuff, sleeve } = VIDEO_PARTS;
  await drawPolygon(page, [...cuff.corners]);
  await selectPiece(page, cuff.id);
  await (await studioMenu(page, "2D Pattern", "Symmetric pattern")).click();
  await (await studioMenu(page, "2D Pattern", "Fit to window")).click();
  await sheetSettled(page);
  await (await studioMenu(page, "Sewing", "Segment sewing")).click();
  await sewSeam(page, [{ piece: sleeve.id, edge: 3, from: 0 }], [{ piece: cuff.id, edge: 0, from: 1 }]);
  await sewSeam(page, [{ piece: cuff.id, edge: 1, from: 0 }], [{ piece: cuff.id, edge: 3, from: 1 }]);
  await expect(page.getByText("Seams sewn by hand: 9")).toBeVisible();
  await page.keyboard.press("Escape");
  await showBothWindows(page);
}
