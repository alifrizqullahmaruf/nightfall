import { describe, it, expect } from "vitest";
import { createDeck, shuffle, createInitialGameState } from "./setup";
import type { Card, Color } from "./resolveDistrict";

// RNG deterministik (mulberry32) untuk test yang reproducible.
function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cardKey = (c: Card) => `${c.color}-${c.value}`;
const COLORS: Color[] = ["red", "green", "purple", "yellow"];

describe("createDeck", () => {
  it("creates 32 unique cards: 4 colors × values 1-8", () => {
    const deck = createDeck();
    expect(deck).toHaveLength(32);
    expect(new Set(deck.map(cardKey)).size).toBe(32);
    for (const color of COLORS) {
      const values = deck
        .filter((c) => c.color === color)
        .map((c) => c.value)
        .sort((a, b) => a - b);
      expect(values).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    }
  });
});

describe("shuffle", () => {
  it("returns a permutation without mutating the input", () => {
    const input = createDeck();
    const snapshot = [...input];
    const out = shuffle(input, makeRng(42));
    expect(out).toHaveLength(input.length);
    expect(out.map(cardKey).sort()).toEqual(snapshot.map(cardKey).sort());
    expect(input).toEqual(snapshot); // input tidak berubah
  });

  it("is deterministic for a given rng seed", () => {
    expect(shuffle(createDeck(), makeRng(7))).toEqual(
      shuffle(createDeck(), makeRng(7)),
    );
  });
});

describe("createInitialGameState", () => {
  it("sets up a fresh round-1 state (PRD §4.4)", () => {
    const s = createInitialGameState(makeRng(1));
    expect(s.round).toBe(1);
    expect(s.currentTurn).toBe("beast"); // Beast jalan duluan
    expect(s.beastHp).toBe(12);
    expect(s.phase).toBe("playing");
    expect(s.winner).toBeNull();
    expect(s.calledEndBy).toBeNull();
    expect(s.pendingFinalTurn).toBe(false);
    expect(s.discard).toEqual([]);
    expect(s.districts).toHaveLength(5);
    expect(s.districts.every((d) => d.humans === 4 && d.vampires === 0)).toBe(
      true,
    );
    expect(new Set(s.colorRanking).size).toBe(4);
    expect(s.hands.hunter).toHaveLength(5);
    expect(s.hands.beast).toHaveLength(5);
    expect(
      [...s.hands.hunter, ...s.hands.beast].every((c) => c.revealed === false),
    ).toBe(true);
  });

  it("conserves all 32 cards across deck + hands with no duplicates", () => {
    const s = createInitialGameState(makeRng(123));
    expect(s.deck).toHaveLength(22); // 32 - (5 + 5)
    const all = [...s.deck, ...s.hands.hunter, ...s.hands.beast];
    expect(all).toHaveLength(32);
    expect(new Set(all.map(cardKey)).size).toBe(32);
  });
});
