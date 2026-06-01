import { describe, it, expect } from "vitest";
import { resolveRound } from "./resolveRound";
import type { Card, Color } from "./resolveDistrict";

// Ranking: red > yellow > purple > green (Trump = red). Matches the PRD §4.9 example.
const RANKING: Color[] = ["red", "yellow", "purple", "green"];

const freshDistricts = () =>
  Array.from({ length: 5 }, () => ({ humans: 4, vampires: 0 }));

describe("resolveRound", () => {
  it("resolves all 5 districts left-to-right and applies outcomes (PRD §4.9)", () => {
    const hunterRack: Card[] = [
      { value: 8, color: "red" }, // D1 trump
      { value: 4, color: "purple" }, // D2
      { value: 7, color: "green" }, // D3
      { value: 4, color: "green" }, // D4
      { value: 6, color: "purple" }, // D5
    ];
    const beastRack: Card[] = [
      { value: 2, color: "yellow" }, // D1
      { value: 5, color: "green" }, // D2
      { value: 7, color: "red" }, // D3 trump
      { value: 3, color: "purple" }, // D4
      { value: 1, color: "green" }, // D5
    ];

    const result = resolveRound({
      hunterRack,
      beastRack,
      colorRanking: RANKING,
      districts: freshDistricts(),
      beastHp: 12,
    });

    // D1 Hunter, D2 Beast, D3 Beast, D4 Hunter, D5 Hunter → Beast -3 HP
    expect(result.beastHp).toBe(9);
    expect(result.districts[1].vampires).toBe(1);
    expect(result.districts[2].vampires).toBe(1);
    expect(result.winner).toBeNull();
    expect(result.resolvedDistricts).toBe(5);

    // Per-district breakdown for the resolution screen.
    expect(result.breakdown).toHaveLength(5);
    expect(result.breakdown.map((b) => b.winner)).toEqual([
      "hunter",
      "beast",
      "beast",
      "hunter",
      "hunter",
    ]);
    expect(result.breakdown[0]).toEqual({
      winner: "hunter",
      hunter: { value: 8, color: "red" },
      beast: { value: 2, color: "yellow" },
    });
  });

  it("ends immediately when Beast reaches 4 vampires mid-resolution (PRD §4.8)", () => {
    const districts = freshDistricts();
    districts[0] = { humans: 1, vampires: 3 }; // one more curse → win

    const hunterRack: Card[] = [
      { value: 1, color: "green" }, // D1 → Beast wins (see below)
      { value: 8, color: "red" },
      { value: 8, color: "red" },
      { value: 8, color: "red" },
      { value: 8, color: "red" },
    ];
    const beastRack: Card[] = [
      { value: 5, color: "green" }, // D1 Beast 5 > Hunter 1 → Beast wins → vampires become 4
      { value: 1, color: "green" },
      { value: 1, color: "green" },
      { value: 1, color: "green" },
      { value: 1, color: "green" },
    ];

    const result = resolveRound({
      hunterRack,
      beastRack,
      colorRanking: RANKING,
      districts,
      beastHp: 12,
    });

    expect(result.winner).toBe("beast");
    expect(result.districts[0].vampires).toBe(4);
    expect(result.resolvedDistricts).toBe(1); // the remaining districts are not resolved
    expect(result.beastHp).toBe(12); // no further resolution
  });

  it("ends immediately when Hunter drops Beast to 0 HP mid-resolution", () => {
    const hunterRack: Card[] = [
      { value: 8, color: "red" }, // D1 trump → Hunter menang → HP 1→0
      { value: 1, color: "green" },
      { value: 1, color: "green" },
      { value: 1, color: "green" },
      { value: 1, color: "green" },
    ];
    const beastRack: Card[] = [
      { value: 2, color: "green" },
      { value: 8, color: "red" },
      { value: 8, color: "red" },
      { value: 8, color: "red" },
      { value: 8, color: "red" },
    ];

    const result = resolveRound({
      hunterRack,
      beastRack,
      colorRanking: RANKING,
      districts: freshDistricts(),
      beastHp: 1,
    });

    expect(result.winner).toBe("hunter");
    expect(result.beastHp).toBe(0);
    expect(result.resolvedDistricts).toBe(1);
  });

  it("does not mutate the input districts array (pure function)", () => {
    const districts = freshDistricts();
    const hunterRack: Card[] = Array.from({ length: 5 }, () => ({
      value: 1,
      color: "green" as Color,
    }));
    const beastRack: Card[] = Array.from({ length: 5 }, () => ({
      value: 8,
      color: "green" as Color,
    }));

    resolveRound({
      hunterRack,
      beastRack,
      colorRanking: RANKING,
      districts,
      beastHp: 12,
    });

    expect(districts.every((d) => d.vampires === 0)).toBe(true);
  });
});
