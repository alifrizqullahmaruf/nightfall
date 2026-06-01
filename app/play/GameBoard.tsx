"use client";

import { useState } from "react";
import { createInitialGameState } from "@/lib/game/setup";
import type { GameState } from "@/lib/game/types";
import PlayingCard from "../_components/PlayingCard";
import RankingBoard from "../_components/RankingBoard";

const ROLE_LABEL = { beast: "Sang Pemangsa", hunter: "Pemburu" } as const;

function Residents({ humans, vampires }: { humans: number; vampires: number }) {
  const total = humans + vampires;
  return (
    <div className="flex items-center justify-center gap-1">
      {Array.from({ length: total }, (_, i) => {
        const cursed = i < vampires;
        return (
          <span
            key={i}
            title={cursed ? "Terkutuk" : "Manusia"}
            className="h-3 w-3 rounded-full border"
            style={{
              background: cursed
                ? "var(--color-blood)"
                : "color-mix(in srgb, var(--color-parchment) 55%, transparent)",
              borderColor: cursed
                ? "var(--color-blood-bright)"
                : "color-mix(in srgb, var(--color-gold) 30%, transparent)",
              boxShadow: cursed ? "0 0 8px -2px var(--color-blood)" : undefined,
            }}
          />
        );
      })}
    </div>
  );
}

export default function GameBoard() {
  // Lazy init (sekali). Komponen ini dimuat via dynamic({ ssr: false }) sehingga
  // Math.random hanya jalan di klien → tak ada hydration mismatch.
  const [state, setState] = useState<GameState>(() =>
    createInitialGameState(Math.random),
  );

  const trump = state.colorRanking[0];

  return (
    <div className="flex w-full max-w-5xl flex-col items-center gap-8">
      {/* HUD */}
      <div className="flex w-full flex-wrap items-center justify-between gap-4 border-y border-[color-mix(in_srgb,var(--color-gold)_18%,transparent)] py-3">
        <div className="flex items-center gap-2">
          <span className="font-display text-[0.6rem] uppercase tracking-[0.3em] text-ash">
            Ronde
          </span>
          {Array.from({ length: 5 }, (_, i) => (
            <span
              key={i}
              className="h-2 w-2 rounded-full"
              style={{
                background:
                  i + 1 === state.round
                    ? "var(--color-gold-light)"
                    : "color-mix(in srgb, var(--color-gold) 22%, transparent)",
                boxShadow:
                  i + 1 === state.round
                    ? "0 0 10px -1px var(--color-gold)"
                    : undefined,
              }}
            />
          ))}
        </div>

        <p className="font-display text-xs uppercase tracking-[0.3em] text-gold-light">
          Giliran: {ROLE_LABEL[state.currentTurn]}
        </p>

        <p className="font-display text-xs uppercase tracking-[0.25em] text-parchment">
          <span className="text-ash">Nyawa Beast</span>{" "}
          <span className="text-blood-bright">♥ {state.beastHp}</span>
          <span className="text-ash">/12</span>
        </p>
      </div>

      <div className="flex w-full flex-col items-center gap-6 sm:flex-row sm:items-stretch sm:justify-center sm:gap-10">
        <RankingBoard ranking={state.colorRanking} />

        {/* Papan kota: 5 distrik */}
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {/* Rak Beast (menghadap tiap distrik) */}
          {state.hands.beast.map((card, i) => (
            <div key={`b${i}`} className="flex justify-center">
              <PlayingCard
                value={card.value}
                color={card.color}
                revealed={card.revealed}
                isTrump={card.color === trump}
              />
            </div>
          ))}

          {/* Penduduk per distrik */}
          {state.districts.map((d, i) => (
            <div
              key={`d${i}`}
              className="flex flex-col items-center gap-1 py-2"
            >
              <Residents humans={d.humans} vampires={d.vampires} />
              <span className="font-display text-[0.55rem] uppercase tracking-[0.2em] text-ash">
                Distrik {i + 1}
              </span>
            </div>
          ))}

          {/* Rak Hunter */}
          {state.hands.hunter.map((card, i) => (
            <div key={`h${i}`} className="flex justify-center">
              <PlayingCard
                value={card.value}
                color={card.color}
                revealed={card.revealed}
                isTrump={card.color === trump}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Deck + aksi sandbox */}
      <div className="flex items-center gap-5">
        <p className="font-display text-[0.65rem] uppercase tracking-[0.3em] text-ash">
          Deck: {state.deck.length} · Buangan: {state.discard.length}
        </p>
        <button
          type="button"
          onClick={() => setState(createInitialGameState(Math.random))}
          className="nf-btn nf-btn-ghost !px-6 !py-2 !text-[0.65rem]"
        >
          Bagikan Ulang
        </button>
      </div>
    </div>
  );
}
