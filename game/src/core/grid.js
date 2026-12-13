// Isometric grid geometry: tile <-> screen conversion and picking.
export const TILE_W = 90, TILE_H = 45;
export const ORIGIN_X = 458, ORIGIN_Y = 128;
export function tileToScreen(x, y, height = 0) {
  return { sx: ORIGIN_X + (x - y) * TILE_W / 2, sy: ORIGIN_Y + (x + y) * TILE_H / 2 - height * 14 };
}
export function screenToTile(px, py, map) {
  let best = null, bestD = 1e9;
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    const { sx, sy } = tileToScreen(x, y);
    const d = Math.abs(px - sx) / (TILE_W / 2) + Math.abs(py - sy) / (TILE_H / 2);
    if (d < bestD) { bestD = d; best = { x, y }; }
  }
  return bestD <= 1.15 ? best : null;
}
export function manhattan(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
export function inBounds(map, x, y) { return x >= 0 && y >= 0 && x < map.w && y < map.h; }
export const DIRS = [[1,0],[-1,0],[0,1],[0,-1]];
