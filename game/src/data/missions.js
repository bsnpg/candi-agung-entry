// Twelve missions defending the gates of Candi Agung, Noesantara 2520.
// Maps are 13x10. Player deploys on the left (temple side), sky pirates
// pour in from the right in waves. Each mission ends: clear every wave.
const MAP_A = [
  'TTT....~~....',
  'T..==..~~..T.',
  '..^^==.~~....',
  '.^^#G==~~..T.',
  '.^^#G===~~...',
  '..^^==.~~..T.',
  '...==..~~....',
  'T.S==..~~..T.',
  'TT...==~~....',
  '.....==~~..T.',
];
const MAP_B = [
  '..TT....TTT..',
  '.T..====...T.',
  '....=^^=..T..',
  '^^#G=^^=.....',
  '^^#G===~~..T.',
  '^^#G=^^=~~...',
  '....=^^=~~.T.',
  '.S..====.....',
  '..T....TT..T.',
  '.....~~......',
];
const MAP_C = [
  '....~~...TTT.',
  '.T..~~..T....',
  '..^^~~....T..',
  '.^^#G==......',
  '.^^#G===..TT.',
  '..^^==~~.....',
  '....=~~..T...',
  '.T.S=~~......',
  'TT..=~~..T.T.',
  '....~~.......',
];
export const MISSIONS = [
  { n:1,  name:'Gerbang Timur',      map:MAP_A, waves:3, squad:['pendekar','tombak','pemanah','tabib'], objective:'Tahan Gerbang Timur', foe:0 },
  { n:2,  name:'Sungai Berkabut',    map:MAP_C, waves:3, squad:['pendekar','pemanah','perisai','tabib','pemburu'], objective:'Jangan biarkan perompak menyeberang', foe:1 },
  { n:3,  name:'Tangga Seribu',      map:MAP_B, waves:4, squad:['tombak','pemanah','dukun','perisai','tabib'], objective:'Kuasai tangga candi', foe:1 },
  { n:4,  name:'Pasar Langit',       map:MAP_A, waves:4, squad:['angkot','pendekar','pemanah','tabib','pemburu'], objective:'Hover angkot tiba! Terjang mereka', foe:2 },
  { n:5,  name:'Hutan Jati Terbakar',map:MAP_C, waves:4, squad:['dukun','tombak','perisai','pemanah','tabib','pendekar'], objective:'Padamkan serangan dari hutan', foe:2 },
  { n:6,  name:'Drone di Atas Stupa',map:MAP_B, waves:5, squad:['pemburu','pemanah','angkot','tabib','tombak','perisai'], objective:'Jatuhkan drone karat', foe:3 },
  { n:7,  name:'Raksasa Besi',       map:MAP_A, waves:5, squad:['perisai','dukun','pemanah','pendekar','tabib','tombak'], objective:'Tumbangkan Raksasa Besi', foe:3 },
  { n:8,  name:'Gerhana di Pelataran',map:MAP_C,waves:5, squad:['pendekar','dukun','pemburu','tabib','angkot','pemanah'], objective:'Bertahan saat gerhana', foe:4 },
  { n:9,  name:'Barisan Terakhir',   map:MAP_B, waves:5, squad:['pendekar','tombak','pemanah','perisai','tabib','dukun','pemburu','angkot'], objective:'Tahan Gerbang Timur — semua kelas turun', foe:4 },
  { n:10, name:'Kapten Langit Turun',map:MAP_A, waves:5, squad:['pendekar','tombak','pemanah','perisai','tabib','dukun','pemburu','angkot'], objective:'Kalahkan Kapten Langit', foe:5 },
  { n:11, name:'Badai di Menara',    map:MAP_C, waves:6, squad:['pendekar','tombak','pemanah','perisai','tabib','dukun','pemburu','angkot'], objective:'Enam gelombang, satu gerbang', foe:6 },
  { n:12, name:'Fajar Noesantara',   map:MAP_B, waves:6, squad:['pendekar','tombak','pemanah','perisai','tabib','dukun','pemburu','angkot'], objective:'Pertempuran terakhir sebelum fajar', foe:7 },
];
export function missionByNumber(n) { return MISSIONS[Math.max(1, Math.min(12, n)) - 1]; }
export function waveComposition(mission, wave) {
  // Enemy kinds per wave: grows with mission foe level and wave number.
  const base = ['perompak', 'perompak', 'penembak'];
  if (mission.foe >= 2) base.push('penembak');
  if (mission.foe >= 3) base.push('drone');
  if (wave >= 3) base.push('perompak');
  if (mission.foe >= 3 && wave >= 3) base.push('brute');
  if (wave >= 4) base.push('drone');
  if (mission.foe >= 5 && wave === mission.waves) base.push('kapten');
  if (mission.foe >= 6 && wave >= 5) base.push('brute');
  return base;
}
