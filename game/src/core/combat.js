// Damage preview and resolution: terrain cover, high ground, counters.
import { terrainAt } from '../data/terrain.js';
import { manhattan } from './grid.js';
export function previewAttack(state, attacker, defender, bonus = 0) {
  const aT = terrainAt(state.map, attacker.x, attacker.y);
  const dT = terrainAt(state.map, defender.x, defender.y);
  let hit = 88 - dT.cover;
  if (aT.height > dT.height) hit += 15;
  if (aT.id === 'river') hit -= 10;
  hit = Math.max(35, Math.min(99, hit));
  const dmg = Math.max(1, attacker.cls.atk + bonus - defender.cls.def - (defender.braced ? 6 : 0));
  const dist = manhattan(attacker, defender);
  const canCounter = defender.hp > dmg && dist >= defender.cls.range[0] && dist <= defender.cls.range[1];
  const counter = canCounter ? Math.max(1, Math.floor((defender.cls.atk - attacker.cls.def) / 2)) : 0;
  return { hit, dmg, counter, lethal: dmg >= defender.hp, highGround: aT.height > dT.height, cover: dT.cover };
}
export function resolveAttack(state, attacker, defender, bonus = 0) {
  const p = previewAttack(state, attacker, defender, bonus);
  const roll = Math.floor(state.rng() * 100);
  const events = [];
  if (roll < p.hit) {
    defender.hp = Math.max(0, defender.hp - p.dmg);
    events.push({ type: 'hit', unit: defender, amount: p.dmg, lethal: defender.hp === 0 });
    if (defender.hp > 0 && p.counter > 0) {
      attacker.hp = Math.max(0, attacker.hp - p.counter);
      events.push({ type: 'counter', unit: attacker, amount: p.counter, lethal: attacker.hp === 0 });
    }
  } else {
    events.push({ type: 'miss', unit: defender, amount: 0, why: p.cover > 0 ? 'berlindung di ' + terrainAt(state.map, defender.x, defender.y).name : 'menghindar' });
  }
  return { preview: p, events };
}
export function healAmount(healer) { return 16; }
