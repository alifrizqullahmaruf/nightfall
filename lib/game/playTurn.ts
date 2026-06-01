// Turn orchestrator (PRD §4.5) — ties together draw → discard/swap → effect →
// end of round → resolution → new round. Pure function (RNG is injected for
// dealing the new round; on the server the real RNG is the single source of truth [T4]).

import type { Card, Color, GameState, HandCard, ResolutionSummary, Role } from "./types";
import { applyEffect, type EffectAction } from "./applyEffect";
import { resolveRound } from "./resolveRound";
import { createDeck, shuffle } from "./setup";
import { MAX_ROUNDS } from "./config";

export type EffectParams = {
  district?: number;
  districtA?: number;
  districtB?: number;
  targetColor?: Color;
};

export type TurnAction =
  | { type: "discardDrawn"; params?: EffectParams }
  | { type: "swap"; slot: number; params?: EffectParams }
  | { type: "callEnd" };

const other = (p: Role): Role => (p === "hunter" ? "beast" : "hunter");

/** Build an EffectAction from the discarded card's value + the player's params. */
function buildEffectAction(value: number, params: EffectParams = {}): EffectAction {
  switch (value) {
    case 1:
      return { effect: 1, district: params.district ?? 0 };
    case 2:
      return { effect: 2 };
    case 3:
      return { effect: 3, district: params.district ?? 0 };
    case 4:
      return {
        effect: 4,
        districtA: params.districtA ?? 0,
        districtB: params.districtB ?? 0,
      };
    case 5:
      return { effect: 5 };
    case 6:
      return { effect: 6, district: params.district ?? 0 };
    case 7:
      return { effect: 7, targetColor: params.targetColor as Color };
    default:
      return { effect: 8 };
  }
}

function dealRound(deck: Card[]): {
  hunter: HandCard[];
  beast: HandCard[];
  remaining: Card[];
} {
  const dealt = deck.slice(0, 10);
  const beast: HandCard[] = [];
  const hunter: HandCard[] = [];
  for (let i = 0; i < 5; i++) {
    beast.push({ ...dealt[i * 2], revealed: false }); // Beast first
    hunter.push({ ...dealt[i * 2 + 1], revealed: false });
  }
  return { hunter, beast, remaining: deck.slice(10) };
}

/** New round: reshuffle, deal 5 cards; HP, curses, & ranking are preserved. */
function startNewRound(state: GameState, rng: () => number): GameState {
  const { hunter, beast, remaining } = dealRound(shuffle(createDeck(), rng));
  return {
    ...state,
    round: state.round + 1,
    currentTurn: "beast",
    deck: remaining,
    discard: [],
    hands: { hunter, beast },
    calledEndBy: null,
    pendingFinalTurn: false,
    pendingExtraTurn: false,
    deckTopRevealed: false,
    phase: "playing",
  };
}

/** End the round: resolve districts → winner? finished : new round (or Beast survives at round 5). */
function endRound(state: GameState, rng: () => number): GameState {
  const result = resolveRound({
    hunterRack: state.hands.hunter,
    beastRack: state.hands.beast,
    colorRanking: state.colorRanking,
    districts: state.districts,
    beastHp: state.beastHp,
  });
  const resolved: GameState = {
    ...state,
    districts: result.districts,
    beastHp: result.beastHp,
  };

  const finalWinner =
    result.winner ?? (state.round >= MAX_ROUNDS ? "beast" : null);

  const summary: ResolutionSummary = {
    round: state.round,
    trump: state.colorRanking[0],
    hpBefore: state.beastHp,
    hpAfter: result.beastHp,
    totalDistricts: state.districts.length,
    results: result.breakdown,
    finalWinner,
  };

  if (finalWinner) {
    // Game over (a side won, or the Beast survived round 5).
    return { ...resolved, winner: finalWinner, phase: "finished", lastResolution: summary };
  }
  return { ...startNewRound(resolved, rng), lastResolution: summary };
}

export function playTurn(
  state: GameState,
  player: Role,
  action: TurnAction,
  rng: () => number = Math.random,
): GameState {
  if (state.phase !== "playing") throw new Error("game is not in playing phase");
  if (state.currentTurn !== player) throw new Error("not your turn");

  // Call the end of the round (instead of drawing) — requires ≥ 6 in discard.
  if (action.type === "callEnd") {
    if (state.discard.length < 6) {
      throw new Error("need >= 6 cards in discard to call end of round");
    }
    return {
      ...state,
      calledEndBy: player,
      pendingFinalTurn: true,
      currentTurn: other(player),
    };
  }

  // Deck empty at the start of a turn → the round ends now, the player does not act (PRD G4).
  if (state.deck.length === 0) {
    return endRound(state, rng);
  }

  // Draw the top card.
  const drawn = state.deck[0];
  const deck = state.deck.slice(1);

  // Determine the discarded card & the rack after the action.
  let hands = state.hands;
  let discarded: Card;
  if (action.type === "swap") {
    const removed = state.hands[player][action.slot];
    const newHand = [...state.hands[player]];
    newHand[action.slot] = { value: drawn.value, color: drawn.color, revealed: false };
    hands = { ...state.hands, [player]: newHand };
    discarded = { value: removed.value, color: removed.color };
  } else {
    discarded = drawn; // discard the card just drawn
  }

  // Card 8 may only be discarded when the discard pile already has ≥ 6 (PRD §4.6).
  if (discarded.value === 8 && state.discard.length < 6) {
    throw new Error("card 8 can only be discarded with >= 6 in discard pile");
  }

  let next: GameState = {
    ...state,
    deck,
    hands,
    discard: [...state.discard, discarded],
    deckTopRevealed: false, // the top card changed because we drew
  };

  next = applyEffect(next, player, buildEffectAction(discarded.value, action.params));

  // Post-effect flow (priority order):
  if (discarded.value === 8) {
    return endRound(next, rng); // end the round now, the opponent gets no turn
  }
  if (next.pendingExtraTurn) {
    return { ...next, pendingExtraTurn: false, currentTurn: player }; // effect 5
  }
  if (next.calledEndBy !== null && player !== next.calledEndBy) {
    return endRound(next, rng); // the opponent's final turn is done
  }
  return { ...next, currentTurn: other(player) };
}
