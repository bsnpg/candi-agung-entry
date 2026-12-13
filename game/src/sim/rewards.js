// Victory stars: one for winning, one for a healthy gate, one for keeping
// at least three quarters of the squad standing.
import { living } from './battle.js';
export function victoryStars(state) {
  const aliveFrac = living(state, 'player').length / state.mission.squad.length;
  return 1 + (state.gateHp >= 30 ? 1 : 0) + (aliveFrac >= 0.75 ? 1 : 0);
}
export function starText(stars) {
  return '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
}
