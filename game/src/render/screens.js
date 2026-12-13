// Menu, mission select (12 missions), roster (8 classes) and result screens.
import { PAL } from './palette.js';
import { panel } from './hud.js';
import { roundRect, drawUnit } from './unit-art.js';
import { MISSIONS } from '../data/missions.js';
import { CLASS_LIST } from '../data/classes.js';
import { completionPercent } from '../core/save.js';
export function drawTitle(ctx, state) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.gold; ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText('CANDI AGUNG', 640, 150);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('— Barisan Terakhir —', 640, 202);
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Noesantara 2520 · Perompak langit menyerang gerbang candi', 640, 244);
  ctx.font = '17px Georgia, serif'; ctx.fillStyle = PAL.dim;
  ctx.fillText('Pimpin 8 kelas penjaga — Pendekar, Pemanah, Dukun Api, sampai Penunggang Hover Angkot —', 640, 276);
  ctx.fillText('lewat 12 misi, 5–6 gelombang, tanah tinggi, sungai, dan hutan jati yang mengubah rencana.', 640, 300);
  const p = state.progress;
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Kemajuan kampanye: ' + completionPercent(p) + '%  ·  Misi terbuka: ' + p.unlocked + '/12', 640, 344);
  menuButton(ctx, 490, 386, 300, 58, '▶  PILIH MISI (12)', true);
  menuButton(ctx, 490, 460, 300, 58, '♟  ROSTER 8 KELAS', false);
  menuButton(ctx, 490, 534, 300, 58, '⚔  LANGSUNG MISI ' + Math.min(12, p.unlocked), false);
  ctx.fillStyle = PAL.dim; ctx.font = '14.5px Georgia, serif';
  ctx.fillText('Mouse + keyboard · Klik petak biru untuk bergerak, musuh merah untuk menyerang · S = skill, Space = tunggu', 640, 650);
}
export function menuButton(ctx, x, y, w, h, label, primary) {
  ctx.fillStyle = primary ? '#7a4a14' : 'rgba(24,17,44,0.92)';
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 22px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 8);
}
export function drawMissionSelect(ctx, state) {
  ctx.textAlign = 'center'; ctx.fillStyle = PAL.gold; ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('PILIH MISI — 12 Pertempuran Gerbang', 640, 78);
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Kemajuan ' + completionPercent(state.progress) + '% · Selesaikan misi untuk membuka berikutnya · ★ dari gerbang & pasukan yang selamat', 640, 108);
  MISSIONS.forEach((m, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 70 + col * 292, y = 132 + row * 158, w = 272, h = 140;
    const unlocked = m.n <= state.progress.unlocked;
    panel(ctx, x, y, w, h);
    if (!unlocked) { ctx.fillStyle = 'rgba(10,8,20,0.55)'; roundRect(ctx, x, y, w, h, 10); ctx.fill(); }
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.gold; ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText(String(m.n), x + 16, y + 42);
    ctx.fillStyle = PAL.ink; ctx.font = 'bold 18.5px Georgia, serif';
    ctx.fillText(m.name, x + 58, y + 40);
    ctx.fillStyle = PAL.dim; ctx.font = '13.5px Georgia, serif';
    wrapText(ctx, m.objective, x + 16, y + 68, w - 32, 18);
    ctx.fillStyle = PAL.ink; ctx.font = 'bold 14.5px Georgia, serif';
    ctx.fillText(m.waves + ' gelombang · ' + m.squad.length + ' penjaga', x + 16, y + 112);
    const stars = state.progress.stars[m.n] || 0;
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(unlocked ? '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars) : '— terkunci —', x + 16, y + 134);
  });
  menuButton(ctx, 520, 622, 240, 52, '← KEMBALI', false);
}
export function drawRoster(ctx, state) {
  ctx.textAlign = 'center'; ctx.fillStyle = PAL.gold; ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('ROSTER — 8 Kelas Penjaga Candi', 640, 76);
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 16.5px Georgia, serif';
  ctx.fillText('Setiap kelas: siluet, jarak, dan skill sendiri. Kombinasikan: perisai di depan, pemanah di tangga, angkot menerjang.', 640, 106);
  CLASS_LIST.forEach((c, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 56 + col * 300, y = 126 + row * 248, w = 282, h = 230;
    panel(ctx, x, y, w, h);
    // Mini portrait using the real unit renderer on a fake tile state.
    const fakeState = { map: { rows: Array(10).fill('.............') , w: 13, h: 10 }, activeId: -1, time: state.time };
    const portraitScale = c.id === 'angkot' ? 0.95 : 1.3;
    ctx.save(); ctx.translate(x + 54 - 458 * portraitScale, y + 122 - 128 * portraitScale); ctx.scale(portraitScale, portraitScale);
    drawUnit(ctx, fakeState, { id: 100 + i, side: 'player', kind: c.id, cls: c, x: 0, y: 0, hp: c.hp, maxHp: c.hp, name: '', facing: 1, poison: 0 }, state.time);
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.gold; ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(c.name, x + 104, y + 44);
    ctx.fillStyle = PAL.dim; ctx.font = '14px Georgia, serif';
    ctx.fillText(c.role, x + 104, y + 66);
    ctx.fillStyle = PAL.ink; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('♥ ' + c.hp + '  Gerak ' + c.move + '  ⚡ ' + c.speed, x + 104, y + 94);
    ctx.fillText('Jarak ' + c.range[0] + '–' + c.range[1] + '  ⚔ ' + c.atk + '  DEF ' + c.def, x + 104, y + 118);
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 15.5px Georgia, serif';
    ctx.fillText('★ ' + c.skill, x + 18, y + 168);
    ctx.fillStyle = PAL.dim; ctx.font = '14px Georgia, serif';
    wrapText(ctx, c.skillText, x + 18, y + 192, w - 36, 19);
  });
  menuButton(ctx, 520, 632, 240, 52, '← KEMBALI', false);
}
export function drawResult(ctx, state) {
  const win = state.result === 'victory';
  ctx.fillStyle = 'rgba(12,8,26,0.72)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 340, 150, 600, 400);
  ctx.textAlign = 'center';
  ctx.fillStyle = win ? PAL.gold : PAL.red; ctx.font = 'bold 47px Georgia, serif';
  ctx.fillText(win ? 'GERBANG BERTAHAN!' : 'GERBANG JATUH…', 640, 238);
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 20px Georgia, serif';
  const m = state.mission;
  ctx.fillText('Misi ' + m.n + '/12 · ' + m.name + ' · ' + state.wave + '/' + m.waves + ' gelombang', 640, 282);
  ctx.font = '17.5px Georgia, serif'; ctx.fillStyle = PAL.dim;
  const alive = state.units.filter(u => u.side === 'player' && u.hp > 0).length;
  ctx.fillText('Perompak ditumbangkan: ' + state.kills + ' · Penjaga selamat: ' + alive + '/' + m.squad.length, 640, 322);
  ctx.fillText('Gerbang Timur: ' + state.gateHp + '/' + state.gateMax + ' HP · Giliran: ' + state.turn, 640, 350);
  if (win) {
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('★★★'.slice(0, state.stars || 1) + '☆☆☆'.slice(0, 3 - (state.stars || 1)), 640, 412);
    ctx.fillStyle = PAL.ink; ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(m.n >= 12 ? 'Fajar Noesantara terbit. Kampanye selesai 100%!' : 'Misi ' + (m.n + 1) + ' terbuka!', 640, 448);
  }
  menuButton(ctx, 400, 472, 220, 54, win && m.n < 12 ? '▶ MISI BERIKUT' : '↻ COBA LAGI', true);
  menuButton(ctx, 660, 472, 220, 54, '☰ PILIH MISI', false);
}
function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += word + ' ';
  }
  if (line) ctx.fillText(line, x, yy);
}
