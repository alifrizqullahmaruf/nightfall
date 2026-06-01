# Setup Supabase (Fase 1) — yang perlu KAMU lakukan

Arsitektur: **server-authoritative**. Logika game memakai engine TypeScript yang
sama (`lib/game/`) yang dipanggil dari **Next.js Route Handler** memakai
**service role key**. Klien tak pernah menyentuh DB langsung (RLS mengunci semua
akses anon) — anti-cheat & hidden-info jadi nyata (`viewFor`, PRD §6.2 [T3]).

## Langkah

1. **Buat project** gratis di <https://supabase.com> → New project.
2. **Jalankan skema**: buka **SQL Editor** → tempel isi
   [`supabase/migrations/0001_init.sql`](../supabase/migrations/0001_init.sql) →
   Run. (Membuat tabel `rooms`, `room_players`, RLS, trigger.)
3. **Ambil kunci**: Settings → API. Salin:
   - Project URL
   - `anon` public key
   - `service_role` key (**rahasia**)
4. **Isi env**: salin `.env.example` → `.env.local`, tempel ketiga nilai di atas.
5. **Aktifkan Realtime**: Database → Replication → aktifkan untuk tabel `rooms`
   (atau kita pakai server broadcast — akan ditentukan saat wiring).

## Setelah itu (giliran saya)

Begitu `.env.local` terisi, saya lanjut bangun:
- `lib/supabase/server.ts` (service-role client) + `client.ts` (anon, Realtime).
- Route Handlers: `POST /api/rooms` (buat), `/api/rooms/[code]/join`,
  `/api/rooms/[code]/action` (= `play_action`: validasi token+giliran →
  `playTurn` → tulis `game_state` + naikkan `version`),
  `GET /api/rooms/[code]/view` (= `get_my_view` → `viewFor`).
- Lobby (kode + QR) & sinkronisasi Realtime di papan.

> **Catatan:** `service_role` key punya akses penuh — hanya dipakai di server,
> jangan pernah di komponen client atau di-commit.
