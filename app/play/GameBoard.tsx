"use client";

import { useEffect, useRef, useState } from "react";
import { createInitialGameState } from "@/lib/game/setup";
import { playTurn, type EffectParams, type TurnAction } from "@/lib/game/playTurn";
import { playSound, setMuted, type SoundKind } from "@/lib/sound";
import type { Card, Color, GameState, Role } from "@/lib/game/types";

const other = (p: Role): Role => (p === "hunter" ? "beast" : "hunter");

// ── Bot sederhana: pilih aksi legal (acak, cukup untuk preview) ──────────
function botParamsFor(s: GameState, value: number): EffectParams {
  const rand = (n: number) => Math.floor(Math.random() * n);
  switch (value) {
    case 1:
    case 3:
    case 6:
      return { district: rand(5) };
    case 4: {
      const a = rand(5);
      let b = rand(5);
      if (b === a) b = (b + 1) % 5;
      return { districtA: a, districtB: b };
    }
    case 7: {
      const nonTrump = s.colorRanking.slice(1);
      return { targetColor: nonTrump[rand(nonTrump.length)] };
    }
    default:
      return {};
  }
}

function botDiscardDrawn(s: GameState, drawn: Card) {
  return {
    action: {
      type: "discardDrawn",
      params: botParamsFor(s, drawn.value),
    } as TurnAction,
    discardedValue: drawn.value as number | null,
  };
}

function chooseBotAction(s: GameState): {
  action: TurnAction;
  discardedValue: number | null;
} {
  const me = s.currentTurn;
  if (s.deck.length === 0) {
    return { action: { type: "discardDrawn" }, discardedValue: null };
  }
  const drawn = s.deck[0];
  const canDiscardDrawn = !(drawn.value === 8 && s.discard.length < 6);
  const wantSwap = Math.random() < 0.4 || !canDiscardDrawn;

  if (wantSwap) {
    const legalSlots = [0, 1, 2, 3, 4].filter(
      (i) => !(s.hands[me][i].value === 8 && s.discard.length < 6),
    );
    if (legalSlots.length > 0) {
      const slot = legalSlots[Math.floor(Math.random() * legalSlots.length)];
      const removed = s.hands[me][slot];
      return {
        action: { type: "swap", slot, params: botParamsFor(s, removed.value) },
        discardedValue: removed.value,
      };
    }
  }
  return botDiscardDrawn(s, drawn);
}
import PlayingCard from "../_components/PlayingCard";
import RankingBoard from "../_components/RankingBoard";

const ROLE_LABEL: Record<Role, string> = {
  beast: "Sang Pemangsa",
  hunter: "Pemburu",
};

const EFFECT_LABEL: Record<number, string> = {
  1: "buka kartumu ke lawan",
  2: "buka kartu teratas deck",
  3: "buka kartu lawan",
  4: "tukar 2 kartumu",
  5: "main 1 giliran lagi",
  6: "tukar dengan lawan",
  7: "tukar token Trump",
  8: "akhiri ronde",
};

type Need =
  | "none"
  | "ownDistrict"
  | "oppDistrict"
  | "twoOwn"
  | "district"
  | "color";

function effectNeed(value: number): Need {
  switch (value) {
    case 1:
      return "ownDistrict";
    case 3:
      return "oppDistrict";
    case 4:
      return "twoOwn";
    case 6:
      return "district";
    case 7:
      return "color";
    default:
      return "none";
  }
}

type Pending =
  | { kind: "idle" }
  | { kind: "swapSlot" }
  | {
      kind: "target";
      base: TurnAction;
      need: Need;
      value: number;
      firstDistrict?: number;
    };

const HINTS: Record<Exclude<Need, "none">, string> = {
  ownDistrict: "Pilih kartumu yang akan dibuka ke lawan.",
  oppDistrict: "Pilih kartu lawan yang akan dibuka.",
  twoOwn: "Pilih kartu pertamamu untuk ditukar posisinya.",
  district: "Pilih distrik untuk menukar kartumu dengan kartu lawan di sana.",
  color: "Pilih warna untuk dijadikan Trump baru.",
};

export default function GameBoard() {
  const [state, setState] = useState<GameState>(() =>
    createInitialGameState(Math.random),
  );
  const [pending, setPending] = useState<Pending>({ kind: "idle" });
  const [log, setLog] = useState<{ id: number; text: string }[]>([]);
  const [muted, setMutedState] = useState(false);
  const [gameId, setGameId] = useState(0);
  const [botRole, setBotRole] = useState<Role | null>(null);
  const [humanRole, setHumanRole] = useState<Role>("beast");
  const logId = useRef(0);

  const current = state.currentTurn;
  // Perspektif kartu: lawan-bot → selalu sisi manusia; hot-seat → pemain giliran.
  const viewer = botRole ? humanRole : current;
  const botThinking = botRole !== null && current === botRole;
  const trump = state.colorRanking[0];
  const finished = state.phase === "finished";
  const canCallEnd = !finished && state.discard.length >= 6;
  const drawn = state.deck[0];

  function pushLog(text: string) {
    setLog((l) => [{ id: logId.current++, text }, ...l].slice(0, 8));
  }

  function sound(kind: SoundKind) {
    playSound(kind);
  }

  function commit(action: TurnAction, discardedValue: number | null) {
    const actor = state.currentTurn;
    try {
      const next = playTurn(state, actor, action, Math.random);
      if (action.type === "callEnd") {
        pushLog(`${ROLE_LABEL[actor]}: memanggil akhir ronde.`);
        sound("play");
      } else if (discardedValue !== null) {
        pushLog(
          `${ROLE_LABEL[actor]}: buang ${discardedValue} → ${EFFECT_LABEL[discardedValue]}.`,
        );
        sound(
          [1, 2, 3].includes(discardedValue)
            ? "reveal"
            : action.type === "swap"
              ? "swap"
              : "play",
        );
      }
      if (next.winner && next.phase === "finished") {
        pushLog(`★ ${ROLE_LABEL[next.winner]} menang!`);
        sound("win");
      } else if (next.round !== state.round) {
        pushLog(`— Ronde ${next.round} dimulai —`);
        sound("round");
      }
      setState(next);
    } catch (e) {
      pushLog(`✖ ${(e as Error).message}`);
      sound("error");
    }
    setPending({ kind: "idle" });
  }

  // ── Aksi utama ───────────────────────────────────────────────
  function onBuang() {
    if (state.deck.length === 0) {
      commit({ type: "discardDrawn" }, null);
      return;
    }
    const value = drawn.value;
    const need = effectNeed(value);
    if (need === "none") commit({ type: "discardDrawn" }, value);
    else setPending({ kind: "target", base: { type: "discardDrawn" }, need, value });
  }

  function onTukar() {
    setPending({ kind: "swapSlot" });
  }

  function onPickSlot(slot: number) {
    const removed = state.hands[current][slot];
    const need = effectNeed(removed.value);
    const base: TurnAction = { type: "swap", slot };
    if (need === "none") commit(base, removed.value);
    else setPending({ kind: "target", base, need, value: removed.value });
  }

  function finalize(params: EffectParams) {
    if (pending.kind !== "target") return;
    const base = pending.base;
    if (base.type === "callEnd") return;
    commit({ ...base, params } as TurnAction, pending.value);
  }

  // ── Klik elemen papan saat menyasar target ───────────────────
  function onRackClick(role: Role, i: number) {
    if (pending.kind === "swapSlot") {
      if (role === current) onPickSlot(i);
      return;
    }
    if (pending.kind !== "target") return;
    const { need } = pending;
    if (need === "ownDistrict" && role === current) finalize({ district: i });
    else if (need === "oppDistrict" && role !== current) finalize({ district: i });
    else if (need === "twoOwn" && role === current) {
      if (pending.firstDistrict === undefined) {
        setPending({ ...pending, firstDistrict: i });
      } else if (pending.firstDistrict !== i) {
        finalize({ districtA: pending.firstDistrict, districtB: i });
      }
    }
  }

  function onDistrictClick(i: number) {
    if (pending.kind === "target" && pending.need === "district")
      finalize({ district: i });
  }

  function onColorPick(color: Color) {
    if (pending.kind === "target" && pending.need === "color")
      finalize({ targetColor: color });
  }

  function newGame() {
    setState(createInitialGameState(Math.random));
    setPending({ kind: "idle" });
    setLog([]);
    setGameId((g) => g + 1);
  }

  function toggleMute() {
    setMutedState((m) => {
      setMuted(!m);
      return !m;
    });
  }

  const dealKey = `${gameId}-${state.round}`;

  function setMode(useBot: boolean) {
    setBotRole(useBot ? other(humanRole) : null);
    newGame();
  }

  function chooseSide(role: Role) {
    setHumanRole(role);
    setBotRole((b) => (b ? other(role) : null));
    newGame();
  }

  // Bot otomatis bergerak saat gilirannya.
  useEffect(() => {
    if (botRole === null) return;
    if (state.phase !== "playing") return;
    if (state.currentTurn !== botRole) return;
    if (pending.kind !== "idle") return;
    const timer = setTimeout(() => {
      const { action, discardedValue } = chooseBotAction(state);
      commit(action, discardedValue);
    }, 750);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, botRole, pending]);

  // ── Flag seleksi ─────────────────────────────────────────────
  const selCurrentRack =
    pending.kind === "swapSlot" ||
    (pending.kind === "target" &&
      (pending.need === "ownDistrict" || pending.need === "twoOwn"));
  const selOppRack = pending.kind === "target" && pending.need === "oppDistrict";
  const selDistrict = pending.kind === "target" && pending.need === "district";
  const selColor = pending.kind === "target" && pending.need === "color";

  const hint =
    pending.kind === "swapSlot"
      ? "Pilih slot rak-mu untuk ditukar dengan kartu yang ditarik."
      : pending.kind === "target"
        ? pending.need === "twoOwn" && pending.firstDistrict !== undefined
          ? "Pilih kartu kedua untuk ditukar posisinya."
          : HINTS[pending.need as Exclude<Need, "none">]
        : null;

  function renderCard(role: Role, i: number) {
    const card = state.hands[role][i];
    const faceDown = !finished && role !== viewer && !card.revealed;
    const selectable =
      (selCurrentRack && role === current) || (selOppRack && role !== current);
    const inner = (
      <PlayingCard
        value={card.value}
        color={card.color}
        revealed={card.revealed}
        faceDown={faceDown}
        isTrump={card.color === trump}
      />
    );
    if (!selectable) return inner;
    return (
      <button
        type="button"
        onClick={() => onRackClick(role, i)}
        className="rounded-md ring-2 ring-gold-light ring-offset-2 ring-offset-transparent transition-transform hover:scale-105"
      >
        {inner}
      </button>
    );
  }

  const pill = (active: boolean) =>
    `border px-3 py-1 font-display text-[0.6rem] uppercase tracking-[0.2em] transition-colors ${
      active
        ? "border-gold-light text-gold-light"
        : "border-[color-mix(in_srgb,var(--color-gold)_22%,transparent)] text-ash hover:text-parchment"
    }`;

  return (
    <div className="relative flex w-full max-w-5xl flex-col items-center gap-6">
      {/* Mode lawan */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="font-display text-[0.6rem] uppercase tracking-[0.25em] text-ash">
          Lawan
        </span>
        <button type="button" className={pill(!botRole)} onClick={() => setMode(false)}>
          Manusia
        </button>
        <button type="button" className={pill(!!botRole)} onClick={() => setMode(true)}>
          Bot
        </button>
        {botRole && (
          <>
            <span className="ml-3 font-display text-[0.6rem] uppercase tracking-[0.25em] text-ash">
              Main sebagai
            </span>
            <button
              type="button"
              className={pill(humanRole === "beast")}
              onClick={() => chooseSide("beast")}
            >
              Sang Pemangsa
            </button>
            <button
              type="button"
              className={pill(humanRole === "hunter")}
              onClick={() => chooseSide("hunter")}
            >
              Pemburu
            </button>
          </>
        )}
      </div>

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
                  i + 1 === state.round ? "0 0 10px -1px var(--color-gold)" : undefined,
              }}
            />
          ))}
        </div>
        <p className="font-display text-xs uppercase tracking-[0.3em] text-gold-light">
          Giliran: {ROLE_LABEL[current]}
        </p>
        <div className="flex items-center gap-4">
          <p className="font-display text-xs uppercase tracking-[0.25em]">
            <span className="text-ash">Nyawa Beast </span>
            <span key={state.beastHp} className="nf-hp-flash text-blood-bright">
              ♥ {state.beastHp}
            </span>
            <span className="text-ash">/12</span>
          </p>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Bunyikan suara" : "Bisukan suara"}
            title={muted ? "Bunyikan" : "Bisukan"}
            className="text-base text-ash transition-colors hover:text-gold-light"
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </div>
      </div>

      <div className="flex w-full flex-col items-center gap-5 sm:flex-row sm:items-stretch sm:justify-center sm:gap-10">
        <RankingBoard
          ranking={state.colorRanking}
          selectable={selColor}
          onPick={onColorPick}
        />

        <div key={dealKey} className="grid grid-cols-5 gap-2 sm:gap-3">
          {/* Rak Beast */}
          {state.hands.beast.map((_, i) => (
            <div
              key={`b${i}`}
              className="nf-deal-card flex justify-center"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {renderCard("beast", i)}
            </div>
          ))}

          {/* Penduduk per distrik */}
          {state.districts.map((d, i) => {
            const tokens = (
              <div className="flex flex-col items-center gap-1 py-2">
                <div className="flex items-center justify-center gap-1">
                  {Array.from({ length: d.humans + d.vampires }, (_, k) => {
                    const cursed = k < d.vampires;
                    return (
                      <span
                        key={k}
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
                <span className="font-display text-[0.55rem] uppercase tracking-[0.2em] text-ash">
                  Distrik {i + 1}
                </span>
              </div>
            );
            return selDistrict ? (
              <button
                key={`d${i}`}
                type="button"
                onClick={() => onDistrictClick(i)}
                style={{ animationDelay: `${i * 50}ms` }}
                className="nf-deal-card rounded-md ring-2 ring-gold-light ring-offset-2 ring-offset-transparent transition-transform hover:scale-105"
              >
                {tokens}
              </button>
            ) : (
              <div
                key={`d${i}`}
                className="nf-deal-card"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                {tokens}
              </div>
            );
          })}

          {/* Rak Hunter */}
          {state.hands.hunter.map((_, i) => (
            <div key={`h${i}`} className="flex justify-center">
              {renderCard("hunter", i)}
            </div>
          ))}
        </div>
      </div>

      {/* Panel aksi */}
      {finished ? (
        <div className="flex flex-col items-center gap-4 border border-[color-mix(in_srgb,var(--color-blood)_50%,transparent)] bg-[color-mix(in_srgb,var(--color-blood)_10%,transparent)] px-10 py-6 text-center">
          <p className="font-display text-lg uppercase tracking-[0.3em] text-parchment">
            {state.winner ? `${ROLE_LABEL[state.winner]} Menang` : "Selesai"}
          </p>
          <button type="button" onClick={newGame} className="nf-btn nf-btn-primary px-7! py-2.5!">
            Main Lagi
          </button>
        </div>
      ) : botThinking ? (
        <div className="flex flex-col items-center gap-3 py-4">
          <p className="nf-log-in font-body text-sm italic text-gold-light">
            {ROLE_LABEL[current]} (bot) sedang berpikir…
          </p>
          <p className="font-display text-[0.6rem] uppercase tracking-[0.3em] text-ash">
            Deck: {state.deck.length} · Buangan: {state.discard.length}
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          {hint ? (
            <div className="flex items-center gap-4">
              <p className="font-body text-sm italic text-gold-light">{hint}</p>
              <button
                type="button"
                onClick={() => setPending({ kind: "idle" })}
                className="font-display text-[0.6rem] uppercase tracking-[0.25em] text-ash hover:text-parchment"
              >
                Batal
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-4">
              <span className="font-display text-[0.6rem] uppercase tracking-[0.3em] text-ash">
                Ditarik
              </span>
              {drawn ? (
                <PlayingCard
                  value={drawn.value}
                  color={drawn.color}
                  isTrump={drawn.color === trump}
                />
              ) : (
                <span className="font-body text-sm italic text-ash">Deck habis</span>
              )}
              <div className="flex flex-col gap-2">
                {state.deck.length === 0 ? (
                  <button type="button" onClick={onBuang} className="nf-btn nf-btn-primary px-6! py-2! text-[0.65rem]!">
                    Selesaikan Ronde
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onBuang}
                      disabled={drawn.value === 8 && state.discard.length < 6}
                      className="nf-btn nf-btn-primary px-6! py-2! text-[0.65rem]! disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Buang &amp; Picu
                    </button>
                    <button type="button" onClick={onTukar} className="nf-btn nf-btn-ghost px-6! py-2! text-[0.65rem]!">
                      Tukar ke Slot
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => commit({ type: "callEnd" }, null)}
                  disabled={!canCallEnd}
                  className="nf-btn nf-btn-ghost px-6! py-2! text-[0.65rem]! disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Akhiri Ronde
                </button>
              </div>
            </div>
          )}
          <p className="font-display text-[0.6rem] uppercase tracking-[0.3em] text-ash">
            Deck: {state.deck.length} · Buangan: {state.discard.length}
          </p>
        </div>
      )}

      {/* Log aksi */}
      {log.length > 0 && (
        <ul className="w-full max-w-md space-y-1 border-t border-[color-mix(in_srgb,var(--color-gold)_14%,transparent)] pt-3 text-center">
          {log.map((entry, i) => (
            <li
              key={entry.id}
              className="nf-log-in font-body text-xs text-ash"
              style={{ opacity: 1 - i * 0.1 }}
            >
              {entry.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
