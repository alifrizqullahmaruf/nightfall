// 8 efek kartu sebagai reducer murni (PRD §4.6).
// Setiap fungsi mengembalikan GameState BARU; input tidak dimutasi.
// Efek board: 1,3,4,6,7. Flag flow: 2 (buka deck), 5 (giliran ekstra).
// Efek 8 (akhiri ronde) = no-op di sini; ditangani orkestrator giliran.

import type { Color, GameState, Role } from "./types";

export type EffectAction =
  | { effect: 1; district: number } // buka kartumu sendiri (ke lawan)
  | { effect: 2 } // buka kartu teratas deck
  | { effect: 3; district: number } // buka kartu lawan
  | { effect: 4; districtA: number; districtB: number } // tukar 2 kartumu
  | { effect: 5 } // giliran ekstra
  | { effect: 6; district: number } // tukar dgn lawan di distrik sama
  | { effect: 7; targetColor: Color } // tukar token Trump
  | { effect: 8 }; // akhiri ronde (ditangani orkestrator)

const other = (p: Role): Role => (p === "hunter" ? "beast" : "hunter");

function reveal(state: GameState, role: Role, district: number): GameState {
  const hand = state.hands[role].map((card, i) =>
    i === district ? { ...card, revealed: true } : card,
  );
  return { ...state, hands: { ...state.hands, [role]: hand } };
}

function swapWithinHand(
  state: GameState,
  role: Role,
  a: number,
  b: number,
): GameState {
  const hand = [...state.hands[role]];
  [hand[a], hand[b]] = [hand[b], hand[a]];
  return { ...state, hands: { ...state.hands, [role]: hand } };
}

function swapAcrossHands(
  state: GameState,
  player: Role,
  district: number,
): GameState {
  const opponent = other(player);
  const playerHand = [...state.hands[player]];
  const opponentHand = [...state.hands[opponent]];
  [playerHand[district], opponentHand[district]] = [
    opponentHand[district],
    playerHand[district],
  ];
  return {
    ...state,
    hands: {
      ...state.hands,
      [player]: playerHand,
      [opponent]: opponentHand,
    },
  };
}

function swapTrump(state: GameState, targetColor: Color): GameState {
  const ranking = [...state.colorRanking];
  const target = ranking.indexOf(targetColor);
  if (target <= 0) return state; // sudah Trump / tak ditemukan → tak ada efek
  [ranking[0], ranking[target]] = [ranking[target], ranking[0]];
  return { ...state, colorRanking: ranking };
}

export function applyEffect(
  state: GameState,
  player: Role,
  action: EffectAction,
): GameState {
  switch (action.effect) {
    case 1:
      return reveal(state, player, action.district);
    case 2:
      // Tak mungkin dipicu saat deck kosong → dilewati (PRD §4.5 [G3]).
      return state.deck.length === 0
        ? state
        : { ...state, deckTopRevealed: true };
    case 3:
      return reveal(state, other(player), action.district);
    case 4:
      return swapWithinHand(state, player, action.districtA, action.districtB);
    case 5:
      return { ...state, pendingExtraTurn: true };
    case 6:
      return swapAcrossHands(state, player, action.district);
    case 7:
      return swapTrump(state, action.targetColor);
    case 8:
      return state; // akhiri ronde: ditangani orkestrator giliran
  }
}
