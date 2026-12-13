// Dusk palette of Noesantara 2520: indigo sky, temple gold, teal river.
export const PAL = {
  skyTop: '#1b1435', skyMid: '#3a2560', skyGlow: '#e8845c',
  panel: 'rgba(24,17,44,0.92)', panelEdge: '#c9a24b', ink: '#f5ecd7', dim: '#cbbf9f',
  gold: '#f2c14e', red: '#ff6b6b', blue: '#57b6ff', green: '#8be28b',
  grassA: '#4d7c4f', grassB: '#426e45', path: '#b09a72', steps: '#9a8d7a',
  river: '#2e7fa8', forest: '#2f5d3a', wall: '#6d5f52', gate: '#8a6d3b', shrine: '#7a6a9a',
};
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
