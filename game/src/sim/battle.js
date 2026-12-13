// Battle state: deployment, waves, initiative order, win/lose.
import { CLASSES, ENEMIES } from '../data/classes.js';
import { heroName, pirateName } from '../data/names.js';
import { waveComposition } from '../data/missions.js';
import { makeRng } from '../core/rng.js';
let nextId = 1;
export function makeUnit(side, kind, x, y, scale = 0, nameIdx = 0) {
  const cls = side === 'player' ? CLASSES[kind] : ENEMIES[kind];
  const hp = cls.hp + (side === 'enemy' ? scale * 2 : 0);
  return {
    id: nextId++, side, kind, cls, x, y, hp, maxHp: hp,
    name: side === 'player' ? heroName(kind) : pirateName(nameIdx),
    moved: false, acted: false, braced: false, poison: 0, skillCd: 0, facing: side === 'player' ? 1 : -1,
  };
}
const DEPLOY = [[1,2],[1,4],[1,6],[2,3],[2,5],[0,4],[2,7],[0,2]];
export function newBattle(mission, seed = 7) {
  nextId = 1;
  const state = {
    screen: 'battle', mission, seed, rng: makeRng(seed * 7919 + mission.n),
    map: { rows: mission.map, w: 13, h: 10 },
    units: [], wave: 0, turn: 1, queue: [], activeId: null,
    gateHp: 60, gateMax: 60, log: [], effects: [], floaters: [],
    hover: null, selectedTile: null, mode: 'move', result: null,
    kills: 0, spawned: 0, time: 0, anim: null, banner: '',
  };
  mission.squad.forEach((kind, i) => {
    const [x, y] = DEPLOY[i % DEPLOY.length];
    state.units.push(makeUnit('player', kind, x, y));
  });
  spawnWave(state);
  startRound(state);
  log(state, 'Misi ' + mission.n + ': ' + mission.name + ' — ' + mission.objective);
  return state;
}
export function spawnWave(state) {
  state.wave++;
  const kinds = waveComposition(state.mission, state.wave);
  const spots = [[12,1],[12,3],[12,5],[12,7],[11,2],[11,6],[12,4],[11,4],[12,8],[11,8]];
  kinds.forEach((kind, i) => {
    const [x, y] = spots[i % spots.length];
    if (state.units.some(u => u.hp > 0 && u.x === x && u.y === y)) return;
    state.units.push(makeUnit('enemy', kind, x, y, state.mission.foe, state.spawned++));
  });
  state.banner = 'GELOMBANG ' + state.wave + ' / ' + state.mission.waves;
  log(state, 'Gelombang ' + state.wave + ' datang dari timur: ' + kinds.length + ' perompak langit!');
}
export function living(state, side) { return state.units.filter(u => u.hp > 0 && (!side || u.side === side)); }
export function activeUnit(state) { return state.units.find(u => u.id === state.activeId) || null; }
export function startRound(state) {
  for (const u of living(state)) { u.moved = false; u.acted = false; }
  state.queue = living(state).sort((a, b) => b.cls.speed - a.cls.speed || a.id - b.id).map(u => u.id);
  advance(state);
}
export function advance(state) {
  while (state.queue.length) {
    const id = state.queue.shift();
    const u = state.units.find(x => x.id === id);
    if (u && u.hp > 0) {
      state.activeId = id; state.mode = 'move';
      if (u.poison > 0) { u.hp = Math.max(0, u.hp - u.poison); addFloater(state, u, '-' + u.poison + ' racun', '#9be15d'); if (u.hp === 0) { onDeath(state, u); continue; } }
      if (u.skillCd > 0) u.skillCd--;
      return u;
    }
  }
  state.activeId = null;
  return null;
}
export function endActivation(state) {
  const u = activeUnit(state);
  if (u) { u.acted = true; u.moved = true; }
  checkEnd(state);
  if (state.result) return;
  if (!advance(state)) {
    state.turn++;
    if (living(state, 'enemy').length === 0 && state.wave < state.mission.waves) spawnWave(state);
    startRound(state);
  }
}
export function onDeath(state, unit) {
  if (unit.side === 'enemy') state.kills++;
  log(state, unit.name + ' (' + unit.cls.name + ') tumbang!');
  addFloater(state, unit, 'TUMBANG', '#ff6b6b');
  checkEnd(state);
}
export function checkEnd(state) {
  if (state.result) return;
  if (state.gateHp <= 0) state.result = 'defeat-gate';
  else if (living(state, 'player').length === 0) state.result = 'defeat-squad';
  else if (state.wave >= state.mission.waves && living(state, 'enemy').length === 0) state.result = 'victory';
  if (state.result) state.screen = 'result';
}
export function log(state, text) { state.log.unshift(text); state.log = state.log.slice(0, 6); }
export function addFloater(state, unit, text, color) {
  state.floaters.push({ x: unit.x, y: unit.y, text, color, born: state.time });
}
