// Tactical minimap: terrain, gate, guardians (blue) and pirates (red).
import { panel } from './hud.js';
import { PAL } from './palette.js';
import { living } from '../sim/battle.js';
const CELL = 10, OX = 676, OY = 478;
const COLORS = { '.': '#4d7c4f', '=': '#b09a72', '^': '#9a8d7a', '~': '#2e7fa8', 'T': '#2f5d3a', '#': '#6d5f52', 'G': '#f2c14e', 'S': '#7a6a9a' };
export function drawMinimap(ctx, state) {
  panel(ctx, OX - 10, OY - 26, 13 * CELL + 20, 10 * CELL + 38);
  ctx.textAlign = 'left'; ctx.fillStyle = PAL.gold; ctx.font = 'bold 12.5px Georgia, serif';
  ctx.fillText('PETA TAKTIS', OX, OY - 10);
  state.map.rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      ctx.fillStyle = COLORS[ch] || '#4d7c4f';
      ctx.fillRect(OX + x * CELL, OY + y * CELL, CELL - 1, CELL - 1);
    });
  });
  for (const u of living(state)) {
    ctx.beginPath();
    ctx.arc(OX + u.x * CELL + CELL / 2, OY + u.y * CELL + CELL / 2, state.activeId === u.id ? 4.6 : 3.4, 0, Math.PI * 2);
    ctx.fillStyle = u.side === 'player' ? '#57b6ff' : '#ff5252';
    ctx.fill();
    ctx.strokeStyle = state.activeId === u.id ? '#fff3c4' : 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 1.4; ctx.stroke();
  }
}
