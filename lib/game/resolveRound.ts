// Resolving a whole round = pure function (PRD §4.7).
// Resolve each district left→right; check the win condition AFTER each district
// (it can stop mid-resolution — PRD §4.8).

import { resolveDistrict, type Card, type Color, type Winner } from "./resolveDistrict";
import { VAMPIRES_TO_WIN } from "./config";

export type District = { humans: number; vampires: number };

/** Per-district outcome, for showing the resolution to players. */
export type DistrictResult = { winner: Winner; hunter: Card; beast: Card };

export type ResolveRoundInput = {
  hunterRack: Card[];
  beastRack: Card[];
  colorRanking: Color[];
  districts: District[];
  beastHp: number;
};

export type ResolveRoundResult = {
  districts: District[];
  beastHp: number;
  winner: Winner | null;
  /** How many districts were resolved before stopping (≤ 5). */
  resolvedDistricts: number;
  /** Per-district outcomes in resolution order (length = resolvedDistricts). */
  breakdown: DistrictResult[];
};

export function resolveRound(input: ResolveRoundInput): ResolveRoundResult {
  // Clone so we never mutate the input (pure function).
  const districts = input.districts.map((d) => ({ ...d }));
  let beastHp = input.beastHp;
  let winner: Winner | null = null;
  let resolvedDistricts = 0;
  const breakdown: DistrictResult[] = [];

  for (let i = 0; i < districts.length; i++) {
    const districtWinner = resolveDistrict(
      input.hunterRack[i],
      input.beastRack[i],
      input.colorRanking,
    );
    resolvedDistricts++;
    breakdown.push({
      winner: districtWinner,
      hunter: input.hunterRack[i],
      beast: input.beastRack[i],
    });

    if (districtWinner === "beast") {
      districts[i].vampires += 1;
      districts[i].humans -= 1;
      if (districts[i].vampires >= VAMPIRES_TO_WIN) {
        winner = "beast";
        break;
      }
    } else {
      beastHp -= 1;
      if (beastHp <= 0) {
        winner = "hunter";
        break;
      }
    }
  }

  return { districts, beastHp, winner, resolvedDistricts, breakdown };
}
