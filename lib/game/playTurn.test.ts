import { describe, it, expect } from "vitest";
import { playTurn } from "./playTurn";
import type { Card, Color, GameState } from "./types";

const rng = () => 0; // deterministic for dealing the new round
const card = (value: number, color: Color): Card => ({ value, color });

function baseState(): GameState {
  return {
    round: 1,
    currentTurn: "beast",
    deck: [
      { value: 1, color: "green" }, // top
      { value: 6, color: "yellow" },
      { value: 2, color: "red" },
    ],
    discard: [],
    colorRanking: ["red", "yellow", "purple", "green"], // Trump = red
    districts: Array.from({ length: 5 }, () => ({ humans: 4, vampires: 0 })),
    beastHp: 12,
    hands: {
      hunter: [
        { value: 8, color: "red", revealed: false },
        { value: 4, color: "purple", revealed: false },
        { value: 7, color: "green", revealed: false },
        { value: 4, color: "green", revealed: false },
        { value: 6, color: "purple", revealed: false },
      ],
      beast: [
        { value: 2, color: "yellow", revealed: false },
        { value: 3, color: "green", revealed: false }, // slot 1 → effect 3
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
  };
}

const sixDiscards = () =>
  Array.from({ length: 6 }, () => ({ value: 1 as const, color: "green" as const }));

describe("playTurn", () => {
  it("(A) discards the drawn card and triggers its effect, then passes turn", () => {
    const s = playTurn(baseState(), "beast", {
      type: "discardDrawn",
      params: { district: 0 },
    }, rng);
    expect(s.hands.beast[0].revealed).toBe(true); // effect 1: reveal your own card
    expect(s.discard).toEqual([{ value: 1, color: "green" }]);
    expect(s.deck).toHaveLength(2);
    expect(s.currentTurn).toBe("hunter");
  });

  it("(B) swaps the drawn card into a slot and discards the REMOVED card, triggering ITS effect", () => {
    const s = playTurn(baseState(), "beast", {
      type: "swap",
      slot: 1,
      params: { district: 2 },
    }, rng);
    // beast slot 1 (value 3 = effect 3) is discarded → reveal hunter's card at district 2
    expect(s.hands.beast[1]).toEqual({ value: 1, color: "green", revealed: false });
    expect(s.discard).toEqual([{ value: 3, color: "green" }]);
    expect(s.hands.hunter[2].revealed).toBe(true);
    expect(s.currentTurn).toBe("hunter");
  });

  it("rejects playing out of turn", () => {
    expect(() =>
      playTurn(baseState(), "hunter", { type: "discardDrawn" }, rng),
    ).toThrow();
  });

  it("effect 5 grants an extra turn (same player keeps the turn)", () => {
    const st = { ...baseState(), deck: [card(5, "purple"), card(1, "green")] };
    const s = playTurn(st, "beast", { type: "discardDrawn" }, rng);
    expect(s.currentTurn).toBe("beast");
    expect(s.pendingExtraTurn).toBe(false);
  });

  it("callEnd requires >=6 cards in discard, then hands the opponent a final turn", () => {
    expect(() => playTurn(baseState(), "beast", { type: "callEnd" }, rng)).toThrow();

    const st = { ...baseState(), discard: sixDiscards() };
    const s = playTurn(st, "beast", { type: "callEnd" }, rng);
    expect(s.calledEndBy).toBe("beast");
    expect(s.pendingFinalTurn).toBe(true);
    expect(s.currentTurn).toBe("hunter");
  });

  it("resolves the round after the opponent's final turn (no winner → new round)", () => {
    const st: GameState = {
      ...baseState(),
      discard: sixDiscards(),
      calledEndBy: "beast",
      pendingFinalTurn: true,
      currentTurn: "hunter",
      deck: [card(1, "green"), card(2, "red")],
    };
    const s = playTurn(st, "hunter", { type: "discardDrawn", params: { district: 0 } }, rng);
    expect(s.round).toBe(2);
    expect(s.phase).toBe("playing");
    expect(s.calledEndBy).toBeNull();
    expect(s.discard).toEqual([]);
    expect(s.currentTurn).toBe("beast");
  });

  it("card 8 can only be discarded with >=6 discard, and ends the round with no opponent turn", () => {
    const tooEarly = { ...baseState(), deck: [card(8, "red"), card(1, "green")] };
    expect(() =>
      playTurn(tooEarly, "beast", { type: "discardDrawn" }, rng),
    ).toThrow();

    const ready = {
      ...baseState(),
      deck: [card(8, "red"), card(1, "green")],
      discard: sixDiscards(),
    };
    const s = playTurn(ready, "beast", { type: "discardDrawn" }, rng);
    expect(s.round).toBe(2); // resolves immediately → new round
  });

  it("ends the round when the deck is empty at the start of a turn (PRD G4)", () => {
    const s = playTurn({ ...baseState(), deck: [] }, "beast", { type: "discardDrawn" }, rng);
    expect(s.round).toBe(2);
  });

  it("finishes the game when resolution produces a winner (Hunter depletes HP)", () => {
    const s = playTurn({ ...baseState(), deck: [], beastHp: 1 }, "beast", { type: "discardDrawn" }, rng);
    expect(s.phase).toBe("finished");
    expect(s.winner).toBe("hunter");
  });

  it("Beast survives if round 5 ends with no winner", () => {
    const s = playTurn({ ...baseState(), deck: [], round: 5 }, "beast", { type: "discardDrawn" }, rng);
    expect(s.phase).toBe("finished");
    expect(s.winner).toBe("beast");
  });
});
