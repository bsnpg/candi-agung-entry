// Mouse + keyboard input for menus and battle.
import { screenToTile } from '../core/grid.js';
import { BUTTONS } from '../render/hud.js';
import { activeUnit } from '../sim/battle.js';
import { tryMove, tryAttack, tryHeal, useSkill, waitTurn, targetsInRange } from '../sim/actions.js';
import { enemyActivation } from '../core/ai.js';
import { endActivation } from '../sim/battle.js';
import { unlockAudio, sfx } from '../audio.js';
export function attachInput(canvas, app) {
  const pos = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * 1280 / r.width, y: (ev.clientY - r.top) * 720 / r.height };
  };
  canvas.addEventListener('mousemove', (ev) => {
    const p = pos(ev);
    if (app.state.screen === 'battle') app.state.hover = screenToTile(p.x, p.y, app.state.map);
  });
  canvas.addEventListener('click', (ev) => {
    unlockAudio();
    const p = pos(ev);
    app.click(p.x, p.y);
  });
  window.addEventListener('keydown', (ev) => {
    unlockAudio();
    app.key(ev.key);
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(ev.key)) ev.preventDefault();
  });
}
export function battleClick(app, x, y) {
  const state = app.state;
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { battleButton(app, b.id); return; }
  }
  const unit = activeUnit(state);
  if (!unit || unit.side !== 'player' || state.result) return;
  const tile = screenToTile(x, y, state.map);
  if (!tile) return;
  state.hover = tile;
  if (state.mode === 'skill') { useSkill(state, unit, tile); app.afterAction(); return; }
  const clicked = state.units.find(u => u.hp > 0 && u.x === tile.x && u.y === tile.y);
  if (clicked && clicked.side === 'enemy' && targetsInRange(state, unit).includes(clicked)) {
    tryAttack(state, unit, clicked); app.afterAction(); return;
  }
  if (clicked && clicked.side === 'player' && unit.kind === 'tabib' && clicked !== unit) {
    if (tryHeal(state, unit, clicked)) { app.afterAction(); return; }
  }
  if (tryMove(state, unit, tile.x, tile.y)) { app.afterAction(); return; }
  sfx('miss');
}
export function battleButton(app, id) {
  const state = app.state;
  const unit = activeUnit(state);
  if (id === 'menu') { app.showMissions(); return; }
  if (!unit || unit.side !== 'player') return;
  if (id === 'skill') { useSkill(state, unit, null); app.afterAction(); }
  else if (id === 'heal') {
    if (unit.kind === 'tabib') { useSkill(state, unit, null); app.afterAction(); }
    else sfx('miss');
  }
  else if (id === 'wait') { waitTurn(state, unit); app.afterAction(); }
}
export function runEnemyTurns(app) {
  // Resolve consecutive enemy activations with a short stagger for readability.
  const step = () => {
    const state = app.state;
    if (state.screen !== 'battle' || state.result) { app.afterAction(); return; }
    const unit = activeUnit(state);
    if (!unit || unit.side !== 'enemy') { app.afterAction(); return; }
    enemyActivation(state, unit);
    endActivation(state);
    app.afterAction(true);
    if (!state.result && activeUnit(state)?.side === 'enemy') setTimeout(step, 420);
  };
  setTimeout(step, 380);
}
