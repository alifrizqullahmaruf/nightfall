"use client";

import { useEffect, useState } from "react";

const EFFECTS: [number, string][] = [
  [1, "Reveal one of your own cards (to the opponent)."],
  [2, "Reveal the top deck card."],
  [3, "Reveal one of the opponent's cards."],
  [4, "Swap the positions of two of your own cards."],
  [5, "Take another turn."],
  [6, "Swap one of your cards with the opponent's at the same district."],
  [7, "Swap the Trump color token with another color."],
  [8, "End the round (needs ≥ 6 in discard); the opponent gets no turn."],
];

export default function HowToPlay({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`font-display text-[0.65rem] uppercase tracking-[0.3em] text-ash transition-colors hover:text-gold-light ${className}`}
      >
        How to Play
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="How to play Nightfall"
          className="fixed inset-0 z-50 grid place-items-center p-4"
          onClick={() => setOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

          {/* Panel */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="nf-reveal relative max-h-[85vh] w-full max-w-lg overflow-y-auto border border-[color-mix(in_srgb,var(--color-gold)_30%,transparent)] bg-crypt px-7 py-8 shadow-[0_0_60px_-10px_var(--color-blood)]"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-4 top-3 font-display text-lg text-ash transition-colors hover:text-blood-bright"
            >
              ✕
            </button>

            <h2 className="font-display text-2xl uppercase tracking-[0.2em] text-parchment">
              How to Play
            </h2>
            <div className="nf-rule mt-4 mb-6 text-gold">
              <span className="rotate-45 text-xs text-gold">◆</span>
            </div>

            <div className="space-y-5 font-body text-sm leading-relaxed text-parchment/90">
              <section>
                <h3 className="font-display text-xs uppercase tracking-[0.25em] text-gold-light">
                  Goal
                </h3>
                <p className="mt-1.5">
                  <b className="text-parchment">The Hunter</b> wins by draining
                  the Beast&apos;s 12 HP.{" "}
                  <b className="text-parchment">The Beast</b> wins by cursing 4
                  residents in a single district, or by surviving until the end
                  of round 5.
                </p>
              </section>

              <section>
                <h3 className="font-display text-xs uppercase tracking-[0.25em] text-gold-light">
                  Turn
                </h3>
                <p className="mt-1.5">
                  Draw 1 card, then <b>discard</b> it (trigger its effect) or{" "}
                  <b>swap</b> it into your rack (discard the old card, trigger
                  the discarded card&apos;s effect). The Beast always goes first.
                </p>
              </section>

              <section>
                <h3 className="font-display text-xs uppercase tracking-[0.25em] text-gold-light">
                  Trump &amp; Resolution
                </h3>
                <p className="mt-1.5">
                  The top color on the Ranking Board is <b>Trump</b> — a Trump
                  card wins whatever its value. At the end of each round, the
                  Hunter&apos;s and Beast&apos;s cards are compared per district
                  (left→right): the only Trump wins; otherwise the higher value;
                  ties are broken by the higher color.
                </p>
              </section>

              <section>
                <h3 className="font-display text-xs uppercase tracking-[0.25em] text-gold-light">
                  Card Effects
                </h3>
                <ul className="mt-2 space-y-1">
                  {EFFECTS.map(([n, text]) => (
                    <li key={n} className="flex gap-3">
                      <span className="font-display font-bold text-gold-light">
                        {n}
                      </span>
                      <span className="text-ash">{text}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
