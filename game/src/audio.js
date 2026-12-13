// Tiny WebAudio sound effects, created on first user gesture.
let ctx = null;
export function unlockAudio() {
  if (!ctx && typeof window !== 'undefined' && window.AudioContext) ctx = new window.AudioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
const TONES = { step:[220,0.05,'triangle'], hit:[140,0.12,'square'], miss:[520,0.08,'sine'],
  kill:[90,0.3,'sawtooth'], heal:[660,0.2,'sine'], shield:[330,0.15,'triangle'],
  boom:[70,0.35,'sawtooth'], wait:[440,0.06,'sine'], turn:[880,0.07,'sine'], win:[784,0.4,'triangle'] };
export function sfx(name) {
  if (!ctx) return;
  const [freq, dur, type] = TONES[name] || TONES.turn;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur);
}
