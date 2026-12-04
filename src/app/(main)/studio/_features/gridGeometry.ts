import { BufferGeometry, Float32BufferAttribute } from "three";
import type { PieceGrid } from "@/types/garment3d";

/**
 * Joins pattern grids into one mesh. `position` holds the garment as sewn; morph target 0 holds the
 * flat pattern, so the exploded view can unfold each piece into its 2D shape (influence 0 → 1).
 * `color` carries each grid's optional shade (soft fold shadows), white where a grid has none.
 */
export function gridGeometry(grids: PieceGrid[]): BufferGeometry {
  const wrapped: number[] = [];
  const flat: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (const grid of grids) {
    const base = wrapped.length / 3;
    const columns = grid.wrapped[0].length;
    grid.wrapped.forEach((row, rowIndex) =>
      row.forEach((point, column) => {
        const flatPoint = grid.flat[rowIndex][column];
        wrapped.push(point.x, point.y, point.z);
        flat.push(flatPoint.x, flatPoint.y, flatPoint.z);
        uvs.push(...grid.uv[rowIndex][column]);
        const shade = grid.shade?.[rowIndex]?.[column] ?? 1;
        colors.push(shade, shade, shade);
      }),
    );
    for (let row = 0; row < grid.wrapped.length - 1; row++) {
      for (let column = 0; column < columns - 1; column++) {
        const a = base + row * columns + column;
        const b = a + columns;
        if (grid.flip) indices.push(a, b, a + 1, a + 1, b, b + 1);
        else indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }

  const flatGeometry = new BufferGeometry();
  flatGeometry.setAttribute("position", new Float32BufferAttribute(flat, 3));
  flatGeometry.setIndex(indices);
  flatGeometry.computeVertexNormals();

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(wrapped, 3));
  geometry.userData.sewnPositions = new Float32Array(wrapped);
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.morphAttributes.position = [flatGeometry.getAttribute("position")];
  geometry.morphAttributes.normal = [flatGeometry.getAttribute("normal")];
  geometry.computeBoundingSphere();
  return geometry;
}
