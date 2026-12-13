// Board rendering: terrain, range overlays, units in painter order, effects.
import { tileToScreen } from '../core/grid.js';
import { terrainChar, terrainAt } from '../data/terrain.js';
import { drawTerrainTile, diamond } from './terrain-art.js';
import { drawUnit } from './unit-art.js';
import { currentRange, targetsInRange } from '../sim/actions.js';
import { attackTiles } from '../core/pathfind.js';
import { activeUnit, living } from '../sim/battle.js';
export function drawBoard(ctx, state) {
  const time = state.time;
  for (let s = 0; s <= state.map.w + state.map.h - 2; s++) {
    for (let x = 0; x < state.map.w; x++) {
      const y = s - x;
      if (y < 0 || y >= state.map.h) continue;
      drawTerrainTile(ctx, terrainChar(state.map, x, y), x, y, time);
    }
  }
  drawOverlays(ctx, state);
  const units = living(state).slice().sort((a, b) => (a.x + a.y) - (b.x + b.y));
  for (const u of units) drawUnit(ctx, state, u, time);
  drawEffects(ctx, state);
  drawFloaters(ctx, state);
}
function drawOverlays(ctx, state) {
  const unit = activeUnit(state);
  if (!unit || unit.side !== 'player' || state.result) return;
  const hOf = (x, y) => terrainAt(state.map, x, y).height;
  if (!unit.moved && state.mode === 'move') {
    const range = currentRange(state, unit);
    for (const key of range.dist.keys()) {
      const [x, y] = key.split(',').map(Number);
      if (x === unit.x && y === unit.y) continue;
      const { sx, sy } = tileToScreen(x, y, hOf(x, y));
      diamond(ctx, sx, sy, 'rgba(87,182,255,0.34)', 'rgba(160,215,255,0.85)');
    }
  }
  // Attack range in red, from current tile; targets get a pulsing marker.
  const tiles = attackTiles(state, unit);
  for (const t of tiles) {
    const { sx, sy } = tileToScreen(t.x, t.y, hOf(t.x, t.y));
    diamond(ctx, sx, sy, 'rgba(255,82,82,0.20)', 'rgba(255,120,120,0.55)');
  }
  for (const e of targetsInRange(state, unit)) {
    const { sx, sy } = tileToScreen(e.x, e.y, hOf(e.x, e.y));
    const pulse = 1 + Math.sin(state.time * 6) * 0.12;
    ctx.beginPath(); ctx.ellipse(sx, sy + 4, 30 * pulse, 14 * pulse, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ff5252'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('⚔', sx + 26, sy - 52);
  }
  if (state.hover) {
    const { x, y } = state.hover;
    const { sx, sy } = tileToScreen(x, y, hOf(x, y));
    diamond(ctx, sx, sy, 'rgba(255,255,255,0.16)', '#ffffff');
  }
  if (state.mode === 'skill' && state.hover) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = state.hover.x + dx, y = state.hover.y + dy;
      if (x < 0 || y < 0 || x >= state.map.w || y >= state.map.h) continue;
      const { sx, sy } = tileToScreen(x, y, hOf(x, y));
      diamond(ctx, sx, sy, 'rgba(255,140,66,0.4)', '#ffb74d');
    }
  }
}
function drawEffects(ctx, state) {
  state.effects = state.effects.filter(e => state.time - e.born < 0.7);
  for (const e of state.effects) {
    const { sx, sy } = tileToScreen(e.x, e.y);
    const t = (state.time - e.born) / 0.7;
    ctx.save(); ctx.globalAlpha = 1 - t;
    if (e.type === 'slash') {
      ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(sx - 22, sy - 52); ctx.lineTo(sx + 22, sy - 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx + 20, sy - 54); ctx.lineTo(sx - 18, sy - 16); ctx.stroke();
    } else if (e.type === 'fire' || e.type === 'gatehit') {
      const g = ctx.createRadialGradient(sx, sy - 20, 4, sx, sy - 20, 70 * (0.5 + t));
      g.addColorStop(0, 'rgba(255,233,168,0.95)'); g.addColorStop(0.55, 'rgba(255,140,66,0.8)'); g.addColorStop(1, 'rgba(214,69,65,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy - 20, 70 * (0.5 + t), 0, Math.PI * 2); ctx.fill();
    } else if (e.type === 'arrows') {
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2.5;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(sx + i * 18 - 26, sy - 90 + t * 40); ctx.lineTo(sx + i * 18, sy - 30 + t * 40); ctx.stroke();
      }
    }
    ctx.restore();
  }
}
function drawFloaters(ctx, state) {
  state.floaters = state.floaters.filter(f => state.time - f.born < 1.6);
  for (const f of state.floaters) {
    const { sx, sy } = tileToScreen(f.x, f.y);
    const t = state.time - f.born;
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t / 1.6);
    ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 4;
    const y = sy - 84 - t * 34;
    ctx.strokeText(f.text, sx, y);
    ctx.fillStyle = f.color; ctx.fillText(f.text, sx, y);
    ctx.restore();
  }
}
