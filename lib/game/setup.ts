// Deck creation & initial round state (PRD §4.4).
// shuffle takes an RNG (dependency injection) → deterministic in tests; on the
// server the real RNG is the single source of truth (PRD §6.2 [T4]).

import type { Card, Color } from "./resolveDistrict";
import type { District, GameState, HandCard } from "./types";
import { BEAST_HP } from "./config";

const COLORS: Color[] = ["red", "green", "purple", "yellow"];

/** 32 cards: 4 colors × values 1–8 (deterministic order, not yet shuffled). */
export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const color of COLORS) {
    for (let value = 1; value <= 8; value++) {
      deck.push({ value, color });
    }
  }
  return deck;
}

/** Pure Fisher–Yates: returns a new array, does not mutate the input. */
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
 * Initial round-1 state. The RNG shuffles the color ranking and the deck.
 * Deal 5 cards one by one, Beast first; card i faces district i.
 */
export function createInitialGameState(rng: () => number): GameState {
  const colorRanking = shuffle(COLORS, rng);
  const deck = shuffle(createDeck(), rng);

  const dealt = deck.slice(0, 10);
  const remaining = deck.slice(10);

  const beast: HandCard[] = [];
  const hunter: HandCard[] = [];
  for (let i = 0; i < 5; i++) {
    beast.push({ ...dealt[i * 2], revealed: false }); // Beast first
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
