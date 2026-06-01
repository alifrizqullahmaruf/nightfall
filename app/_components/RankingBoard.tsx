import type { Color } from "@/lib/game/types";

const SUIT: Record<Color, { tint: string; label: string }> = {
  red: { tint: "var(--color-suit-red)", label: "Marun" },
  green: { tint: "var(--color-suit-green)", label: "Lumut" },
  purple: { tint: "var(--color-suit-purple)", label: "Anggur" },
  yellow: { tint: "var(--color-suit-yellow)", label: "Amber" },
};

/** Color Ranking Board: slot teratas = Trump (PRD §4.3). */
export default function RankingBoard({ ranking }: { ranking: Color[] }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <p className="font-display text-[0.6rem] uppercase tracking-[0.3em] text-ash">
        Ranking
      </p>
      <div className="flex flex-col gap-1.5">
        {ranking.map((color, i) => {
          const isTrump = i === 0;
          return (
            <div
              key={color}
              className="flex items-center gap-2"
              title={isTrump ? `${SUIT[color].label} — Trump` : SUIT[color].label}
            >
              <span className="w-3 text-right font-display text-[0.6rem] text-ash">
                {i + 1}
              </span>
              <span
                className="h-6 w-6 rounded-full border"
                style={{
                  background: SUIT[color].tint,
                  borderColor: isTrump
                    ? "var(--color-blood-bright)"
                    : "color-mix(in srgb, var(--color-gold) 30%, transparent)",
                  boxShadow: isTrump
                    ? "0 0 14px -2px var(--color-blood)"
                    : undefined,
                }}
              />
              {isTrump && (
                <span className="font-display text-[0.55rem] uppercase tracking-[0.2em] text-gold-light">
                  Trump
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
