// Guardian names: one named hero per class, so the turn order reads like a roster.
export const HERO_NAMES = {
  pendekar: 'Raka', tombak: 'Bima', pemanah: 'Sinta', perisai: 'Gajah',
  tabib: 'Dewi', dukun: 'Kala', pemburu: 'Rimba', angkot: 'Udin',
};
export const PIRATE_NAMES = ['Vex', 'Mara', 'Kargo', 'Sable', 'Rusk', 'Nila', 'Odo', 'Tara', 'Jago', 'Wulan', 'Bara', 'Sinta-9'];
export function heroName(kind) { return HERO_NAMES[kind] || kind; }
export function pirateName(i) { return PIRATE_NAMES[i % PIRATE_NAMES.length]; }
