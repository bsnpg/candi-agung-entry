// Dijkstra movement range over terrain costs; occupied tiles block.
import { terrainAt } from '../data/terrain.js';
import { inBounds, DIRS } from './grid.js';
export function movementRange(state, unit, movePoints) {
  const key = (x, y) => x + ',' + y;
  const dist = new Map([[key(unit.x, unit.y), 0]]);
  const prev = new Map();
  const queue = [{ x: unit.x, y: unit.y, d: 0 }];
  const occupied = new Set(state.units.filter(u => u.hp > 0 && u !== unit).map(u => key(u.x, u.y)));
  while (queue.length) {
    queue.sort((a, b) => a.d - b.d);
    const cur = queue.shift();
    if (cur.d > dist.get(key(cur.x, cur.y))) continue;
    for (const [dx, dy] of DIRS) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!inBounds(state.map, nx, ny) || occupied.has(key(nx, ny))) continue;
      const t = terrainAt(state.map, nx, ny);
      if (!t.passable) continue;
      const nd = cur.d + t.cost;
      if (nd > movePoints) continue;
      if (nd < (dist.get(key(nx, ny)) ?? 1e9)) {
        dist.set(key(nx, ny), nd);
        prev.set(key(nx, ny), key(cur.x, cur.y));
        queue.push({ x: nx, y: ny, d: nd });
      }
    }
  }
  return { dist, prev };
}
export function pathTo(range, unit, tx, ty) {
  const key = (x, y) => x + ',' + y;
  if (!range.dist.has(key(tx, ty))) return null;
  const path = [];
  let cur = key(tx, ty);
  while (cur && cur !== key(unit.x, unit.y)) {
    const [x, y] = cur.split(',').map(Number);
    path.unshift({ x, y });
    cur = range.prev.get(cur);
  }
  return path;
}
export function attackTiles(state, unit, fromX = unit.x, fromY = unit.y) {
  // Tiles the unit could strike from a position, honouring high ground.
  const cls = unit.cls;
  const high = terrainAt(state.map, fromX, fromY).height > 0;
  const maxR = cls.range[1] + (high && cls.range[1] >= 2 ? 1 : 0);
  const tiles = [];
  for (let y = 0; y < state.map.h; y++) for (let x = 0; x < state.map.w; x++) {
    const d = Math.abs(x - fromX) + Math.abs(y - fromY);
    if (d >= cls.range[0] && d <= maxR) tiles.push({ x, y });
  }
  return tiles;
}
