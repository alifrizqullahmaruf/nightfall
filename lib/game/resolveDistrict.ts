// Resolusi satu distrik = fungsi murni (PRD §4.7, §6.2).
// Input: kartu Hunter, kartu Beast, urutan Ranking Board. Output: pemenang distrik.

export type Color = "red" | "green" | "purple" | "yellow";

export type Card = { value: number; color: Color };

export type Winner = "hunter" | "beast";

/**
 * Tentukan pemenang satu distrik.
 * @param colorRanking urutan warna; index 0 = tertinggi = Trump (PRD §4.3).
 */
export function resolveDistrict(
  hunter: Card,
  beast: Card,
  colorRanking: Color[],
): Winner {
  const trump = colorRanking[0];
  const hunterIsTrump = hunter.color === trump;
  const beastIsTrump = beast.color === trump;

  // Aturan 1: hanya satu kartu Trump → kartu itu menang (berapa pun nilainya).
  if (hunterIsTrump !== beastIsTrump) {
    return hunterIsTrump ? "hunter" : "beast";
  }

  // Aturan 2 (keduanya Trump) & Aturan 3 (keduanya non-Trump): nilai tertinggi menang.
  if (hunter.value !== beast.value) {
    return hunter.value > beast.value ? "hunter" : "beast";
  }

  // Seri (hanya mungkin saat keduanya non-Trump): warna lebih tinggi di ranking menang.
  return colorRanking.indexOf(hunter.color) < colorRanking.indexOf(beast.color)
    ? "hunter"
    : "beast";
}
