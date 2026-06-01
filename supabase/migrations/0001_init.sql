-- Nightfall — skema awal (PRD §6.3).
-- Model keamanan (PRD §6.2 [T1/T3]): SELURUH akses lewat server Next.js Route
-- Handler memakai SERVICE ROLE key. RLS diaktifkan TANPA policy untuk anon/auth,
-- sehingga klien TIDAK bisa membaca/menulis tabel langsung (kartu lawan & isi
-- game_state tak pernah bocor; giliran tervalidasi di server). service_role
-- melewati RLS. Realtime ke klien dikirim via server broadcast / pulse, bukan
-- dengan mengekspos baris sensitif.

create extension if not exists pgcrypto; -- gen_random_uuid()

-- ── rooms ────────────────────────────────────────────────────────────────
create table if not exists public.rooms (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,                       -- 4 char (alfabet aman)
  status      text not null default 'waiting'
              check (status in ('waiting', 'playing', 'finished')),
  game_state  jsonb,                                       -- GameState (lib/game)
  version     bigint not null default 0,                  -- dinaikkan tiap aksi (change-tracking)
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── room_players ─────────────────────────────────────────────────────────
create table if not exists public.room_players (
  id            uuid primary key default gen_random_uuid(),
  room_id       uuid not null references public.rooms(id) on delete cascade,
  player_token  uuid not null default gen_random_uuid() unique, -- rahasia, di localStorage
  role          text check (role in ('hunter', 'beast')),       -- null hingga ditetapkan
  display_name  text,
  connected     boolean not null default true,
  joined_at     timestamptz not null default now()
);

create index if not exists room_players_room_id_idx
  on public.room_players (room_id);

-- Satu beast & satu hunter per room.
create unique index if not exists room_players_unique_role
  on public.room_players (room_id, role)
  where role is not null;

-- ── updated_at otomatis ──────────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists rooms_touch_updated_at on public.rooms;
create trigger rooms_touch_updated_at
  before update on public.rooms
  for each row execute function public.touch_updated_at();

-- ── RLS: kunci total untuk klien (server-authoritative) ──────────────────
alter table public.rooms enable row level security;
alter table public.room_players enable row level security;
-- Sengaja TANPA policy → anon/authenticated tertolak semua.
-- Hanya service_role (server) yang boleh akses.
