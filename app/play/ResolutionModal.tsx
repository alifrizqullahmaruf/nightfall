import type { ResolutionSummary, Role } from "@/lib/game/types";
import PlayingCard from "../_components/PlayingCard";

const ROLE_LABEL: Record<Role, string> = {
  beast: "The Beast",
  hunter: "The Hunter",
};

export default function ResolutionModal({
  summary,
  onContinue,
}: {
  summary: ResolutionSummary;
  onContinue: () => void;
}) {
  const hpLost = summary.hpBefore - summary.hpAfter;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Round resolution"
      className="fixed inset-0 z-50 grid place-items-center p-4"
    >
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />

      <div className="nf-reveal relative max-h-[88vh] w-full max-w-lg overflow-y-auto border border-[color-mix(in_srgb,var(--color-gold)_30%,transparent)] bg-crypt px-7 py-7 text-center shadow-[0_0_60px_-10px_var(--color-blood)]">
        <p className="font-display text-[0.65rem] uppercase tracking-[0.4em] text-ash">
          Round {summary.round} Resolution
        </p>
        <div className="nf-rule mt-3 mb-5 text-gold">
          <span className="rotate-45 text-xs text-gold">◆</span>
        </div>

        {/* Per-district matchups */}
        <ul className="space-y-3">
          {Array.from({ length: summary.totalDistricts }, (_, i) => {
            const r = summary.results[i];
            if (!r) {
              return (
                <li
                  key={i}
                  className="font-body text-xs italic text-ash/70"
                >
                  District {i + 1} — not resolved (game ended)
                </li>
              );
            }
            const hunterWon = r.winner === "hunter";
            return (
              <li
                key={i}
                className="flex items-center justify-center gap-3"
              >
                <span className="w-16 text-right font-display text-[0.55rem] uppercase tracking-[0.15em] text-ash">
                  District {i + 1}
                </span>
                <div className={hunterWon ? "" : "opacity-45"}>
                  <PlayingCard
                    value={r.hunter.value}
                    color={r.hunter.color}
                    isTrump={r.hunter.color === summary.trump}
                  />
                </div>
                <span className="font-display text-[0.6rem] uppercase text-ash">
                  vs
                </span>
                <div className={hunterWon ? "opacity-45" : ""}>
                  <PlayingCard
                    value={r.beast.value}
                    color={r.beast.color}
                    isTrump={r.beast.color === summary.trump}
                  />
                </div>
                <span
                  className={`w-24 text-left font-display text-[0.55rem] uppercase tracking-[0.1em] ${
                    hunterWon ? "text-gold-light" : "text-blood-bright"
                  }`}
                >
                  {hunterWon ? "Hunter → −1 HP" : "Beast → +1 curse"}
                </span>
              </li>
            );
          })}
        </ul>

        {/* HP delta */}
        <p className="mt-6 font-display text-xs uppercase tracking-[0.2em]">
          <span className="text-ash">Beast HP </span>
          <span className="text-parchment">{summary.hpBefore}</span>
          <span className="text-ash"> → </span>
          <span className="text-blood-bright">{summary.hpAfter}</span>
          {hpLost > 0 && <span className="text-ash"> (−{hpLost})</span>}
        </p>

        {summary.finalWinner && (
          <p
            className="mt-4 font-display text-lg uppercase tracking-[0.25em] text-parchment"
            style={{ animation: "nf-ember 5s ease-in-out infinite" }}
          >
            {ROLE_LABEL[summary.finalWinner]} wins the game!
          </p>
        )}

        <button
          type="button"
          onClick={onContinue}
          className="nf-btn nf-btn-primary mt-6 px-8! py-2.5!"
        >
          {summary.finalWinner ? "See Result" : "Continue"}
        </button>
      </div>
    </div>
  );
}
