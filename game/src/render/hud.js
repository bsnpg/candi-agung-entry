// Battle HUD: mission banner, turn-order strip, unit card, damage preview,
// action buttons, combat log. Dense but every panel carries live numbers.
import { PAL } from './palette.js';
import { roundRect } from './unit-art.js';
import { activeUnit, living } from '../sim/battle.js';
import { previewAttack } from '../core/combat.js';
import { terrainAt } from '../data/terrain.js';
import { drawMinimap } from './minimap.js';
export const BUTTONS = [
  { id: 'skill', label: '★ Skill', x: 1010, y: 470, w: 118, h: 40 },
  { id: 'heal', label: '✚ Jamu', x: 1140, y: 470, w: 118, h: 40 },
  { id: 'wait', label: 'Tunggu', x: 1010, y: 518, w: 118, h: 40 },
  { id: 'menu', label: 'Pilih Misi', x: 1140, y: 518, w: 118, h: 40 },
];
export function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PAL.panel; roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 1.6; ctx.stroke();
}
export function drawHud(ctx, state) {
  drawTopBanner(ctx, state);
  drawTurnOrder(ctx, state);
  drawUnitCard(ctx, state);
  drawMinimap(ctx, state);
  drawLog(ctx, state);
  if (state.banner && state.time - (state.bannerBorn || 0) < 2.2) drawWaveBanner(ctx, state);
}
function drawTopBanner(ctx, state) {
  panel(ctx, 14, 10, 1252, 54);
  ctx.textAlign = 'left'; ctx.fillStyle = PAL.gold;
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('CANDI AGUNG: Barisan Terakhir', 28, 38);
  ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = PAL.ink;
  const m = state.mission;
  ctx.fillText('Misi ' + m.n + '/12 · ' + m.name, 28, 58);
  ctx.textAlign = 'center';
  ctx.font = 'bold 19px Georgia, serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText('⚑ ' + m.objective, 640, 34);
  ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = PAL.ink;
  ctx.fillText('Gelombang ' + state.wave + '/' + m.waves + '   ·   Giliran ' + state.turn +
    '   ·   Musuh tersisa ' + living(state, 'enemy').length + '   ·   Tumbang ' + state.kills, 640, 56);
  // Gate HP bar, top right
  ctx.textAlign = 'right'; ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = PAL.ink;
  ctx.fillText('Gerbang Timur ' + state.gateHp + '/' + state.gateMax + ' HP', 1252, 30);
  ctx.fillStyle = '#3a2c2c'; ctx.fillRect(1012, 38, 240, 13);
  ctx.fillStyle = state.gateHp > 25 ? '#58b368' : '#ff5252';
  ctx.fillRect(1012, 38, 240 * state.gateHp / state.gateMax, 13);
  ctx.strokeStyle = PAL.panelEdge; ctx.strokeRect(1012, 38, 240, 13);
}
function drawTurnOrder(ctx, state) {
  const order = [activeUnit(state), ...state.queue.map(id => state.units.find(u => u.id === id))]
    .filter(u => u && u.hp > 0).slice(0, 12);
  panel(ctx, 14, 70, 60 + order.length * 62, 58);
  ctx.textAlign = 'left'; ctx.fillStyle = PAL.dim; ctx.font = 'bold 11.5px Georgia, serif';
  ctx.fillText('URUTAN', 22, 90); ctx.fillText('GILIRAN', 22, 105);
  order.forEach((u, i) => {
    const x = 78 + i * 62, active = i === 0;
    ctx.fillStyle = active ? PAL.gold : (u.side === 'player' ? '#2c4a6e' : '#5e2c3a');
    roundRect(ctx, x, 76, 56, 46, 8); ctx.fill();
    ctx.strokeStyle = active ? '#fff3c4' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = active ? 2.5 : 1.2; ctx.stroke();
    ctx.fillStyle = active ? '#3a2a08' : PAL.ink; ctx.textAlign = 'center';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(u.name.slice(0, 7), x + 28, 93);
    ctx.font = '10.5px Georgia, serif';
    ctx.fillText(u.cls.name.split(' ')[0], x + 28, 107);
    ctx.font = 'bold 10.5px Georgia, serif';
    ctx.fillText('♥' + u.hp + ' ⚡' + u.cls.speed, x + 28, 119);
    if (i < order.length - 1) { ctx.fillStyle = PAL.dim; ctx.font = 'bold 14px Georgia, serif'; ctx.fillText('›', x + 59, 103); }
  });
}
function drawUnitCard(ctx, state) {
  const unit = activeUnit(state);
  panel(ctx, 996, 140, 270, 318);
  ctx.textAlign = 'left';
  if (!unit) { ctx.fillStyle = PAL.ink; ctx.font = 'bold 17px Georgia, serif'; ctx.fillText('Menyiapkan giliran…', 1012, 172); return; }
  const c = unit.cls;
  ctx.fillStyle = unit.side === 'player' ? PAL.blue : PAL.red;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(unit.side === 'player' ? 'GILIRAN PENJAGA' : 'GILIRAN PEROMPAK', 1012, 164);
  ctx.fillStyle = PAL.gold; ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(unit.name, 1012, 194);
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(c.name + ' · ' + (c.role || ''), 1012, 216);
  // HP bar
  ctx.fillStyle = '#3a2c2c'; ctx.fillRect(1012, 226, 238, 16);
  ctx.fillStyle = unit.hp / unit.maxHp > 0.4 ? '#58b368' : '#ff5252';
  ctx.fillRect(1012, 226, 238 * unit.hp / unit.maxHp, 16);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('HP ' + unit.hp + ' / ' + unit.maxHp, 1131, 239);
  ctx.textAlign = 'left'; ctx.font = 'bold 15.5px Georgia, serif'; ctx.fillStyle = PAL.ink;
  const high = terrainAt(state.map, unit.x, unit.y).height > 0 && c.range[1] >= 2;
  const rows = [
    'Gerak ' + c.move + (unit.moved ? ' (sudah)' : ''), 'Jarak ' + c.range[0] + '–' + (c.range[1] + (high ? 1 : 0)) + (high ? ' ↑' : ''),
    'Serang ' + c.atk, 'Bertahan ' + c.def + (unit.braced ? ' +6' : ''), 'Kecepatan ' + c.speed,
  ];
  rows.forEach((r, i) => ctx.fillText(r, 1012 + (i % 2) * 124, 266 + Math.floor(i / 2) * 24));
  if (c.skill) {
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 15.5px Georgia, serif';
    ctx.fillText('★ ' + c.skill + (unit.skillCd > 0 ? ' (cd ' + unit.skillCd + ')' : ' — siap!'), 1012, 344);
    ctx.fillStyle = PAL.dim; ctx.font = '13.5px Georgia, serif';
    ctx.fillText(c.skillText, 1012, 364);
  }
  const terr = terrainAt(state.map, unit.x, unit.y);
  ctx.fillStyle = PAL.dim; ctx.font = '13.5px Georgia, serif';
  ctx.fillText('Berdiri di: ' + terr.name, 1012, 388);
  ctx.fillText(terr.note, 1012, 407);
  ctx.fillStyle = '#aee2ff'; ctx.font = 'bold 14.5px Georgia, serif';
  const hint = unit.side !== 'player' ? 'Perompak bergerak…' :
    state.mode === 'skill' ? 'Klik area target skill (3×3)' :
    !unit.moved ? 'Klik petak biru untuk bergerak' : 'Klik musuh merah untuk menyerang';
  ctx.fillText(hint, 1012, 434);
  // Damage preview when hovering an enemy
  const hoverUnit = state.hover && state.units.find(u => u.hp > 0 && u.x === state.hover.x && u.y === state.hover.y);
  if (unit.side === 'player' && hoverUnit && hoverUnit.side === 'enemy') {
    const p = previewAttack(state, unit, hoverUnit);
    panel(ctx, 996, 574, 270, 92);
    ctx.fillStyle = PAL.red; ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText('⚔ Pratinjau: ' + unit.name + ' → ' + hoverUnit.name, 1010, 598);
    ctx.fillStyle = PAL.ink; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('Damage ' + p.dmg + ' · Kena ' + p.hit + '%' + (p.lethal ? ' · MEMATIKAN!' : ''), 1010, 622);
    ctx.fillStyle = PAL.dim; ctx.font = '13.5px Georgia, serif';
    ctx.fillText(p.counter > 0 ? 'Balasan musuh: -' + p.counter + ' HP' : 'Tanpa balasan' +
      (p.highGround ? ' · tanah tinggi!' : '') + (p.cover ? ' · musuh berlindung' : ''), 1010, 644);
  }
  for (const b of BUTTONS) {
    const disabled = unit.side !== 'player' || (b.id === 'skill' && unit.skillCd > 0);
    ctx.fillStyle = disabled ? '#3a3350' : '#5a3d1e';
    roundRect(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.strokeStyle = disabled ? '#555' : PAL.gold; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = disabled ? '#999' : '#ffe9a8';
    ctx.font = 'bold 16.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 26);
  }
}
function drawLog(ctx, state) {
  panel(ctx, 14, 592, 640, 116);
  ctx.textAlign = 'left'; ctx.fillStyle = PAL.gold; ctx.font = 'bold 13.5px Georgia, serif';
  ctx.fillText('CATATAN PERTEMPURAN', 28, 614);
  ctx.font = '14.5px Georgia, serif';
  state.log.slice(0, 4).forEach((line, i) => {
    ctx.fillStyle = i === 0 ? PAL.ink : PAL.dim;
    ctx.fillText('• ' + line, 28, 638 + i * 19);
  });
  ctx.fillStyle = PAL.dim; ctx.font = '12.5px Georgia, serif';
  ctx.fillText('Mouse: klik petak/musuh · Keyboard: panah + Enter, S skill, Space tunggu, Esc menu', 676, 700);
}
function drawWaveBanner(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,30,0.55)'; ctx.fillRect(0, 300, 1280, 92);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(state.banner, 640, 360);
  ctx.restore();
}
