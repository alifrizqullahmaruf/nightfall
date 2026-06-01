// Central game state types (PRD §6.3).
import type { Card, Color, Winner } from "./resolveDistrict";
import type { District, DistrictResult } from "./resolveRound";

export type { Card, Color, Winner } from "./resolveDistrict";
export type { District, DistrictResult } from "./resolveRound";

export type Role = "hunter" | "beast";

/** Summary of the round that just resolved — used to show the resolution screen. */
export type ResolutionSummary = {
  round: number;
  trump: Color;
  hpBefore: number;
  hpAfter: number;
  totalDistricts: number;
  /** Per-district outcomes in resolution order (may be < totalDistricts if it ended early). */
  results: DistrictResult[];
  /** Game-over winner, or null if the game continues to a new round. */
  finalWinner: Winner | null;
};

/** A card on the rack: Card + visibility flag. `revealed` = "the opponent can also see it". */
export type HandCard = Card & { revealed: boolean };

export type GameState = {
  round: number;
  currentTurn: Role;
  deck: Card[];
  discard: Card[];
  /** index 0 = highest color = Trump. Carried between rounds (PRD §4.7). */
  colorRanking: Color[];
  districts: District[];
  beastHp: number;
  /** Fixed 5-element array; index = district (PRD §6.3 [D1]). */
  hands: { hunter: HandCard[]; beast: HandCard[] };
  calledEndBy: Role | null;
  pendingFinalTurn: boolean;
  /** Effect 5: the player gets an extra turn (PRD §4.6). */
  pendingExtraTurn: boolean;
  /** Effect 2: the top deck card is face-up to both players until drawn. */
  deckTopRevealed: boolean;
  phase: "playing" | "resolving" | "finished";
  winner: Winner | null;
  /** Set right after a round resolves; the UI shows it then clears it. */
  lastResolution?: ResolutionSummary;
};

/** The Trump color is always derived from the ranking (avoids duplicate state). */
export const trumpColor = (state: Pick<GameState, "colorRanking">): Color =>
  state.colorRanking[0];
