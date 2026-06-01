import type { Color } from "@/lib/game/types";

const SUIT: Record<Color, { tint: string; symbol: string; label: string }> = {
  red: { tint: "var(--color-suit-red)", symbol: "✠", label: "Marun" },
  green: { tint: "var(--color-suit-green)", symbol: "❦", label: "Lumut" },
  purple: { tint: "var(--color-suit-purple)", symbol: "☙", label: "Anggur" },
  yellow: { tint: "var(--color-suit-yellow)", symbol: "✶", label: "Amber" },
};

const GOLD_FAINT = "color-mix(in srgb, var(--color-gold) 16%, transparent)";

const BASE =
  "relative aspect-[5/7] w-16 select-none overflow-hidden rounded-md border transition-transform duration-300 hover:-translate-y-1 sm:w-20";

export default function PlayingCard({
  value,
  color,
  revealed = false,
  faceDown = false,
  isTrump = false,
}: {
  value: number;
  color: Color;
  revealed?: boolean;
  faceDown?: boolean;
  isTrump?: boolean;
}) {
  // Tertutup: muka depan TIDAK dirender — nilai/warna tak pernah masuk DOM.
  if (faceDown) {
    return (
      <div
        className={`${BASE} bg-crypt`}
        style={{ borderColor: GOLD_FAINT }}
        aria-label="Kartu tertutup"
      >
        <div
          className="absolute inset-1.5 rounded-sm border"
          style={{ borderColor: GOLD_FAINT }}
        />
        <div className="absolute inset-0 grid place-items-center font-display text-2xl text-[color-mix(in_srgb,var(--color-gold)_45%,transparent)]">
          ☩
        </div>
      </div>
    );
  }

  const suit = SUIT[color];

  return (
    <div
      className={`${BASE} font-display text-parchment`}
      style={{
        borderColor: isTrump
          ? "var(--color-blood-bright)"
          : "color-mix(in srgb, var(--color-gold) 35%, transparent)",
        background: `linear-gradient(160deg, color-mix(in srgb, ${suit.tint} 70%, black), var(--color-crypt))`,
        boxShadow: isTrump
          ? "0 0 22px -4px var(--color-blood), inset 0 0 0 1px color-mix(in srgb, var(--color-blood-bright) 50%, transparent)"
          : undefined,
      }}
      aria-label={`${value} ${suit.label}${isTrump ? " (Trump)" : ""}`}
    >
      <span className="absolute left-1.5 top-1 text-lg font-bold leading-none">
        {value}
      </span>
      <span className="absolute inset-0 grid place-items-center text-2xl opacity-90">
        {suit.symbol}
      </span>
      <span className="absolute bottom-1 right-1.5 rotate-180 text-lg font-bold leading-none">
        {value}
      </span>
      {isTrump && (
        <span className="absolute right-1 top-1 text-[0.55rem] uppercase tracking-wider text-gold-light">
          ♛
        </span>
      )}
      {revealed && (
        <span className="absolute inset-x-0 bottom-0 bg-[color-mix(in_srgb,var(--color-blood)_55%,transparent)] text-center text-[0.5rem] uppercase tracking-[0.2em] text-parchment">
          terbuka
        </span>
      )}
    </div>
  );
}
