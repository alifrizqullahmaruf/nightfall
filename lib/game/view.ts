// Server-side hidden-info filter (PRD §6.2 [T3]).
// Turns the full GameState → a limited view for ONE player, so the opponent's
// cards & deck contents are never sent to a client that shouldn't see them (anti-cheat).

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
  /** Only set if effect 2 revealed the top card. */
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
