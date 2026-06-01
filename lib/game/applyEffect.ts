// The 8 card effects as a pure reducer (PRD §4.6).
// Each helper returns a NEW GameState; the input is never mutated.
// Board effects: 1,3,4,6,7. Flow flags: 2 (reveal deck top), 5 (extra turn).
// Effect 8 (end the round) = no-op here; handled by the turn orchestrator.

import type { Color, GameState, Role } from "./types";

export type EffectAction =
  | { effect: 1; district: number } // reveal one of your own cards (to the opponent)
  | { effect: 2 } // reveal the top deck card
  | { effect: 3; district: number } // reveal one of the opponent's cards
  | { effect: 4; districtA: number; districtB: number } // swap two of your cards
  | { effect: 5 } // extra turn
  | { effect: 6; district: number } // swap with the opponent at the same district
  | { effect: 7; targetColor: Color } // swap the Trump token
  | { effect: 8 }; // end the round (handled by the orchestrator)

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
  if (target <= 0) return state; // already Trump / not found → no effect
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
      // Impossible to trigger when the deck is empty → skipped (PRD §4.5 [G3]).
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
      return state; // end the round: handled by the turn orchestrator
  }
}
