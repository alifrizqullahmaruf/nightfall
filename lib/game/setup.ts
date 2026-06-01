// Pembuatan deck & inisialisasi state ronde (PRD §4.4).
// Shuffle menerima RNG (dependency injection) → deterministik di test, di server
// RNG asli dipakai sebagai sumber kebenaran tunggal (PRD §6.2 [T4]).

import type { Card, Color } from "./resolveDistrict";
import type { District, GameState, HandCard } from "./types";
import { BEAST_HP } from "./config";

const COLORS: Color[] = ["red", "green", "purple", "yellow"];

/** 32 kartu: 4 warna × nilai 1–8 (urutan deterministik, belum dikocok). */
export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const color of COLORS) {
    for (let value = 1; value <= 8; value++) {
      deck.push({ value, color });
    }
  }
  return deck;
}

/** Fisher–Yates murni: kembalikan array baru, tidak memutasi input. */
export function shuffle<T>(items: T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const freshDistricts = (): District[] =>
  Array.from({ length: 5 }, () => ({ humans: 4, vampires: 0 }));

/**
 * State awal ronde 1. RNG dipakai untuk mengacak ranking warna & deck.
 * Bagi 5 kartu satu-per-satu, Beast lebih dulu; kartu ke-i menghadap distrik i.
 */
export function createInitialGameState(rng: () => number): GameState {
  const colorRanking = shuffle(COLORS, rng);
  const deck = shuffle(createDeck(), rng);

  const dealt = deck.slice(0, 10);
  const remaining = deck.slice(10);

  const beast: HandCard[] = [];
  const hunter: HandCard[] = [];
  for (let i = 0; i < 5; i++) {
    beast.push({ ...dealt[i * 2], revealed: false }); // Beast duluan
    hunter.push({ ...dealt[i * 2 + 1], revealed: false });
  }

  return {
    round: 1,
    currentTurn: "beast",
    deck: remaining,
    discard: [],
    colorRanking,
    districts: freshDistricts(),
    beastHp: BEAST_HP,
    hands: { hunter, beast },
    calledEndBy: null,
    pendingFinalTurn: false,
    pendingExtraTurn: false,
    deckTopRevealed: false,
    phase: "playing",
    winner: null,
  };
}
