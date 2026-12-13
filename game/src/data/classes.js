// Eight guardian classes of the temple squad, each with a distinct silhouette,
// weapon, movement, attack range and one signature skill.
export const CLASSES = {
  pendekar:  { id:'pendekar',  name:'Pendekar',        role:'Pedang keris',   hp:34, move:5, range:[1,1], atk:13, def:4, speed:8,  color:'#e8b13c', dark:'#8a5f14', skill:'Sabetan Pusaka', skillText:'Serangan +6, tidak bisa dibalas', weapon:'keris' },
  tombak:    { id:'tombak',    name:'Tombak',          role:'Tombak panjang', hp:36, move:4, range:[1,2], atk:12, def:5, speed:6,  color:'#3fa7d6', dark:'#1d5a78', skill:'Tusuk Barisan',  skillText:'Menembus 2 musuh segaris',        weapon:'spear' },
  pemanah:   { id:'pemanah',   name:'Pemanah',         role:'Busur cendana',  hp:26, move:4, range:[2,3], atk:12, def:2, speed:9,  color:'#58b368', dark:'#2c6638', skill:'Hujan Anak Panah', skillText:'Panah ke area 3x3, dmg 7',      weapon:'bow' },
  perisai:   { id:'perisai',   name:'Penjaga Perisai', role:'Perisai rotan',  hp:48, move:3, range:[1,1], atk:9,  def:8, speed:4,  color:'#c96f4a', dark:'#7a3c22', skill:'Benteng Rotan',  skillText:'+6 DEF sampai giliran berikut',   weapon:'shield' },
  tabib:     { id:'tabib',     name:'Tabib',           role:'Jamu penyembuh', hp:27, move:4, range:[1,2], atk:7,  def:3, speed:7,  color:'#e8e3d5', dark:'#8f8672', skill:'Jamu Agung',     skillText:'Sembuhkan kawan 16 HP (jarak 2)', weapon:'herb' },
  dukun:     { id:'dukun',     name:'Dukun Api',       role:'Api mantra',     hp:25, move:4, range:[2,3], atk:15, def:2, speed:6,  color:'#d64541', dark:'#7e201d', skill:'Bara Kawah',     skillText:'Ledakan api area 3x3, dmg 10',    weapon:'staff' },
  pemburu:   { id:'pemburu',   name:'Pemburu',         role:'Sumpit racun',   hp:28, move:6, range:[2,4], atk:10, def:3, speed:10, color:'#7d5ba6', dark:'#46305f', skill:'Racun Ipuh',     skillText:'Target keracunan 5 HP/giliran',   weapon:'blowpipe' },
  angkot:    { id:'angkot',    name:'Penunggang Angkot', role:'Hover angkot', hp:40, move:8, range:[1,1], atk:11, def:4, speed:11, color:'#f2c14e', dark:'#96700f', skill:'Tabrak Pasar',   skillText:'Menerjang lurus, dmg +8',         weapon:'angkot' },
};
export const CLASS_LIST = Object.values(CLASSES);
// Sky-pirate enemy kinds, scaled per mission and wave.
export const ENEMIES = {
  perompak: { id:'perompak', name:'Perompak Langit', hp:22, move:4, range:[1,1], atk:8,  def:2, speed:6,  color:'#5b4a68', dark:'#322740', weapon:'cutlass' },
  penembak: { id:'penembak', name:'Penembak Gelap',  hp:19, move:4, range:[2,3], atk:9,  def:1, speed:8,  color:'#4a5d68', dark:'#26333b', weapon:'rifle' },
  brute:    { id:'brute',    name:'Raksasa Besi',    hp:44, move:3, range:[1,1], atk:13, def:6, speed:3,  color:'#6e3b3b', dark:'#3d1f1f', weapon:'hammer' },
  kapten:   { id:'kapten',   name:'Kapten Langit',   hp:40, move:5, range:[1,2], atk:14, def:5, speed:9,  color:'#8c2f56', dark:'#4d1830', weapon:'saber' },
  drone:    { id:'drone',    name:'Drone Karat',     hp:15, move:7, range:[1,2], atk:7,  def:1, speed:12, color:'#707a6a', dark:'#3d4438', weapon:'drone' },
};
export function classOf(unit) { return unit.side === 'player' ? CLASSES[unit.kind] : ENEMIES[unit.kind]; }
