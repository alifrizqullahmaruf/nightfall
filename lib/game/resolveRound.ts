// Resolusi seluruh ronde = fungsi murni (PRD §4.7).
// Selesaikan tiap distrik kiri→kanan; cek kondisi menang SETELAH tiap distrik
// (bisa berhenti di tengah — PRD §4.8).

import { resolveDistrict, type Card, type Color, type Winner } from "./resolveDistrict";
import { VAMPIRES_TO_WIN } from "./config";

export type District = { humans: number; vampires: number };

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
  /** Berapa distrik yang sempat diselesaikan sebelum berhenti (≤ 5). */
  resolvedDistricts: number;
};

export function resolveRound(input: ResolveRoundInput): ResolveRoundResult {
  // Salin agar tidak memutasi input (fungsi murni).
  const districts = input.districts.map((d) => ({ ...d }));
  let beastHp = input.beastHp;
  let winner: Winner | null = null;
  let resolvedDistricts = 0;

  for (let i = 0; i < districts.length; i++) {
    const districtWinner = resolveDistrict(
      input.hunterRack[i],
      input.beastRack[i],
      input.colorRanking,
    );
    resolvedDistricts++;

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

  return { districts, beastHp, winner, resolvedDistricts };
}
