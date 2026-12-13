// Terrain kinds: movement cost, cover, height and what the player is told.
export const TERRAIN = {
  '.': { id:'grass',  name:'Padang Rumput', cost:1, cover:0,  height:0, passable:true,  note:'Tanah terbuka' },
  '=': { id:'path',   name:'Jalan Batu',    cost:1, cover:0,  height:0, passable:true,  note:'Jalan menuju gerbang' },
  '^': { id:'steps',  name:'Tangga Candi',  cost:1, cover:10, height:1, passable:true,  note:'Tanah tinggi: +1 jarak, +15% kena' },
  '~': { id:'river',  name:'Sungai',        cost:2, cover:0,  height:0, passable:true,  note:'Arus deras: gerak 2, -10% kena' },
  'T': { id:'forest', name:'Hutan Jati',    cost:2, cover:25, height:0, passable:true,  note:'Perlindungan: musuh -25% kena' },
  '#': { id:'wall',   name:'Dinding Candi', cost:99, cover:0, height:2, passable:false, note:'Tidak bisa dilewati' },
  'G': { id:'gate',   name:'Gerbang Timur', cost:99, cover:0, height:1, passable:false, note:'Pertahankan gerbang ini!' },
  'S': { id:'shrine', name:'Sanggar Pusaka', cost:1, cover:15, height:1, passable:true, note:'Berdiri di sini: +4 HP/giliran' },
};
export function terrainAt(map, x, y) {
  if (y < 0 || y >= map.rows.length || x < 0 || x >= map.w) return TERRAIN['#'];
  return TERRAIN[map.rows[y][x]] || TERRAIN['.'];
}
export function terrainChar(map, x, y) {
  if (y < 0 || y >= map.rows.length || x < 0 || x >= map.w) return '#';
  return map.rows[y][x];
}
