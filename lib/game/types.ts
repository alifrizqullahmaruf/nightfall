// Tipe state game terpusat (PRD §6.3).
import type { Card, Color, Winner } from "./resolveDistrict";
import type { District } from "./resolveRound";

export type { Card, Color, Winner } from "./resolveDistrict";
export type { District } from "./resolveRound";

export type Role = "hunter" | "beast";

/** Kartu di rak: Card + flag visibilitas. `revealed` = "lawan ikut melihat". */
export type HandCard = Card & { revealed: boolean };

export type GameState = {
  round: number;
  currentTurn: Role;
  deck: Card[];
  discard: Card[];
  /** index 0 = warna tertinggi = Trump. Dibawa antar-ronde (PRD §4.7). */
  colorRanking: Color[];
  districts: District[];
  beastHp: number;
  /** Array tetap 5 elemen; index = distrik (PRD §6.3 [D1]). */
  hands: { hunter: HandCard[]; beast: HandCard[] };
  calledEndBy: Role | null;
  pendingFinalTurn: boolean;
  /** Efek 5: pemain dapat giliran ekstra (PRD §4.6). */
  pendingExtraTurn: boolean;
  /** Efek 2: kartu teratas deck terbuka untuk kedua pemain sampai ditarik. */
  deckTopRevealed: boolean;
  phase: "playing" | "resolving" | "finished";
  winner: Winner | null;
};

/** Warna Trump selalu diturunkan dari ranking (hindari state ganda). */
export const trumpColor = (state: Pick<GameState, "colorRanking">): Color =>
  state.colorRanking[0];
