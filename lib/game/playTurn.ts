// Orkestrator giliran (PRD §4.5) — menyatukan draw → buang/tukar → efek →
// akhir ronde → resolusi → ronde baru. Fungsi murni (RNG di-inject untuk
// pembagian ronde baru; di server RNG asli = sumber kebenaran tunggal [T4]).

import type { Card, Color, GameState, HandCard, Role } from "./types";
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

/** Bangun EffectAction dari nilai kartu yang dibuang + parameter pemain. */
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
    beast.push({ ...dealt[i * 2], revealed: false }); // Beast duluan
    hunter.push({ ...dealt[i * 2 + 1], revealed: false });
  }
  return { hunter, beast, remaining: deck.slice(10) };
}

/** Ronde baru: kocok ulang, bagi 5 kartu; HP, kutukan, & ranking dipertahankan. */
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

/** Selesaikan ronde: resolusi distrik → menang? selesai : ronde baru (atau Beast bertahan di ronde 5). */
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

  if (result.winner) {
    return { ...resolved, winner: result.winner, phase: "finished" };
  }
  if (state.round >= MAX_ROUNDS) {
    return { ...resolved, winner: "beast", phase: "finished" }; // Beast bertahan (PRD §4.7)
  }
  return startNewRound(resolved, rng);
}

export function playTurn(
  state: GameState,
  player: Role,
  action: TurnAction,
  rng: () => number = Math.random,
): GameState {
  if (state.phase !== "playing") throw new Error("game is not in playing phase");
  if (state.currentTurn !== player) throw new Error("not your turn");

  // Panggil akhir ronde (alternatif menarik kartu) — butuh ≥ 6 buangan.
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

  // Deck habis di awal giliran → ronde langsung berakhir, pemain tidak beraksi (PRD G4).
  if (state.deck.length === 0) {
    return endRound(state, rng);
  }

  // Tarik kartu teratas.
  const drawn = state.deck[0];
  const deck = state.deck.slice(1);

  // Tentukan kartu yang dibuang & rak setelah aksi.
  let hands = state.hands;
  let discarded: Card;
  if (action.type === "swap") {
    const removed = state.hands[player][action.slot];
    const newHand = [...state.hands[player]];
    newHand[action.slot] = { value: drawn.value, color: drawn.color, revealed: false };
    hands = { ...state.hands, [player]: newHand };
    discarded = { value: removed.value, color: removed.color };
  } else {
    discarded = drawn; // buang kartu yang baru ditarik
  }

  // Kartu 8 hanya boleh dibuang jika buangan saat ini ≥ 6 (PRD §4.6).
  if (discarded.value === 8 && state.discard.length < 6) {
    throw new Error("card 8 can only be discarded with >= 6 in discard pile");
  }

  let next: GameState = {
    ...state,
    deck,
    hands,
    discard: [...state.discard, discarded],
    deckTopRevealed: false, // kartu teratas berubah karena ditarik
  };

  next = applyEffect(next, player, buildEffectAction(discarded.value, action.params));

  // Alur pasca-efek (urutan prioritas):
  if (discarded.value === 8) {
    return endRound(next, rng); // langsung akhiri ronde, lawan tak dapat giliran
  }
  if (next.pendingExtraTurn) {
    return { ...next, pendingExtraTurn: false, currentTurn: player }; // efek 5
  }
  if (next.calledEndBy !== null && player !== next.calledEndBy) {
    return endRound(next, rng); // giliran terakhir lawan selesai
  }
  return { ...next, currentTurn: other(player) };
}
