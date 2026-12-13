// Campaign progress in localStorage: unlocked missions and stars.
const KEY = 'candi-agung-progress-v1';
export function loadProgress() {
  try { return JSON.parse(localStorage.getItem(KEY)) || { unlocked: 1, stars: {} }; }
  catch { return { unlocked: 1, stars: {} }; }
}
export function recordVictory(missionN, stars) {
  const p = loadProgress();
  p.unlocked = Math.max(p.unlocked, Math.min(12, missionN + 1));
  p.stars[missionN] = Math.max(p.stars[missionN] || 0, stars);
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ }
  return p;
}
export function completionPercent(progress) {
  const done = Object.keys(progress.stars).length;
  return Math.round(done / 12 * 100);
}
