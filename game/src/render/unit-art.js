// Unit silhouettes: every class reads differently at a glance — keris,
// spear, bow, shield, herb basket, fire staff, blowpipe, hover angkot.
import { tileToScreen } from '../core/grid.js';
import { terrainAt } from '../data/terrain.js';
import { PAL, shade } from './palette.js';
export function drawUnit(ctx, state, unit, time) {
  const h = terrainAt(state.map, unit.x, unit.y).height;
  const { sx, sy } = tileToScreen(unit.x, unit.y, h);
  const bob = Math.sin(time * 3 + unit.id * 1.3) * 1.6;
  const baseY = sy - 4 + bob * 0.3;
  ctx.beginPath(); ctx.ellipse(sx, sy + 4, 20, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  const isActive = state.activeId === unit.id;
  if (isActive) {
    ctx.beginPath(); ctx.ellipse(sx, sy + 4, 27 + Math.sin(time * 5) * 3, 12, 0, 0, Math.PI * 2);
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.ellipse(sx, sy + 4, 23, 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = unit.side === 'player' ? 'rgba(87,182,255,0.8)' : 'rgba(255,107,107,0.85)';
    ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.save();
  ctx.translate(sx, baseY); ctx.scale(1.18, 1.18); ctx.translate(-sx, -baseY);
  if (unit.cls.weapon === 'angkot') drawAngkot(ctx, sx, baseY, time);
  else if (unit.cls.weapon === 'drone') drawDrone(ctx, sx, baseY - 16, time);
  else drawFigure(ctx, unit, sx, baseY);
  ctx.restore();
  if (unit.name) drawNamePlate(ctx, unit, sx, baseY - (unit.cls.weapon === 'angkot' ? 70 : 74));
}
function drawFigure(ctx, unit, sx, baseY) {
  const c = unit.cls, f = unit.facing;
  const big = unit.kind === 'brute' ? 1.35 : 1;
  // Robe / armour body
  ctx.beginPath();
  ctx.moveTo(sx - 13 * big, baseY); ctx.lineTo(sx - 8 * big, baseY - 30 * big);
  ctx.lineTo(sx + 8 * big, baseY - 30 * big); ctx.lineTo(sx + 13 * big, baseY);
  ctx.closePath(); ctx.fillStyle = c.color; ctx.fill();
  ctx.strokeStyle = c.dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = c.dark; ctx.fillRect(sx - 9 * big, baseY - 16 * big, 18 * big, 5);
  // Head with headband / helmet
  ctx.beginPath(); ctx.arc(sx, baseY - 39 * big, 9 * big, 0, Math.PI * 2);
  ctx.fillStyle = '#e8b98a'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
  ctx.fillStyle = c.dark; ctx.fillRect(sx - 9 * big, baseY - 47 * big, 18 * big, 6 * big);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(sx + f * 3 - 1.5, baseY - 40 * big, 3, 3);
  drawWeapon(ctx, unit, sx, baseY, f, big);
  if (unit.braced) {
    ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(sx, baseY - 24, 26, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  }
}
function drawWeapon(ctx, unit, sx, baseY, f, big) {
  const w = unit.cls.weapon, hx = sx + f * 12, hy = baseY - 24;
  ctx.lineCap = 'round';
  if (w === 'keris' || w === 'cutlass' || w === 'saber') {
    ctx.strokeStyle = '#dfe6ee'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(hx, hy);
    ctx.quadraticCurveTo(hx + f * 14, hy - 8, hx + f * 20, hy - 20); ctx.stroke();
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(hx - f * 4, hy + 4); ctx.lineTo(hx, hy); ctx.stroke();
  } else if (w === 'spear') {
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(sx - f * 8, baseY - 2); ctx.lineTo(sx + f * 20, baseY - 58); ctx.stroke();
    ctx.fillStyle = '#dfe6ee';
    ctx.beginPath(); ctx.moveTo(sx + f * 20, baseY - 66); ctx.lineTo(sx + f * 26, baseY - 54); ctx.lineTo(sx + f * 15, baseY - 52); ctx.closePath(); ctx.fill();
  } else if (w === 'bow') {
    ctx.strokeStyle = '#6e4520'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(hx + f * 4, hy - 4, 19, -1.25, 1.25, f < 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.4;
    const ex = hx + f * 4 + Math.cos(1.25) * 19 * f;
    ctx.beginPath(); ctx.moveTo(ex, hy - 4 - Math.sin(1.25) * 19); ctx.lineTo(ex, hy - 4 + Math.sin(1.25) * 19); ctx.stroke();
    ctx.strokeStyle = '#dfe6ee'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(hx - f * 8, hy - 4); ctx.lineTo(hx + f * 24, hy - 4); ctx.stroke();
  } else if (w === 'shield') {
    ctx.beginPath();
    ctx.moveTo(sx + f * 6, baseY - 42); ctx.lineTo(sx + f * 26, baseY - 38);
    ctx.lineTo(sx + f * 24, baseY - 6); ctx.lineTo(sx + f * 8, baseY - 2);
    ctx.closePath(); ctx.fillStyle = '#a9743f'; ctx.fill();
    ctx.strokeStyle = '#5d3d1e'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(sx + f * 16, baseY - 22, 6, 0, Math.PI * 2);
    ctx.fillStyle = PAL.gold; ctx.fill();
  } else if (w === 'herb') {
    ctx.fillStyle = '#7a9a4d'; ctx.fillRect(hx - 2, hy - 4, 16, 13);
    ctx.fillStyle = '#a8c686';
    for (const dx of [2, 8, 13]) { ctx.beginPath(); ctx.arc(hx + dx, hy - 7, 4.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#d64541'; ctx.fillRect(sx - 3, baseY - 34, 6, 14); ctx.fillRect(sx - 7, baseY - 30, 14, 6);
  } else if (w === 'staff') {
    ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(hx, baseY); ctx.lineTo(hx + f * 6, baseY - 56); ctx.stroke();
    const g = ctx.createRadialGradient(hx + f * 6, baseY - 62, 2, hx + f * 6, baseY - 62, 15);
    g.addColorStop(0, '#ffe9a8'); g.addColorStop(0.5, '#ff8c42'); g.addColorStop(1, 'rgba(214,69,65,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx + f * 6, baseY - 62, 15, 0, Math.PI * 2); ctx.fill();
  } else if (w === 'blowpipe') {
    ctx.strokeStyle = '#5d7a3a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(sx, baseY - 38); ctx.lineTo(sx + f * 34, baseY - 34); ctx.stroke();
    ctx.fillStyle = '#9be15d'; ctx.beginPath(); ctx.arc(sx + f * 36, baseY - 34, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (w === 'rifle') {
    ctx.strokeStyle = '#333'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(hx - f * 8, hy + 6); ctx.lineTo(hx + f * 26, hy - 8); ctx.stroke();
    ctx.fillStyle = '#6e4520'; ctx.fillRect(hx - f * 12, hy + 2, 10, 6);
  } else if (w === 'hammer') {
    ctx.strokeStyle = '#5a4028'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(hx, hy + 8); ctx.lineTo(hx + f * 16, hy - 26); ctx.stroke();
    ctx.fillStyle = '#8d99a6'; ctx.fillRect(hx + f * 16 - 11, hy - 40, 24, 16);
    ctx.strokeStyle = '#4c565f'; ctx.lineWidth = 2; ctx.strokeRect(hx + f * 16 - 11, hy - 40, 24, 16);
  }
  void big;
}
function drawAngkot(ctx, sx, baseY, time) {
  const hover = Math.sin(time * 4) * 2.5;
  const y = baseY - 14 + hover;
  ctx.fillStyle = 'rgba(120,220,255,0.55)';
  ctx.beginPath(); ctx.ellipse(sx, baseY + 2, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  roundRect(ctx, sx - 36, y - 26, 72, 28, 8); ctx.fill();
  ctx.strokeStyle = '#96700f'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#274b63'; roundRect(ctx, sx - 28, y - 22, 50, 13, 4); ctx.fill();
  ctx.fillStyle = '#3fa7d6'; ctx.fillRect(sx - 36, y - 8, 72, 6);
  ctx.fillStyle = '#a63d2f'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('ANGKOT 2520', sx, y + 12);
  // Driver head
  ctx.beginPath(); ctx.arc(sx + 14, y - 30, 8, 0, Math.PI * 2); ctx.fillStyle = '#e8b98a'; ctx.fill();
  ctx.fillStyle = '#a63d2f'; ctx.fillRect(sx + 6, y - 38, 16, 6);
}
function drawDrone(ctx, sx, y, time) {
  ctx.fillStyle = '#8d99a6'; roundRect(ctx, sx - 17, y - 9, 34, 18, 7); ctx.fill();
  ctx.strokeStyle = '#4c565f'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ff5252'; ctx.beginPath(); ctx.arc(sx - 6, y, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(220,230,240,0.85)'; ctx.lineWidth = 3;
  const spin = Math.sin(time * 40) * 16;
  ctx.beginPath(); ctx.moveTo(sx - 24, y - 14); ctx.lineTo(sx - 24 + spin, y - 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx + 24, y - 14); ctx.lineTo(sx + 24 - spin, y - 14); ctx.stroke();
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawNamePlate(ctx, unit, sx, y) {
  const label = unit.name + ' · ' + unit.cls.name;
  ctx.font = 'bold 11.5px Georgia, serif';
  const w = Math.max(64, ctx.measureText(label).width + 12);
  ctx.fillStyle = 'rgba(18,12,34,0.82)';
  roundRect(ctx, sx - w / 2, y - 13, w, 26, 6); ctx.fill();
  ctx.strokeStyle = unit.side === 'player' ? 'rgba(87,182,255,0.7)' : 'rgba(255,107,107,0.7)';
  ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = PAL.ink; ctx.textAlign = 'center';
  ctx.fillText(label, sx, y - 1);
  // HP bar with numbers
  const bw = w - 14, frac = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = '#3a2c2c'; ctx.fillRect(sx - bw / 2, y + 3, bw, 6);
  ctx.fillStyle = frac > 0.5 ? '#58b368' : frac > 0.25 ? '#f2c14e' : '#ff5252';
  ctx.fillRect(sx - bw / 2, y + 3, bw * frac, 6);
  ctx.font = 'bold 9.5px Georgia, serif'; ctx.fillStyle = '#fff';
  ctx.fillText(unit.hp + '/' + unit.maxHp, sx, y + 8.5);
  if (unit.poison > 0) { ctx.fillStyle = '#9be15d'; ctx.font = 'bold 11px Georgia, serif'; ctx.fillText('☠', sx + w / 2 - 2, y - 8); }
  void shade;
}
