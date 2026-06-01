// Always-visible quick reference for the 8 card effects (PRD §4.6).
const EFFECTS: [number, string][] = [
  [1, "Reveal one of your cards (to opponent)"],
  [2, "Reveal the top deck card"],
  [3, "Reveal one of the opponent's cards"],
  [4, "Swap the positions of two of your cards"],
  [5, "Take another turn"],
  [6, "Swap with the opponent (same district)"],
  [7, "Swap the Trump token with another color"],
  [8, "End the round (needs ≥ 6 in discard)"],
];

export default function EffectsLegend() {
  return (
    <div className="w-full max-w-2xl border-t border-[color-mix(in_srgb,var(--color-gold)_14%,transparent)] pt-4">
      <p className="text-center font-display text-[0.6rem] uppercase tracking-[0.35em] text-ash">
        Card Effects
      </p>
      <ul className="mx-auto mt-3 grid max-w-xl grid-cols-1 gap-x-10 gap-y-1.5 sm:grid-cols-2">
        {EFFECTS.map(([n, text]) => (
          <li key={n} className="flex items-baseline gap-3">
            <span className="w-4 text-center font-display text-sm font-bold text-gold-light">
              {n}
            </span>
            <span className="font-body text-xs text-ash">{text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
