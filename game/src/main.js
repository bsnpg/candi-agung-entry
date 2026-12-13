// Candi Agung: Barisan Terakhir — boot, screen routing, render loop.
// A complete turn-based tactics game: 12 missions, 8 guardian classes,
// initiative turn order, terrain that changes the plan, waves at the gate.
import { drawBackdrop } from './render/terrain-art.js';
import { drawBoard } from './render/board.js';
import { drawHud } from './render/hud.js';
import { drawTitle, drawMissionSelect, drawRoster, drawResult } from './render/screens.js';
import { newBattle, activeUnit, living } from './sim/battle.js';
import { missionByNumber } from './data/missions.js';
import { loadProgress, recordVictory } from './core/save.js';
import { attachInput, battleClick, battleButton, runEnemyTurns } from './ui/input.js';
import { useSkill, waitTurn, tryMove, tryAttack, targetsInRange } from './sim/actions.js';
import { stagedState } from './shots.js';
import { victoryStars } from './sim/rewards.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const app = {
  state: shot ? stagedState(shot) : { screen: 'title', time: 0, progress: loadProgress() },
  showMissions() { this.state = { screen: 'missions', time: this.state.time || 0, progress: loadProgress() }; },
  showTitle() { this.state = { screen: 'title', time: this.state.time || 0, progress: loadProgress() }; },
  startMission(n) {
    this.state = newBattle(missionByNumber(n), 7);
    this.state.bannerBorn = this.state.time;
    sfx('turn');
  },
  afterAction(fromEnemy = false) {
    const s = this.state;
    if (s.result === 'victory' && !s.recorded) {
      s.recorded = true;
      s.stars = victoryStars(s);
      recordVictory(s.mission.n, s.stars);
      sfx('win');
    }
    if (!fromEnemy && s.screen === 'battle' && !s.result && activeUnit(s)?.side === 'enemy') runEnemyTurns(this);
    updateStatus(s);
  },
  click(x, y) {
    const s = this.state;
    if (s.screen === 'title') {
      if (inRect(x, y, 490, 386, 300, 58)) this.showMissions();
      else if (inRect(x, y, 490, 460, 300, 58)) this.state = { screen: 'roster', time: s.time, progress: loadProgress() };
      else if (inRect(x, y, 490, 534, 300, 58)) this.startMission(Math.min(12, loadProgress().unlocked));
      return;
    }
    if (s.screen === 'missions') {
      for (let i = 0; i < 12; i++) {
        const col = i % 4, row = Math.floor(i / 4);
        if (inRect(x, y, 70 + col * 292, 132 + row * 158, 272, 140) && i + 1 <= s.progress.unlocked) {
          this.startMission(i + 1); return;
        }
      }
      if (inRect(x, y, 520, 622, 240, 52)) this.showTitle();
      return;
    }
    if (s.screen === 'roster') { if (inRect(x, y, 520, 632, 240, 52)) this.showTitle(); return; }
    if (s.screen === 'result') {
      if (inRect(x, y, 400, 472, 220, 54)) this.startMission(s.result === 'victory' && s.mission.n < 12 ? s.mission.n + 1 : s.mission.n);
      else if (inRect(x, y, 660, 472, 220, 54)) this.showMissions();
      return;
    }
    if (s.screen === 'battle') battleClick(this, x, y);
  },
  key(k) {
    const s = this.state;
    if (k === 'Escape') { if (s.screen === 'battle') this.showMissions(); else this.showTitle(); return; }
    if (s.screen !== 'battle') {
      if (k === 'Enter' && s.screen === 'title') this.showMissions();
      return;
    }
    const unit = activeUnit(s);
    if (!unit || unit.side !== 'player') return;
    if (k === 's' || k === 'S') { battleButton(this, 'skill'); return; }
    if (k === ' ') { waitTurn(s, unit); this.afterAction(); return; }
    const cursor = s.hover || { x: unit.x, y: unit.y };
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    if (step) {
      s.hover = { x: Math.max(0, Math.min(12, cursor.x + step[0])), y: Math.max(0, Math.min(9, cursor.y + step[1])) };
      return;
    }
    if (k === 'Enter' && s.hover) {
      const target = s.units.find(u => u.hp > 0 && u.x === s.hover.x && u.y === s.hover.y);
      if (s.mode === 'skill') { useSkill(s, unit, s.hover); this.afterAction(); }
      else if (target && target.side === 'enemy' && targetsInRange(s, unit).includes(target)) { tryAttack(s, unit, target); this.afterAction(); }
      else if (tryMove(s, unit, s.hover.x, s.hover.y)) this.afterAction();
    }
  },
};
function inRect(x, y, rx, ry, w, h) { return x >= rx && x <= rx + w && y >= ry && y <= ry + h; }
function updateStatus(s) {
  const el = document.getElementById('status');
  if (!el || s.screen !== 'battle') return;
  const u = activeUnit(s);
  el.textContent = 'Misi ' + s.mission.n + ' gelombang ' + s.wave + '/' + s.mission.waves +
    ', gerbang ' + s.gateHp + ' HP' + (u ? ', giliran ' + u.name : '');
}
attachInput(canvas, app);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const s = app.state;
  if (!shot) s.time = (s.time || 0) + dt;
  drawBackdrop(ctx, 1280, 720, s.time || 0);
  if (s.screen === 'title') drawTitle(ctx, s);
  else if (s.screen === 'missions') drawMissionSelect(ctx, s);
  else if (s.screen === 'roster') drawRoster(ctx, s);
  else {
    drawBoard(ctx, s);
    drawHud(ctx, s);
    if (s.screen === 'result') drawResult(ctx, s);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
