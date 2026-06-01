// Resolving a single district = pure function (PRD §4.7, §6.2).
// Input: Hunter card, Beast card, Ranking Board order. Output: district winner.

export type Color = "red" | "green" | "purple" | "yellow";

export type Card = { value: number; color: Color };

export type Winner = "hunter" | "beast";

/**
 * Decide the winner of one district.
 * @param colorRanking color order; index 0 = highest = Trump (PRD §4.3).
 */
export function resolveDistrict(
  hunter: Card,
  beast: Card,
  colorRanking: Color[],
): Winner {
  const trump = colorRanking[0];
  const hunterIsTrump = hunter.color === trump;
  const beastIsTrump = beast.color === trump;

  // Rule 1: only one Trump card → that card wins (whatever its value).
  if (hunterIsTrump !== beastIsTrump) {
    return hunterIsTrump ? "hunter" : "beast";
  }

  // Rule 2 (both Trump) & Rule 3 (both non-Trump): the higher value wins.
  if (hunter.value !== beast.value) {
    return hunter.value > beast.value ? "hunter" : "beast";
  }

  // Tie (only possible when both are non-Trump): higher color in the ranking wins.
  return colorRanking.indexOf(hunter.color) < colorRanking.indexOf(beast.color)
    ? "hunter"
    : "beast";
}
