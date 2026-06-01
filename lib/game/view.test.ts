import { describe, it, expect } from "vitest";
import { viewFor } from "./view";
import type { GameState } from "./types";

function baseState(overrides: Partial<GameState> = {}): GameState {
  return {
    round: 2,
    currentTurn: "beast",
    deck: [
      { value: 5, color: "purple" },
      { value: 1, color: "green" },
    ],
    discard: [{ value: 3, color: "red" }],
    colorRanking: ["red", "yellow", "purple", "green"],
    districts: Array.from({ length: 5 }, () => ({ humans: 4, vampires: 0 })),
    beastHp: 11,
    hands: {
      hunter: [
        { value: 8, color: "red", revealed: false },
        { value: 4, color: "purple", revealed: true }, // satu terbuka
        { value: 7, color: "green", revealed: false },
        { value: 4, color: "green", revealed: false },
        { value: 6, color: "purple", revealed: false },
      ],
      beast: [
        { value: 2, color: "yellow", revealed: false },
        { value: 5, color: "green", revealed: false },
        { value: 7, color: "red", revealed: false },
        { value: 3, color: "purple", revealed: false },
        { value: 1, color: "green", revealed: false },
      ],
    },
    calledEndBy: null,
    pendingFinalTurn: false,
    pendingExtraTurn: false,
    deckTopRevealed: false,
    phase: "playing",
    winner: null,
    ...overrides,
  };
}

describe("viewFor (server-side hidden-info filter)", () => {
  it("shows the viewer their own full hand", () => {
    const v = viewFor(baseState(), "beast");
    expect(v.hands.mine).toEqual(baseState().hands.beast);
    expect(v.you).toBe("beast");
    expect(v.yourTurn).toBe(true);
  });

  it("redacts the opponent's UNREVEALED cards but keeps revealed ones", () => {
    const v = viewFor(baseState(), "beast"); // opponent = hunter
    expect(v.hands.opponent[0]).toEqual({ hidden: true }); // 8 red, unrevealed
    expect(v.hands.opponent[1]).toEqual({
      value: 4,
      color: "purple",
      revealed: true,
    }); // revealed → terlihat
    expect(v.hands.opponent[2]).toEqual({ hidden: true });
  });

  it("never leaks an unrevealed opponent card's value or color", () => {
    const v = viewFor(baseState(), "hunter"); // opponent = beast (semua tertutup)
    for (const c of v.hands.opponent) {
      expect(c).toEqual({ hidden: true });
      expect("value" in c).toBe(false);
    }
  });

  it("hides the deck contents (count only) unless the top is revealed", () => {
    expect(viewFor(baseState(), "beast").deckCount).toBe(2);
    expect(viewFor(baseState(), "beast").deckTop).toBeNull();

    const peeked = viewFor(baseState({ deckTopRevealed: true }), "beast");
    expect(peeked.deckTop).toEqual({ value: 5, color: "purple" });
  });

  it("exposes public info: discard, ranking, trump, districts, HP, turn", () => {
    const v = viewFor(baseState(), "hunter");
    expect(v.discard).toEqual([{ value: 3, color: "red" }]);
    expect(v.trumpColor).toBe("red");
    expect(v.beastHp).toBe(11);
    expect(v.round).toBe(2);
    expect(v.yourTurn).toBe(false);
  });

  it("reveals the opponent's full hand once the game is finished", () => {
    const v = viewFor(
      baseState({ phase: "finished", winner: "hunter" }),
      "beast",
    );
    expect(v.hands.opponent[0]).toEqual({
      value: 8,
      color: "red",
      revealed: false,
    });
    expect(v.winner).toBe("hunter");
  });
});
