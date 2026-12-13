// Player actions: move, attack, class skill, heal, wait.
import { movementRange, pathTo, attackTiles } from '../core/pathfind.js';
import { resolveAttack, healAmount } from '../core/combat.js';
import { manhattan } from '../core/grid.js';
import { living, log, addFloater, onDeath, endActivation } from './battle.js';
import { sfx } from '../audio.js';
export function currentRange(state, unit) {
  return unit.moved ? { dist: new Map(), prev: new Map() } : movementRange(state, unit, unit.cls.move);
}
export function tryMove(state, unit, tx, ty) {
  if (unit.moved) return false;
  const range = currentRange(state, unit);
  const path = pathTo(range, unit, tx, ty);
  if (!path || (tx === unit.x && ty === unit.y)) return false;
  unit.x = tx; unit.y = ty; unit.moved = true; state.mode = 'act';
  sfx('step');
  log(state, unit.name + ' bergerak ke (' + tx + ',' + ty + ')');
  return true;
}
export function targetsInRange(state, unit) {
  const tiles = attackTiles(state, unit);
  return living(state, 'enemy').filter(e => tiles.some(t => t.x === e.x && t.y === e.y));
}
export function tryAttack(state, unit, target, bonus = 0, noCounter = false) {
  if (!targetsInRange(state, unit).includes(target) && bonus === 0) return false;
  const savedHp = target.hp;
  const { events } = resolveAttack(state, unit, target, bonus);
  for (const ev of events) {
    if (noCounter && ev.type === 'counter') { unit.hp += ev.amount; continue; }
    if (ev.type === 'miss') { addFloater(state, ev.unit, 'MELESET', '#cfd8dc'); log(state, unit.name + ' menyerang ' + target.name + ' — meleset, ' + ev.why); sfx('miss'); }
    else {
      addFloater(state, ev.unit, '-' + ev.amount, ev.type === 'counter' ? '#ffd166' : '#ff8a80');
      log(state, (ev.type === 'counter' ? target.name + ' membalas' : unit.name + ' menyerang ' + target.name) + ': -' + ev.amount + ' HP');
      sfx(ev.lethal ? 'kill' : 'hit');
      if (ev.lethal) onDeath(state, ev.unit);
    }
  }
  state.effects.push({ type: 'slash', x: target.x, y: target.y, born: state.time });
  void savedHp;
  endActivation(state);
  return true;
}
export function tryHeal(state, unit, ally) {
  if (manhattan(unit, ally) > 2 || ally.hp >= ally.maxHp) return false;
  const amount = Math.min(healAmount(unit), ally.maxHp - ally.hp);
  ally.hp += amount;
  addFloater(state, ally, '+' + amount + ' HP', '#8be28b');
  log(state, unit.name + ' memberi Jamu Agung ke ' + ally.name + ': +' + amount + ' HP');
  sfx('heal');
  endActivation(state);
  return true;
}
export function useSkill(state, unit, targetTile) {
  if (unit.skillCd > 0) return false;
  const kind = unit.kind;
  if (kind === 'perisai') {
    unit.braced = true; unit.skillCd = 3;
    addFloater(state, unit, 'BENTENG ROTAN +6 DEF', '#ffd166');
    log(state, unit.name + ' memasang Benteng Rotan (+6 DEF)');
    sfx('shield'); endActivation(state); return true;
  }
  if (kind === 'tabib') {
    const ally = living(state, 'player').filter(a => a !== unit && manhattan(unit, a) <= 2 && a.hp < a.maxHp)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (!ally) return false;
    unit.skillCd = 2;
    return tryHeal(state, unit, ally);
  }
  if (kind === 'pemanah' || kind === 'dukun') {
    if (!targetTile) { state.mode = 'skill'; return true; }
    const dmg = kind === 'dukun' ? 10 : 7;
    let hitAny = false;
    for (const e of living(state, 'enemy')) {
      if (Math.abs(e.x - targetTile.x) <= 1 && Math.abs(e.y - targetTile.y) <= 1) {
        e.hp = Math.max(0, e.hp - dmg); hitAny = true;
        addFloater(state, e, '-' + dmg, '#ffb74d');
        if (e.hp === 0) onDeath(state, e);
      }
    }
    state.effects.push({ type: kind === 'dukun' ? 'fire' : 'arrows', x: targetTile.x, y: targetTile.y, born: state.time });
    log(state, unit.name + ' memakai ' + unit.cls.skill + '!');
    sfx('boom'); unit.skillCd = 3; endActivation(state);
    return hitAny || true;
  }
  const target = targetsInRange(state, unit).sort((a, b) => a.hp - b.hp)[0];
  if (!target) return false;
  unit.skillCd = 3;
  if (kind === 'pendekar') return tryAttack(state, unit, target, 6, true);
  if (kind === 'angkot') return tryAttack(state, unit, target, 8);
  if (kind === 'pemburu') {
    target.poison = 5;
    addFloater(state, target, 'KERACUNAN IPuh', '#9be15d');
    log(state, unit.name + ' meniup Racun Ipuh ke ' + target.name);
    sfx('hit'); endActivation(state); return true;
  }
  if (kind === 'tombak') {
    const behind = living(state, 'enemy').find(e => e !== target &&
      e.x === target.x + Math.sign(target.x - unit.x) && e.y === target.y + Math.sign(target.y - unit.y));
    const ok = tryAttack(state, unit, target, 2);
    if (ok && behind && behind.hp > 0) {
      behind.hp = Math.max(0, behind.hp - 8);
      addFloater(state, behind, '-8 tembus', '#ff8a80');
      if (behind.hp === 0) onDeath(state, behind);
    }
    return ok;
  }
  return false;
}
export function waitTurn(state, unit) {
  log(state, unit.name + ' menunggu dan berjaga.');
  sfx('wait');
  endActivation(state);
}
