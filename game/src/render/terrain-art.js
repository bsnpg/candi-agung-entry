// Procedural isometric terrain: temple steps, river, jati forest, gate.
import { tileToScreen, TILE_W, TILE_H } from '../core/grid.js';
import { PAL, shade } from './palette.js';
export function diamond(ctx, sx, sy, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(sx, sy - TILE_H / 2); ctx.lineTo(sx + TILE_W / 2, sy);
  ctx.lineTo(sx, sy + TILE_H / 2); ctx.lineTo(sx - TILE_W / 2, sy);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}
function block(ctx, sx, sy, h, top, side) {
  ctx.beginPath();
  ctx.moveTo(sx - TILE_W / 2, sy); ctx.lineTo(sx, sy + TILE_H / 2); ctx.lineTo(sx, sy + TILE_H / 2 - h); ctx.lineTo(sx - TILE_W / 2, sy - h);
  ctx.closePath(); ctx.fillStyle = shade(side, 0.72); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(sx + TILE_W / 2, sy); ctx.lineTo(sx, sy + TILE_H / 2); ctx.lineTo(sx, sy + TILE_H / 2 - h); ctx.lineTo(sx + TILE_W / 2, sy - h);
  ctx.closePath(); ctx.fillStyle = shade(side, 0.52); ctx.fill();
  diamond(ctx, sx, sy - h, top, 'rgba(0,0,0,0.25)');
}
export function drawTerrainTile(ctx, ch, x, y, time) {
  const { sx, sy } = tileToScreen(x, y);
  const checker = (x + y) % 2 === 0;
  if (ch === '^') { block(ctx, sx, sy, 16, checker ? PAL.steps : shade(PAL.steps, 0.92), PAL.steps); return; }
  if (ch === '#') { block(ctx, sx, sy, 46, shade(PAL.wall, 1.1), PAL.wall); drawCarving(ctx, sx, sy - 30); return; }
  if (ch === 'G') { block(ctx, sx, sy, 58, PAL.gate, PAL.gate); if (y === 4) drawGate(ctx, sx, sy - 58); return; }
  const base = ch === '~' ? PAL.river : ch === '=' ? PAL.path : ch === 'T' ? PAL.forest
    : ch === 'S' ? PAL.shrine : (checker ? PAL.grassA : PAL.grassB);
  diamond(ctx, sx, sy, base, 'rgba(10,20,10,0.35)');
  if (ch === '~') drawRiverSparkle(ctx, sx, sy, time, x, y);
  if (ch === '=') drawPathStones(ctx, sx, sy, x, y);
  if (ch === 'T') drawJatiTree(ctx, sx, sy, x, y);
  if (ch === 'S') drawShrine(ctx, sx, sy, time);
  if (ch === '.') drawGrassTufts(ctx, sx, sy, x, y);
}
function drawCarving(ctx, sx, sy) {
  ctx.strokeStyle = 'rgba(242,193,78,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(sx, sy, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.stroke();
}
function drawGate(ctx, sx, sy) {
  ctx.fillStyle = '#5d4423';
  ctx.fillRect(sx - 20, sy - 34, 9, 36); ctx.fillRect(sx + 11, sy - 34, 9, 36);
  ctx.fillStyle = PAL.gold; ctx.fillRect(sx - 26, sy - 42, 52, 9);
  ctx.beginPath(); ctx.moveTo(sx - 26, sy - 42); ctx.lineTo(sx, sy - 58); ctx.lineTo(sx + 26, sy - 42); ctx.closePath();
  ctx.fillStyle = '#a63d2f'; ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('GERBANG', sx, sy - 46);
}
function drawRiverSparkle(ctx, sx, sy, time, x, y) {
  ctx.strokeStyle = 'rgba(190,235,255,0.65)'; ctx.lineWidth = 2;
  const w = Math.sin(time * 2 + x * 1.7 + y) * 6;
  ctx.beginPath(); ctx.moveTo(sx - 18 + w, sy - 3); ctx.lineTo(sx + 2 + w, sy - 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx - 4 - w, sy + 7); ctx.lineTo(sx + 16 - w, sy + 7); ctx.stroke();
}
function drawPathStones(ctx, sx, sy, x, y) {
  ctx.fillStyle = 'rgba(90,74,50,0.5)';
  const o = ((x * 13 + y * 7) % 9) - 4;
  ctx.beginPath(); ctx.ellipse(sx + o, sy + 2, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(sx - o - 8, sy - 6, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
}
function drawJatiTree(ctx, sx, sy, x, y) {
  const s = 0.9 + ((x * 31 + y * 17) % 10) / 40;
  ctx.fillStyle = '#4a3520'; ctx.fillRect(sx - 3, sy - 26 * s, 6, 28 * s);
  for (const [ox, oy, r, c] of [[0,-44,22,'#2e6b3e'],[-15,-34,15,'#357a46'],[15,-34,15,'#285c35'],[0,-56,14,'#3f8a4f']]) {
    ctx.beginPath(); ctx.arc(sx + ox * s, sy + oy * s, r * s, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
  }
}
function drawShrine(ctx, sx, sy, time) {
  block(ctx, sx, sy, 10, PAL.shrine, PAL.shrine);
  const glow = 0.6 + Math.sin(time * 3) * 0.25;
  ctx.beginPath(); ctx.arc(sx, sy - 30, 8, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,220,130,' + glow + ')'; ctx.fill();
  ctx.fillStyle = '#3a2c5a'; ctx.fillRect(sx - 2, sy - 24, 4, 14);
}
function drawGrassTufts(ctx, sx, sy, x, y) {
  ctx.strokeStyle = 'rgba(140,200,120,0.7)'; ctx.lineWidth = 1.6;
  const o = ((x * 19 + y * 11) % 17) - 8;
  for (const dx of [-4, 0, 4]) {
    ctx.beginPath(); ctx.moveTo(sx + o + dx, sy + 6); ctx.lineTo(sx + o + dx * 1.6, sy - 3); ctx.stroke();
  }
}
export function drawBackdrop(ctx, w, h, time) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, PAL.skyTop); g.addColorStop(0.45, PAL.skyMid); g.addColorStop(0.72, PAL.skyGlow); g.addColorStop(1, '#2c1e3e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,214,150,0.9)';
  ctx.beginPath(); ctx.arc(920, 92, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241738'; ctx.fillRect(0, 612, w, h - 612);
  ctx.fillStyle = 'rgba(77,124,79,0.5)';
  for (let i = 0; i < 60; i++) ctx.fillRect((i * 211) % w, 620 + (i * 37) % 84, 26, 4);
  ctx.fillStyle = 'rgba(255,240,210,0.85)';
  for (let i = 0; i < 46; i++) {
    const sx = (i * 173) % w, sy = (i * 67) % 150;
    ctx.fillRect(sx, sy, 2, 2);
  }
  // Distant candi silhouettes and a hover angkot crossing the dusk.
  ctx.fillStyle = 'rgba(28,18,48,0.85)';
  for (const [bx, bh] of [[60,120],[150,86],[1130,110],[1210,76]]) {
    ctx.beginPath();
    ctx.moveTo(bx - 34, 250); ctx.lineTo(bx - 16, 250 - bh * 0.6); ctx.lineTo(bx - 8, 250 - bh);
    ctx.lineTo(bx + 8, 250 - bh); ctx.lineTo(bx + 16, 250 - bh * 0.6); ctx.lineTo(bx + 34, 250);
    ctx.closePath(); ctx.fill();
  }
  const ax = ((time * 26) % (w + 240)) - 120;
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(ax, 74, 54, 18);
  ctx.fillStyle = '#274b63'; ctx.fillRect(ax + 6, 78, 42, 8);
  ctx.fillStyle = 'rgba(120,220,255,0.7)'; ctx.fillRect(ax + 4, 94, 46, 3);
}
