# PRD — NIGHTFALL
### Product Requirements Document
**Duel Kartu Taktis 2 Pemain Online** — *Pemburu (Hunter) vs Sang Pemangsa (Beast)*

| | |
|---|---|
| **Versi dokumen** | 1.1 |
| **Tujuan proyek** | Portfolio (showcase skill full-stack + real-time multiplayer) |
| **Status** | Perencanaan / pra-pengembangan |
| **Penulis** | — |

> Game ini terinspirasi mekanik board game *Dracula vs Van Helsing* (Mandoo Games). **Seluruh nama, artwork, dan teks dibuat orisinal** untuk menghindari pelanggaran hak cipta. Mekanik/aturan permainan tidak dilindungi hak cipta sehingga boleh diadaptasi. *(Bukan nasihat hukum — untuk rilis komersial, konsultasikan ke ahli HKI.)*

---

## 1. RINGKASAN PRODUK (OVERVIEW)

**Nightfall** adalah game duel kartu taktis untuk **2 pemain** yang dimainkan **online melalui browser**. Satu pemain berperan sebagai **Pemburu (Hunter)** dan satu lagi sebagai **Sang Pemangsa (Beast)**. Pemain menata 5 kartu di rak, memicu efek tersembunyi tiap giliran, dan memanipulasi "warna unggulan" (Trump) untuk memenangkan tiap distrik saat ronde berakhir.

Pemain dapat bermain bersama dengan **membuat room dan membagikan kode atau QR code** kepada lawan.

### 1.1 Tujuan (Goals)
- Membangun web app multiplayer real-time yang **layak portfolio** (kualitas UI tinggi + arsitektur backend yang jelas).
- Menunjukkan kemampuan: real-time sync, state otoritatif di server, anti-cheat dasar, reconnect handling.

### 1.2 Non-Goals (di luar scope awal)
- Mode tim **2 vs 2** (4 pemain) — butuh perubahan aturan, ditunda ke fase lanjutan.
- Sistem akun penuh (login/password), matchmaking publik, ranking global, monetisasi.
- Aplikasi mobile native (cukup web responsif).

### 1.3 Target Pengguna
- Dua orang yang saling kenal dan ingin bermain bersama secara online (private room).
- Reviewer/recruiter yang menilai proyek sebagai portfolio.

---

## 2. PILIHAN NAMA & BRANDING

**Nama terpilih (kandidat utama):** *Nightfall*

Alternatif yang sempat dipertimbangkan: Bloodline, Crimson Watch, Sundown Duel, Fang & Stake.

**Tagline pendek:** *"Duel kartu strategi 2 pemain — buru atau bertahan sebelum fajar tiba."*

**Deskripsi panjang:**
> Duel kartu taktis 2 pemain. Satu pihak memburu sang Pemangsa, satu pihak berusaha menguasai kota sebelum fajar. Atur 5 kartumu di tiap distrik, picu efek tersembunyi, dan manipulasi warna unggulan untuk memenangkan pertarungan. Setiap giliran adalah tebak-tebakan: baca lawanmu, atur posisi, dan tentukan nasib kota dalam 5 ronde. Mudah dipelajari, sulit dikuasai.

---

## 3. ARAH VISUAL (DESIGN SYSTEM)

**Tema:** Gotik gelap, vampir klasik, elegan (bukan kartun).

| Elemen | Spesifikasi |
|--------|-------------|
| Warna dasar | Near-black `#0d0b0f`, charcoal `#1a1620` |
| Aksen utama | Merah darah `#8B0000` |
| Aksen sekunder | Emas tua `#b8860b` |
| Font judul | Serif gotik — *Cinzel* (Google Fonts) |
| Font body | Serif bersih — *EB Garamond* (Google Fonts) |
| Tekstur | Latar perkamen gelap + grain, gradien kabut tipis |
| Animasi | Lambat & "berat", glow merah lembut di kartu Trump |

**4 warna kartu (versi muram):** merah marun, hijau lumut, ungu anggur, kuning amber tua.

---

## 4. ATURAN PERMAINAN (GAME RULES)

### 4.1 Kondisi Menang
| Pihak | Cara Menang |
|-------|-------------|
| **Pemburu (Hunter)** | Habiskan seluruh **12 Nyawa (HP)** Beast. |
| **Sang Pemangsa (Beast)** | Ubah **4 penduduk di SATU distrik** jadi terkutuk, **ATAU** bertahan sampai akhir ronde ke-5. |

> Jika syarat menang tercapai **di tengah resolusi distrik**, game **langsung berakhir** — distrik sisanya tidak diselesaikan.

### 4.2 Komponen (digital)
| Komponen | Jumlah | Keterangan |
|----------|--------|------------|
| Kartu | 32 | 4 warna × nilai 1–8 |
| Rak kartu | 2 | 1 per pemain, masing-masing 5 slot |
| Token penduduk | 20 | 2 sisi: manusia / terkutuk (5 distrik × 4) |
| Color Ranking Board | 1 | 4 slot warna berurutan |
| City Board | 1 | 5 distrik + round track |
| Token Nyawa (HP) | 12 | milik Beast |

### 4.3 Sistem Trump & Ranking Board
Color Ranking Board mengurutkan 4 warna dari tertinggi → terendah:
- Warna di **slot tertinggi = Warna Trump**. Kartu berwarna itu = **Kartu Trump**.
- Urutan slot dipakai sebagai **pemecah seri** saat nilai sama.
- Urutan bisa berubah selama permainan via **efek kartu 7**.

### 4.4 Setup
1. Tampilkan City Board + Color Ranking Board.
2. **Creator** room memilih peran (default **Beast**); pemain lain otomatis dapat peran sisanya.
3. Tiap distrik diisi 4 token penduduk (sisi manusia).
4. Beast mulai dengan 12 HP.
5. Penanda ronde di posisi pertama round track.
6. Acak posisi 4 token warna di Ranking Board.
7. Kocok 32 kartu jadi 1 deck.
8. Tiap pemain ambil 5 kartu (satu per satu) → ke rak sesuai urutan; kartu pertama menghadap distrik ke-1.
- **Beast selalu jalan duluan — di SETIAP ronde** (bukan hanya ronde 1).

**Aturan kunci:** tiap kartu selalu menghadap satu distrik; tidak boleh digeser kecuali ada efek yang mengizinkan.

**Visibilitas kartu (penting):**
- Sistem membagi kartu secara acak. Tiap kartu di rak **menghadap distriknya** dan **selalu terlihat oleh pemiliknya sendiri**, tetapi **tertutup bagi lawan**.
- Sebuah kartu menjadi **terlihat lawan** hanya jika **di-reveal** oleh efek (mis. efek 1, 2, 3).
- Karena pemilik selalu melihat kartunya sendiri, **efek 1 ("buka kartumu") berarti membuka kartumu kepada lawan** — lihat catatan di 4.6 & Pertanyaan Terbuka #G1.
- Model data: cukup satu flag `revealed` per kartu, bermakna **"lawan kini ikut melihat kartu ini"**.

### 4.5 Jalannya Giliran
Pada giliranmu, **ambil 1 kartu** dari deck, lalu pilih:
- **(A) Buang langsung** → picu efeknya, atau
- **(B) Tukar** dengan 1 kartu di rakmu, lalu **buang kartu yang dipilih** → picu efek kartu yang dibuang.

Efek kartu **wajib dipicu jika memungkinkan**. Jika efek **tidak mungkin** dijalankan (mis. efek 2 saat deck habis, atau efek 3 saat semua kartu lawan sudah revealed), kartu **tetap dibuang** tetapi efeknya **dilewati diam-diam** (tidak melakukan apa-apa). *(Efek 6 selalu punya target valid karena tiap pemain selalu punya 1 kartu di tiap distrik.)* Setelah efek selesai, giliran berakhir.

**Rantai efek 5:** efek 5 memberi giliran ekstra. Jika di giliran ekstra itu pemain kembali membuang kartu 5, ia dapat giliran ekstra **lagi** — **boleh berantai tanpa batas khusus** (self-limiting: deck hanya punya empat kartu 5). Kombo beruntun seperti efek 7 (ganti Trump) → efek 8 (akhiri ronde) adalah strategi sah.

**Kartu terbuka (revealed):** saat sebuah kartu dibuka oleh efek, secara fisik kartu **dikeluarkan dari penyangganya lalu diletakkan terbuka di depan penyangga** (penyangga jadi kosong). Ini **hanya soal tampilan** — kartu **tetap menghadap distrik yang sama dan tetap ikut diadu saat resolusi**; distrik tidak pernah kehilangan kartunya. Penyangga yang kosong **tidak** bisa diisi kartu lain (slot itu masih "ditempati" kartu yang terbuka di depannya). Status `revealed` ("lawan ikut melihat") **ikut berpindah** bila kartu dipindah/ditukar oleh efek. Tiap pemain **selalu** memegang tepat 1 kartu per distrik sepanjang ronde.

**Akhiri ronde lebih awal:** sebagai ganti mengambil kartu, pemain bisa memanggil akhir ronde **hanya jika ≥ 6 kartu di buangan**. Lawan dapat 1 giliran terakhir, lalu ronde berakhir.

### 4.6 Efek Kartu (1–8)
| Nilai | Efek |
|-------|------|
| **1** | Buka salah satu kartumu sendiri. |
| **2** | Buka kartu teratas deck. |
| **3** | Buka salah satu kartu lawan. |
| **4** | Tukar posisi 2 kartumu sendiri. |
| **5** | Main 1 giliran lagi (berlaku walau lawan sudah memanggil akhir ronde). |
| **6** | Tukar 1 kartumu dengan 1 kartu lawan — keduanya harus menghadap distrik sama. |
| **7** | Tukar token Warna Trump dengan token warna lain (ubah urutan ranking). |
| **8** | Hanya bisa dibuang jika ≥ 6 kartu di buangan. Langsung akhiri ronde; lawan tidak dapat giliran. |

> **Catatan efek 1:** karena pemilik **sudah selalu** melihat kartunya sendiri, efek 1 secara efektif **memaksa membuka 1 kartumu kepada lawan**. Karena efek **wajib dipicu**, efek 1 berperan sebagai "kartu kerugian" (forced reveal). *(Apakah dipertahankan atau diubah jadi berguna → Pertanyaan Terbuka #G1.)*

### 4.7 Resolusi Distrik (akhir ronde)
Ronde berakhir saat: pemain memanggil akhir ronde, kartu 8 dibuang, atau deck habis. Lalu **semua distrik diselesaikan satu per satu, kiri → kanan**. Untuk tiap distrik, bandingkan kartu Pemburu vs Beast:

**Urutan aturan menang (cek dari atas):**
1. Jika **hanya satu** kartu Trump → kartu Trump itu menang (berapa pun nilainya).
2. Jika **keduanya Trump** → nilai tertinggi menang.
3. Jika **keduanya bukan Trump** → nilai tertinggi menang; jika seri → warna lebih tinggi di Ranking Board menang.

**Hasil:** Beast menang → 1 penduduk jadi terkutuk. Pemburu menang → Beast −1 HP.
**Cek kondisi menang setelah TIAP distrik** (bisa berhenti di tengah).

**Ronde baru:** jika belum ada pemenang, kocok ulang, bagi 5 kartu lagi, geser penanda ronde. Maksimal 5 ronde; jika ronde ke-5 habis tanpa pemenang → Beast menang (bertahan).

> **Yang dibawa antar-ronde (persist):** **HP Beast + token terkutuk** bersifat **akumulatif** (tidak di-reset) — inilah cara Beast menumpuk 4 kutukan di satu distrik dan cara Hunter menggerus 12 HP lintas ronde.
> **Yang di-reset tiap ronde baru:** seluruh 32 kartu dikocok ulang, **rak & buangan dikosongkan**, lalu bagi 5 kartu baru.
> **Ranking Board TIDAK di-reset:** urutan token warna **dibawa terus antar-ronde** (termasuk hasil efek 7). Warna hanya diacak **sekali di awal game**.

### 4.8 Contoh Kunci (untuk validasi logika)
- **Trump menang walau kecil:** Kuning 2 (Trump) mengalahkan Merah 8 (non-Trump).
- **Seri dipecah warna:** Merah 4 vs Ungu 4 → menang yang warnanya lebih tinggi di ranking.
- **Beast menang di tengah resolusi:** distrik dengan 3 terkutuk + Beast menang → jadi 4 → game langsung berakhir.

### 4.9 Contoh Alur Giliran (Walkthrough)

> Ilustrasi 1 ronde singkat untuk menyamakan persepsi. Angka & warna hanya contoh.

**Kondisi awal:**
- Ranking warna (diacak): **Kuning > Merah > Ungu > Hijau** → **Trump = Kuning**.
- Rak **Beast** (distrik 1→5): `[Kuning 2]` `[Hijau 5]` `[Merah 7]` `[Ungu 3]` `[Hijau 1]`
- Rak **Hunter** (distrik 1→5): `[Merah 8]` `[Ungu 6]` `[Kuning 4]` `[Hijau 4]` `[Ungu 4]`
- HP Beast: **12**. Semua distrik: 4 manusia, 0 terkutuk. Buangan: kosong.
- *(Tiap pemain melihat raknya sendiri; tidak melihat rak lawan.)*

**Giliran 1 — Beast (jalan duluan):**
- Tarik dari deck: **Merah 3**.
- Pilih **(A) buang langsung** → picu **efek 3** (buka 1 kartu lawan).
- Beast membuka kartu Hunter di **distrik 1** → ketahuan `Merah 8` (kini `revealed`, kedua pemain melihatnya).
- Buangan: `[Merah 3]` (1 kartu). Giliran selesai.

**Giliran 2 — Hunter:**
- Tarik: **Hijau 7**.
- Pilih **(B) tukar** → masukkan `Hijau 7` ke **distrik 3** (mengeluarkan `Kuning 4`), lalu **buang `Kuning 4`** → picu **efek 4** (tukar posisi 2 kartu sendiri).
- Hunter menukar kartu **distrik 2 ↔ distrik 5**. Kini Hunter D2 = `[Ungu 4]`, D5 = `[Ungu 6]`.
- (Hunter kehilangan Trump di distrik 3 — kini `Hijau 7`.)
- Buangan: `[Merah 3, Kuning 4]` (2 kartu). Giliran selesai.

**…beberapa giliran kemudian…**
- Pada satu giliran, **Beast membuang kartu 7** → picu **efek 7** (tukar token Trump). Trump berpindah ke **Merah**. Ranking jadi: **Merah > Kuning > Ungu > Hijau**.
- Setelah buangan mencapai **≥ 6 kartu**, Beast memilih **memanggil akhir ronde** (bukan menarik kartu). Hunter mendapat **1 giliran terakhir**, lalu ronde berakhir.

**Resolusi distrik (kiri → kanan), Trump = Merah:**
| Distrik | Beast | Hunter | Hasil |
|--------|-------|--------|-------|
| 1 | `Kuning 2` | `Merah 8` (Trump) | Hanya Hunter Trump → **Hunter menang** → Beast **−1 HP** (→ 11) |
| 2 | `Hijau 5` | `Ungu 4` | Dua-duanya non-Trump → nilai tertinggi → **Beast menang** → distrik 2 **1/4 terkutuk** |
| 3 | `Merah 7` (Trump) | `Hijau 7` | Hanya Beast Trump → **Beast menang** (walau nilai seri) → distrik 3 **1/4 terkutuk** |
| 4 | `Ungu 3` | `Hijau 4` | Non-Trump → 4 > 3 → **Hunter menang** → Beast **−1 HP** (→ 10) |
| 5 | `Hijau 1` | `Ungu 6` | Non-Trump → 6 > 1 → **Hunter menang** → Beast **−1 HP** (→ 9) |

- **Cek kondisi menang setelah TIAP distrik.** Di contoh ini tak ada distrik tembus 4 terkutuk & HP belum 0 → tidak ada pemenang.
- Belum ronde ke-5 → lanjut **ronde baru**: HP (9) & token terkutuk **dipertahankan**, deck/rak/buangan di-reset, bagi 5 kartu baru.

---

## 5. FITUR PRODUK (FEATURES)

### 5.1 Wajib (MVP)
- **F1 — Landing page** dengan tombol Create Room & Join Room.
- **F2 — Buat room**: generate kode 4 karakter (alfabet aman, tanpa `0 O 1 I L`) + player token. **Creator memilih peran (default Beast)**; joiner otomatis dapat peran sisanya.
- **F3 — Gabung room via kode**: input kode + nama → join sebagai Hunter.
- **F4 — Gabung via QR code**: QR berisi URL `/join/{code}`; scan → auto-join.
- **F5 — Lobby**: tampilkan kode besar + QR + status "menunggu lawan".
- **F6 — Game board**: rak kartu, 5 distrik, token, Ranking Board, HP, indikator ronde & giliran.
- **F7 — Turn logic**: draw → discard/swap → trigger efek.
- **F8 — 8 efek kartu** (lihat 4.6).
- **F9 — Resolusi distrik & kondisi menang** (lihat 4.7).
- **F10 — Real-time sync** dua pemain (Supabase Realtime).
- **F11 — Hidden information**: kartu lawan tertutup kecuali revealed.
- **F12 — Layar menang/kalah** bertema gotik.

### 5.2 Penting (bikin standout)
- **F13 — Reconnect**: refresh/putus koneksi → kembali ke game via player token.
- **F14 — Indikator disconnect lawan**: tampilkan "menunggu lawan…" dengan **grace period ~90 detik**; jika disconnect **> 2 menit → forfeit otomatis** (lawan menang). **[T5]**

> **Timer per-giliran** (anti-stalling) sengaja **ditunda ke Fase 7 / polish** — rumit karena auto-action harus memutuskan kartu mana yang dibuang. **[T5]**
- **F15 — "How to Play" modal**.
- **F16 — Log aksi / toast** ("Beast membuang 3, membuka kartumu").

### 5.3 Opsional / Fase Lanjutan
- Mode lawan AI.
- Mode tim 2 vs 2 (butuh desain aturan baru).
- Efek suara & partikel kabut.
- Riwayat pertandingan.

---

## 6. ARSITEKTUR TEKNIS

### 6.1 Stack
| Layer | Teknologi |
|-------|-----------|
| Frontend | **Next.js 16** (App Router) + React 19 + Tailwind v4 + TypeScript |
| Backend / DB | Supabase (Postgres + Realtime + Auth ringan) |
| Real-time | Supabase Realtime (subscribe perubahan `game_state`) |
| QR | Library `qrcode` (frontend) |
| Hosting | Frontend: Vercel/Netlify · Backend: Supabase |

> **Alternatif** (jika tidak pakai Supabase): Node.js + Express (REST) + Socket.IO (real-time), state room di memori (`Map`) atau Redis.

### 6.2 Prinsip Penting
- **Server otoritatif (TRUE):** seluruh logika inti — validasi giliran, trigger efek, pengocokan deck, resolusi distrik — berjalan di **server** (Supabase **Edge Function / Postgres RPC**), bukan di client. Satu fungsi atomik `play_action(room_code, player_token, action)` memvalidasi giliran → menerapkan efek → menulis state. **[T1]**
  - *Konsekuensi:* karena hanya **satu** fungsi server yang memutasi `game_state`, **tidak ada double-write / race** antar-client. Gunakan locking (`SELECT … FOR UPDATE`) atau optimistic concurrency (`update … where updated_at = expected`). **[T2]**
  - Server juga yang **mengocok deck** & menyimpan urutannya di `game_state`; client tidak pernah memakai RNG (seed tidak relevan). **[T4]**
- **Hidden info (server-side filter, wajib):** **jangan** broadcast full `game_state`. Realtime hanya mengirim **notifikasi "ada perubahan"**; tiap client lalu memanggil RPC **`get_my_view(token)`** yang mengembalikan state **sudah difilter** (kartu lawan disembunyikan kecuali `revealed`). Ini membuat klaim hidden-info benar-benar nyata, bukan sekadar disembunyikan di UI. **[T3]**
- **Resolusi distrik = fungsi murni:** input (2 kartu + ranking warna) → output pemenang. Mudah di-unit-test.
- **Konstanta terpusat (tunable):** `BEAST_HP = 12`, `VAMPIRES_TO_WIN = 4`, `MAX_ROUNDS = 5` disimpan di **satu tempat** agar mudah di-tuning lewat playtest. **[S1]**

> **Catatan MVP:** jika waktu mepet, logika boleh sementara di client — **tapi jangan klaim anti-cheat di README**; jujur soal trade-off-nya.

### 6.3 Model Data (Supabase)

**Tabel `rooms`:**
- `id` (uuid, PK)
- `code` (text, unik, 4 karakter)
- `status` (text: `waiting` | `playing` | `finished`)
- `game_state` (jsonb)
- `created_at`, `updated_at` (timestamp)

**Tabel `room_players`:**
- `id` (uuid, PK)
- `room_id` (uuid, FK → rooms.id)
- `player_token` (uuid, disimpan di localStorage pemain)
- `role` (text: `hunter` | `beast` | null)
- `display_name` (text)
- `connected` (boolean)
- `joined_at` (timestamp)

**Struktur `game_state` (jsonb):**
```json
{
  "round": 1,
  "currentTurn": "beast",
  "deck": [ { "value": 5, "color": "purple" } ],
  "discard": [],
  "colorRanking": ["yellow", "red", "purple", "green"],
  "districts": [ { "humans": 4, "vampires": 0 } ],
  "beastHp": 12,
  "hands": {
    "hunter": [ { "value": 6, "color": "red", "revealed": false } ],
    "beast":  [ { "value": 2, "color": "yellow", "revealed": false } ]
  },
  "calledEndBy": null,
  "pendingFinalTurn": false,
  "phase": "playing",
  "winner": null
}
```

**Catatan model data [D1]:**
- **`hands.hunter` / `hands.beast` = array tetap 5 elemen; index = distrik** (`hands.beast[2]` = kartu menghadap distrik 3). Tidak perlu field "index distrik" terpisah — index sudah implisit.
- **`trumpColor` DIHAPUS** — selalu **diturunkan** dari `colorRanking[0]` (satu sumber kebenaran, hindari state ganda).
- **`revealed`** = flag visibilitas: `true` berarti "lawan ikut melihat". Kartu **tetap di slot-nya** walau revealed (penyangga kosong hanya tampilan visual; tidak ada logika "slot kosong").
- **`calledEndBy`** (`null | "hunter" | "beast"`) & **`pendingFinalTurn`** (bool) menangani alur "lawan dapat 1 giliran terakhir".
- `colorRanking` dibawa terus antar-ronde; hanya `deck`/`discard`/`hands` yang di-reset tiap ronde baru.

### 6.4 Endpoint REST (manajemen room)
| Method | Endpoint | Fungsi |
|--------|----------|--------|
| `POST` | `/api/rooms` | Buat room → `{ roomCode, playerToken, role }` |
| `POST` | `/api/rooms/:code/join` | Gabung → `{ playerToken, role }` |
| `GET` | `/api/rooms/:code` | Cek status room |

> Dengan Supabase, "endpoint" ini bisa berupa operasi insert/select langsung ke tabel (via client SDK) atau Edge Functions, bukan server Express terpisah.

**RPC gameplay (server-authoritative):**
| RPC | Fungsi |
|-----|--------|
| `play_action(room_code, player_token, action)` | Satu pintu untuk **semua** aksi (draw/discard/swap/callEnd). Validasi giliran → terapkan efek → tulis `game_state` **atomik**. **[T1/T2]** |
| `get_my_view(room_code, player_token)` | Kembalikan `game_state` **sudah difilter** untuk pemain itu (kartu lawan disembunyikan kecuali `revealed`). **[T3]** |

**Kode room [T6]:** alfabet aman `23456789ABCDEFGHJKMNPQRSTUVWXYZ` (tanpa `0 O 1 I L`), uppercase. Saat generate: cek keunikan di antara room **aktif** (non-`finished`) → regenerate bila bentrok.

### 6.5 Event Real-time (gameplay)
**Aksi pemain:** semua lewat **satu** RPC `play_action(...)` (lihat 6.4) — bukan event terpisah, agar server jadi satu-satunya penulis state.

**Pola sinkronisasi (notification-only, BUKAN broadcast full state) [T3]:**
1. Client memanggil `play_action(...)` → server menulis `game_state`.
2. Supabase Realtime mengirim **notifikasi "baris berubah"** (tanpa membawa state sensitif) ke kedua client.
3. Tiap client merespons dengan memanggil `get_my_view(token)` → menerima **state terfilter** → re-render.

> Dengan begini kartu lawan **tidak pernah** terkirim ke client yang tak berhak (anti-intip via devtools).

### 6.6 Alur Room & QR
```
Pemain A: "Create Room" → server bikin code "X7K2" + token
          → lobby tampilkan kode BESAR + QR (isi: /join/X7K2)
Pemain B: scan QR ATAU ketik kode → /join/X7K2 → auto-join
          → 2 pemain lengkap → keduanya redirect ke /game/X7K2
```

---

## 7. ASET YANG DIBUTUHKAN

| Aset | Cara dibuat |
|------|-------------|
| 32 kartu | **Kode** — 1 komponen `{value, color, effect}`, render otomatis (SVG/CSS) |
| 8 ikon efek | Library gratis: **game-icons.net** (CC-BY), Lucide, Tabler |
| Ranking Board | **CSS** murni (4 lingkaran warna) |
| Token HP & ronde | **Ikon/CSS** (tetes darah, angka) |
| Token penduduk 2 sisi | Komponen + 2 ilustrasi (manusia/terkutuk) + flip CSS |
| Latar papan kota | **Ilustrasi** — AI generator / aset bebas |

**Sumber aman:** game-icons.net (CC-BY), OpenGameArt, Kenney.nl (CC0), Google Fonts.
**Catatan:** AI image generator (DALL·E/Midjourney/Leonardo) untuk latar & wajah token — cek lisensi komersial bila akan dipublikasi.

---

## 8. RENCANA PENGEMBANGAN (BUILD PLAN)

> Dirancang bertahap. Setiap fase diselesaikan & dites sebelum lanjut.

| Fase | Fokus | Output |
|------|-------|--------|
| **0** | Fondasi + design system gotik | Halaman placeholder, tema global |
| **1** | Database schema (Supabase) | Tabel `rooms`, `room_players`, realtime aktif |
| **2** | Sistem room + QR | Create/join/lobby berfungsi |
| **3** | Inisialisasi game + UI board | Deck, rak, distrik tampil |
| **4** | Turn logic + 8 efek kartu | Gameplay inti *(titik tersulit)* |
| **5** | Resolusi distrik + kondisi menang | Ronde tuntas, ada pemenang |
| **6** | Real-time sync + hidden info | 2 layar sinkron, kartu lawan tersembunyi |
| **7** | Reconnect, polish, edge case | Siap demo portfolio |

---

## 9. RISIKO & MITIGASI

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| Logika game kompleks (efek, resolusi) | Bug, aturan salah | Tulis sebagai fungsi murni + unit test terpisah dari UI/network |
| Hidden information bocor | Lawan bisa "intip" kartu | MVP filter di client; produksi filter server-side (edge function) |
| Race condition dua pemain | State korup | Server otoritatif, validasi giliran sebelum eksekusi aksi |
| AI app-builder tersendat di logika | Hasil tidak akurat | Pecah prompt kecil; tulis logika inti manual lalu integrasikan |
| Pemain putus koneksi | Game macet | Reconnect via player token + indikator status |
| Copyright | Masalah hukum | Nama/artwork/teks 100% orisinal; mekanik tidak dilindungi |

---

## 10. KRITERIA SUKSES

- Dua pemain dapat menyelesaikan 1 game penuh secara online dari 2 perangkat berbeda.
- Aturan ter-implementasi benar (Trump, resolusi, kondisi menang) — diverifikasi lewat contoh di 4.8.
- Reconnect berhasil setelah refresh.
- UI gotik konsisten & responsif (desktop + mobile).
- README portfolio menjelaskan arsitektur (REST/realtime, server otoritatif, reconnect) + GIF gameplay.

---

## 11. KEPUTUSAN DESAIN (RESOLVED)

> Hasil riset aturan asli *Dracula vs Van Helsing* + sesi klarifikasi. Semua sudah **diputuskan** dan tercermin di bagian terkait dokumen ini. Disimpan sebagai catatan rasional.

### 11.1 Aturan & Gameplay
- **G1 — Efek 1: DIPERTAHANKAN** sebagai "forced reveal" (buka 1 kartumu ke lawan). Memang "kartu kerugian" yang disengaja — inti ketegangan: buang kartu 1 di waktu aman. Mengubahnya merusak balance. → §4.4, §4.6.
- **G2 — Rantai efek 5: TANPA batas khusus.** Self-limiting (deck hanya punya empat kartu 5). Implementasi cukup loop giliran. → §4.5.
- **G3 — Efek tak mungkin dipicu: DILEWATI diam-diam** (kartu tetap dibuang). Hanya efek 2 (deck habis) & efek 3 (semua kartu lawan revealed) yang bisa "kosong"; efek 6 selalu punya target valid. → §4.5.
- **G4 — Deck habis di tengah giliran: RONDE LANGSUNG BERAKHIR** → lanjut resolusi, pemain itu tidak beraksi. → §4.7.
- **G5 — Ranking Board: LANJUT antar-ronde** (tidak diacak ulang). Warna diacak sekali di awal game; hasil efek 7 dibawa terus. → §4.7, §6.3.
- **G6 — Beast SELALU jalan duluan tiap ronde** (sesuai "Dracula always goes first"). → §4.4.
- **G7 — Efek 4 & 6: pemain BEBAS memilih** kartu/distrik yang ditukar (bukan acak). → §4.6.
- **G8 — Token penduduk TIDAK berubah saat Hunter menang** (hanya Beast yang mengutuk; Hunter menang → Beast −1 HP). → §4.7.

### 11.2 Teknis & Arsitektur
- **T1 — Logika otoritatif di SERVER** (Edge Function / Postgres RPC), via `play_action(...)` atomik. MVP boleh client-side **tapi jangan klaim anti-cheat di README**. → §6.2, §6.4.
- **T2 — Server satu-satunya penulis `game_state`** → tak ada double-write; pakai locking / optimistic concurrency. Resolusi dijalankan sebagai bagian aksi yang mengakhiri ronde. → §6.2.
- **T3 — Filter WAJIB server-side**: Realtime kirim notifikasi saja → client panggil `get_my_view(token)` untuk state terfilter. → §6.2, §6.5.
- **T4 — Server yang mengocok deck** & menyimpan urutannya; client tak pakai RNG → seed tak relevan. → §6.2.
- **T5 — MVP: reconnect + indikator disconnect** (grace 90 dtk, forfeit > 2 mnt). **Timer per-giliran ditunda ke Fase 7.** → F13/F14.
- **T6 — Kode room** alfabet aman `23456789ABCDEFGHJKMNPQRSTUVWXYZ`, uppercase, cek unik antar room aktif. → F2, §6.4.

### 11.3 Model Data
- **D1 — `hands` = array tetap 5 (index = distrik)**, tambah `calledEndBy` & `pendingFinalTurn`, **hapus `trumpColor`** (turunkan dari `colorRanking[0]`). "Slot kosong" cukup flag visual `revealed`. → §6.3.

### 11.4 Desain & Scope
- **S1 — Angka game = TENTATIF**, dipusatkan sebagai konstanta (`BEAST_HP=12`, `VAMPIRES_TO_WIN=4`, `MAX_ROUNDS=5`) untuk tuning playtest. HP tetap **12** (sesuai rulebook resmi). → §6.2.
- **S2 — Creator MEMILIH peran (default Beast)**; joiner dapat peran sisanya — memuaskan §4.4 (ada pilihan) sekaligus F2 (deterministik). → §4.4, F2.

---

## LAMPIRAN — Edge Case yang Wajib Dites
- Kartu 8 tidak bisa dibuang saat buangan < 6.
- Efek 5 ("main lagi") tetap berlaku setelah lawan memanggil akhir ronde.
- Efek 6 hanya untuk kartu yang menghadap distrik sama.
- Status `revealed` ikut berpindah saat kartu ditukar.
- Cek kondisi menang dilakukan setelah tiap distrik, bukan hanya akhir ronde.