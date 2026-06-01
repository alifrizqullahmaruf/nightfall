import { describe, it, expect } from "vitest";
import { applyEffect } from "./applyEffect";
import type { GameState } from "./types";

function baseState(): GameState {
  return {
    round: 1,
    currentTurn: "beast",
    deck: [{ value: 5, color: "purple" }],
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
  };
}

describe("applyEffect", () => {
  it("effect 1 — reveals one of your OWN cards (to opponent)", () => {
    const s = applyEffect(baseState(), "beast", { effect: 1, district: 0 });
    expect(s.hands.beast[0].revealed).toBe(true);
    expect(s.hands.beast[1].revealed).toBe(false);
  });

  it("effect 2 — reveals top deck card; skipped when deck is empty", () => {
    expect(applyEffect(baseState(), "beast", { effect: 2 }).deckTopRevealed).toBe(
      true,
    );
    const empty = { ...baseState(), deck: [] };
    expect(applyEffect(empty, "beast", { effect: 2 }).deckTopRevealed).toBe(false);
  });

  it("effect 3 — reveals one of the OPPONENT's cards", () => {
    const s = applyEffect(baseState(), "beast", { effect: 3, district: 2 });
    expect(s.hands.hunter[2].revealed).toBe(true);
  });

  it("effect 4 — swaps two of your own cards, carrying revealed status", () => {
    const pre = applyEffect(baseState(), "hunter", { effect: 1, district: 0 }); // reveal d0
    const s = applyEffect(pre, "hunter", {
      effect: 4,
      districtA: 0,
      districtB: 3,
    });
    expect(s.hands.hunter[0]).toEqual({ value: 4, color: "green", revealed: false });
    expect(s.hands.hunter[3]).toEqual({ value: 8, color: "red", revealed: true });
  });

  it("effect 5 — flags an extra turn", () => {
    expect(applyEffect(baseState(), "beast", { effect: 5 }).pendingExtraTurn).toBe(
      true,
    );
  });

  it("effect 6 — swaps your card with opponent's at the SAME district", () => {
    const s = applyEffect(baseState(), "hunter", { effect: 6, district: 1 });
    expect(s.hands.hunter[1]).toEqual({ value: 5, color: "green", revealed: false });
    expect(s.hands.beast[1]).toEqual({ value: 4, color: "purple", revealed: false });
  });

  it("effect 7 — swaps the Trump token with another color", () => {
    const s = applyEffect(baseState(), "beast", {
      effect: 7,
      targetColor: "purple",
    });
    expect(s.colorRanking).toEqual(["purple", "yellow", "red", "green"]);
  });

  it("does not mutate the input state (pure)", () => {
    const base = baseState();
    const snapshot = JSON.stringify(base);
    applyEffect(base, "beast", { effect: 7, targetColor: "purple" });
    applyEffect(base, "hunter", { effect: 4, districtA: 0, districtB: 3 });
    expect(JSON.stringify(base)).toBe(snapshot);
  });
});
