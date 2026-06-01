// Filter hidden-info server-side (PRD §6.2 [T3]).
// Mengubah GameState lengkap → tampilan terbatas untuk SATU pemain, agar kartu
// lawan & isi deck tak pernah terkirim ke klien yang tak berhak (anti-cheat).

import type {
  Card,
  Color,
  District,
  GameState,
  HandCard,
  Role,
  Winner,
} from "./types";

export type HiddenCard = { hidden: true };
export type ViewCard = HandCard | HiddenCard;

export type GameView = {
  you: Role;
  yourTurn: boolean;
  round: number;
  currentTurn: Role;
  deckCount: number;
  /** Hanya terisi jika efek 2 membuka kartu teratas. */
  deckTop: Card | null;
  discard: Card[];
  colorRanking: Color[];
  trumpColor: Color;
  districts: District[];
  beastHp: number;
  hands: { mine: HandCard[]; opponent: ViewCard[] };
  calledEndBy: Role | null;
  pendingFinalTurn: boolean;
  phase: GameState["phase"];
  winner: Winner | null;
};

const other = (p: Role): Role => (p === "hunter" ? "beast" : "hunter");

export function viewFor(state: GameState, viewer: Role): GameView {
  const opponent = other(viewer);
  const gameOver = state.phase === "finished";

  return {
    you: viewer,
    yourTurn: state.currentTurn === viewer,
    round: state.round,
    currentTurn: state.currentTurn,
    deckCount: state.deck.length,
    deckTop:
      state.deckTopRevealed && state.deck.length > 0 ? state.deck[0] : null,
    discard: state.discard,
    colorRanking: state.colorRanking,
    trumpColor: state.colorRanking[0],
    districts: state.districts,
    beastHp: state.beastHp,
    hands: {
      mine: state.hands[viewer],
      opponent: state.hands[opponent].map((card) =>
        card.revealed || gameOver ? card : { hidden: true },
      ),
    },
    calledEndBy: state.calledEndBy,
    pendingFinalTurn: state.pendingFinalTurn,
    phase: state.phase,
    winner: state.winner,
  };
}
