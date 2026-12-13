// Enemy AI: advance on the gate, strike the weakest reachable guardian,
// ranged kinds keep their distance, brutes batter the gate when adjacent.
import { movementRange, attackTiles } from './pathfind.js';
import { resolveAttack, previewAttack } from './combat.js';
import { manhattan } from './grid.js';
import { living, log, addFloater, onDeath } from '../sim/battle.js';
export function enemyActivation(state, unit) {
  const players = living(state, 'player');
  if (!players.length) return;
  const gateTiles = [];
  state.map.rows.forEach((row, y) => { [...row].forEach((c, x) => { if (c === 'G') gateTiles.push({ x, y }); }); });
  const range = movementRange(state, unit, unit.cls.move);
  let best = null;
  for (const key of range.dist.keys()) {
    const [x, y] = key.split(',').map(Number);
    const ghost = { ...unit, x, y };
    for (const p of players) {
      const d = manhattan(ghost, p);
      if (d >= unit.cls.range[0] && d <= unit.cls.range[1]) {
        const pv = previewAttack(state, ghost, p);
        const score = pv.dmg * pv.hit / 100 + (pv.lethal ? 40 : 0) - pv.counter;
        if (!best || score > best.score) best = { x, y, target: p, score };
      }
    }
    // Gate pressure: standing next to the gate lets a pirate batter it.
    const gateDist = Math.min(...gateTiles.map(g => manhattan({ x, y }, g)));
    if (gateDist === 1) {
      const score = 18;
      if (!best || score > best.score) best = { x, y, target: 'gate', score };
    }
  }
  if (best) {
    unit.x = best.x; unit.y = best.y; unit.moved = true;
    if (best.target === 'gate') {
      const dmg = Math.max(1, unit.cls.atk - 6);
      state.gateHp = Math.max(0, state.gateHp - dmg);
      log(state, unit.name + ' menghantam Gerbang Timur! -' + dmg + ' HP gerbang');
      state.effects.push({ type: 'gatehit', x: gateTiles[0].x, y: gateTiles[0].y, born: state.time });
    } else {
      strike(state, unit, best.target);
    }
    return;
  }
  // No attack reachable: move toward nearest guardian (or the gate).
  let dest = { x: unit.x, y: unit.y }, bestScore = 1e9;
  for (const key of range.dist.keys()) {
    const [x, y] = key.split(',').map(Number);
    const nearPlayer = Math.min(...players.map(p => manhattan({ x, y }, p)));
    const nearGate = Math.min(...gateTiles.map(g => manhattan({ x, y }, g)));
    const score = Math.min(nearPlayer, nearGate + 1) * 10 + range.dist.get(key);
    if (score < bestScore) { bestScore = score; dest = { x, y }; }
  }
  unit.x = dest.x; unit.y = dest.y; unit.moved = true;
  const tiles = attackTiles(state, unit);
  const target = players.find(p => tiles.some(t => t.x === p.x && t.y === p.y));
  if (target) strike(state, unit, target);
}
function strike(state, attacker, defender) {
  const { events } = resolveAttack(state, attacker, defender);
  for (const ev of events) {
    if (ev.type === 'miss') { addFloater(state, ev.unit, 'MELESET', '#cfd8dc'); log(state, attacker.name + ' menyerang ' + defender.name + ' — meleset, ' + ev.why); }
    else {
      addFloater(state, ev.unit, '-' + ev.amount, ev.type === 'counter' ? '#ffd166' : '#ff8a80');
      log(state, (ev.type === 'counter' ? defender.name + ' membalas' : attacker.name + ' menyerang ' + defender.name) + ': -' + ev.amount + ' HP');
      if (ev.lethal) onDeath(state, ev.unit);
    }
  }
  state.effects.push({ type: 'slash', x: defender.x, y: defender.y, born: state.time });
}
