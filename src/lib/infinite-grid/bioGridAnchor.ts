import { BIO_COLS, BIO_ROWS, getBioGridIndices } from "@/lib/projects";

/**
 * Centroid of tile centers in the reserved bio block, in the same world units as
 * {@link GridManager.createTiles} (startX / startY / per-tile x,y).
 */
export function getBioWorldAnchor(
  gridCols: number,
  gridRows: number,
  tileSpace: number,
): { x: number; y: number } {
  const { bioColStart, bioRowStart } = getBioGridIndices(gridCols, gridRows);
  const startX = -((gridCols - 1) / 2) * tileSpace;
  const startY = ((gridRows - 1) / 2) * tileSpace;

  let sumX = 0;
  let sumY = 0;
  let count = 0;
  for (let row = bioRowStart; row < bioRowStart + BIO_ROWS; row++) {
    for (let col = bioColStart; col < bioColStart + BIO_COLS; col++) {
      sumX += startX + col * tileSpace;
      sumY += startY - row * tileSpace;
      count++;
    }
  }
  if (count === 0) return { x: 0, y: 0 };
  return { x: sumX / count, y: sumY / count };
}
