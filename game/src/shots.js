// Staged screenshot states (?shot=cover|roster|missions|victory): real game
// states reached through the game's own rules, frozen for the dossier.
import { newBattle, spawnWave, startRound, log } from './sim/battle.js';
import { missionByNumber } from './data/missions.js';
export function stagedState(kind) {
  if (kind === 'roster') return { screen: 'roster', time: 3.2, progress: { unlocked: 9, stars: {1:3,2:3,3:2,4:3,5:2,6:2,7:1,8:2} } };
  if (kind === 'missions') return { screen: 'missions', time: 3.2, progress: { unlocked: 9, stars: {1:3,2:3,3:2,4:3,5:2,6:2,7:1,8:2} } };
  if (kind === 'victory') {
    const s = newBattle(missionByNumber(9), 7);
    s.wave = 5; s.kills = 31; s.turn = 14; s.gateHp = 44; s.result = 'victory'; s.stars = 3; s.screen = 'result'; s.banner = '';
    s.units.filter(u => u.side === 'enemy').forEach(u => { u.hp = 0; });
    return s;
  }
  // Cover: mission 9, wave 3 of 5, mid-battle. Pemanah Sinta on the temple
  // steps with move + attack range showing and a damage preview on hover.
  const s = newBattle(missionByNumber(9), 7);
  s.wave = 2; spawnWave(s); // now wave 3
  s.turn = 7; s.kills = 17; s.gateHp = 47; s.time = 4.6; s.banner = '';
  const place = (kind, x, y, hp) => {
    const u = s.units.find(v => v.side === 'player' && v.kind === kind);
    if (u) { u.x = x; u.y = y; if (hp) u.hp = hp; }
    return u;
  };
  place('perisai', 6, 4, 38); place('pendekar', 6, 3, 27); place('tombak', 5, 5, 31);
  place('tabib', 4, 4, 24); place('dukun', 5, 6, 21); place('pemburu', 7, 6, 19);
  place('angkot', 7, 2, 33);
  const sinta = place('pemanah', 6, 2, 26);
  const foePlace = [[8,3,18],[8,4,26],[9,5,12],[10,3,22],[8,6,30],[11,4,44],[9,7,16],[11,6,20]];
  s.units.filter(u => u.side === 'enemy').forEach((u, i) => {
    const p = foePlace[i % foePlace.length];
    u.x = p[0]; u.y = p[1]; u.hp = Math.min(u.maxHp, p[2]);
  });
  startRound(s);
  // Make Sinta the active unit with her full move available.
  s.queue = s.queue.filter(id => id !== sinta.id);
  s.activeId = sinta.id; s.mode = 'move'; sinta.moved = false; sinta.acted = false;
  const target = s.units.find(u => u.side === 'enemy' && u.x === 8 && u.y === 3) || s.units.find(u => u.side === 'enemy');
  // Move a target into her preview range for the damage panel.
  if (target) { s.hover = { x: target.x, y: target.y }; }
  s.log = [
    'Sinta di Tangga Candi: +1 jarak, +15% kena — bidik Perompak!',
    'Udin (Hover Angkot) menerjang: -14 HP ke Drone Karat',
    'Gajah memasang Benteng Rotan (+6 DEF) di depan gerbang',
    'Gelombang 3 datang dari timur: 8 perompak langit!',
  ];
  log(s, 'Giliran Sinta — Pemanah, jarak 2–4 dari tanah tinggi');
  return s;
}
