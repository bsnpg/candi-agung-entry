# candi-agung-entry

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/bsnpg/candi-agung-entry/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/bsnpg/candi-agung-entry/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Candi Agung: Barisan Terakhir** — game taktik bergiliran di Noesantara tahun 2520. Perompak langit menyerang Gerbang Timur candi dalam gelombang-gelombang; kamu memimpin skuad penjaga candi mempertahankannya.

- **12 misi** dengan objective bernama (Gerbang Timur, Sungai Berkabut, Tangga Seribu, sampai Fajar Noesantara), 3–6 gelombang per misi, bintang 1–3, dan kemajuan kampanye tersimpan.
- **8 kelas penjaga** bersiluet dan skill sendiri: Pendekar (keris), Tombak (menembus barisan), Pemanah (hujan anak panah 3×3), Penjaga Perisai (Benteng Rotan +6 DEF), Tabib (Jamu Agung), Dukun Api (Bara Kawah), Pemburu (Racun Ipuh), dan Penunggang Hover Angkot (Tabrak Pasar).
- **Grid isometrik 13×10** dengan terrain yang mengubah rencana: tangga candi = tanah tinggi (+1 jarak, +15% kena), hutan jati = perlindungan (−25% kena musuh), sungai = gerak lambat, sanggar pusaka menyembuhkan.
- **Urutan giliran inisiatif** terlihat sebagai strip roster bernama dengan HP dan kecepatan; petak gerak biru, jangkauan serang merah, target berdenyut.
- **Pratinjau damage** sebelum menyerang: damage, peluang kena, balasan musuh, dan peringatan mematikan — plus catatan pertempuran yang menjelaskan kenapa serangan meleset, dan peta taktis mini yang menunjukkan semua unit.
- **Musuh yang berpikir**: perompak, penembak gelap, drone karat, Raksasa Besi, dan Kapten Langit maju ke gerbang, memilih target terlemah, dan menghantam gerbang (60 HP) bila sampai.
- Mouse + keyboard (panah + Enter, S skill, Space tunggu), suara WebAudio, offline penuh dari file statis.

## Run it

```sh
node main.ts          # writes /output (or $MAKEFUN_OUTPUT_DIR)
# play: serve game/ with any static server, e.g.
python3 -m http.server -d game 8080   # then open http://localhost:8080
```

## Layout

- `game/` — the playable static game (`index.html` + ES modules under `src/`: data, core, sim, render, ui)
- `screenshots/` — 4 screenshots (cover = mission 9, wave 3 of 5, mid-battle)
- `main.ts` — copy-only hand-in that builds `dossier.json` via `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — the kit's library, unchanged

MIT licensed. Original art, names and code; no external assets.
