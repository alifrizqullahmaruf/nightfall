import type { Color } from "@/lib/game/types";

const SUIT: Record<Color, { tint: string; label: string }> = {
  red: { tint: "var(--color-suit-red)", label: "Maroon" },
  green: { tint: "var(--color-suit-green)", label: "Moss" },
  purple: { tint: "var(--color-suit-purple)", label: "Wine" },
  yellow: { tint: "var(--color-suit-yellow)", label: "Amber" },
};

/** Color Ranking Board: top slot = Trump (PRD §4.3). */
export default function RankingBoard({
  ranking,
  selectable = false,
  onPick,
}: {
  ranking: Color[];
  /** For effect 7: a non-Trump token can be clicked to become the new Trump. */
  selectable?: boolean;
  onPick?: (color: Color) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <p className="font-display text-[0.6rem] uppercase tracking-[0.3em] text-ash">
        Ranking
      </p>
      <div className="flex flex-col gap-1.5">
        {ranking.map((color, i) => {
          const isTrump = i === 0;
          const canPick = selectable && !isTrump;
          const dot = (
            <span
              className="block h-6 w-6 rounded-full border transition-transform"
              style={{
                background: SUIT[color].tint,
                borderColor: isTrump
                  ? "var(--color-blood-bright)"
                  : canPick
                    ? "var(--color-gold-light)"
                    : "color-mix(in srgb, var(--color-gold) 30%, transparent)",
                boxShadow: isTrump
                  ? "0 0 14px -2px var(--color-blood)"
                  : canPick
                    ? "0 0 12px -2px var(--color-gold)"
                    : undefined,
              }}
            />
          );
          return (
            <div
              key={color}
              className="flex items-center gap-2"
              title={isTrump ? `${SUIT[color].label} — Trump` : SUIT[color].label}
            >
              <span className="w-3 text-right font-display text-[0.6rem] text-ash">
                {i + 1}
              </span>
              {canPick ? (
                <button
                  type="button"
                  onClick={() => onPick?.(color)}
                  className="hover:scale-110"
                  aria-label={`Make ${SUIT[color].label} Trump`}
                >
                  {dot}
                </button>
              ) : (
                dot
              )}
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
