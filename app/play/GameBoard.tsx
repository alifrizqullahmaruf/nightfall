"use client";

import { useEffect, useRef, useState } from "react";
import { createInitialGameState } from "@/lib/game/setup";
import { playTurn, type EffectParams, type TurnAction } from "@/lib/game/playTurn";
import { playSound, setMuted, type SoundKind } from "@/lib/sound";
import type { Color, GameState, Role } from "@/lib/game/types";

const other = (p: Role): Role => (p === "hunter" ? "beast" : "hunter");

export type BotLevel = "easy" | "medium" | "hard";

// ── Bot helpers ───────────────────────────────────────────────────────────
const rand = (n: number) => Math.floor(Math.random() * n);

function randomParams(s: GameState, value: number): EffectParams {
  switch (value) {
    case 1: case 3: case 6: return { district: rand(5) };
    case 4: { const a = rand(5); let b = rand(5); if (b === a) b = (b + 1) % 5; return { districtA: a, districtB: b }; }
    case 7: { const nt = s.colorRanking.slice(1); return { targetColor: nt[rand(nt.length)] }; }
    default: return {};
  }
}

/** Score a single district for the bot's role (positive = bot winning). */
function districtScore(s: GameState, me: Role, i: number): number {
  const trump = s.colorRanking[0];
  const myCard = s.hands[me][i];
  const oppCard = s.hands[other(me)][i];
  const myTrump = myCard.color === trump;
  const oppTrump = oppCard.color === trump;
  if (myTrump !== oppTrump) return myTrump ? 2 : -2;
  if (myCard.value !== oppCard.value) return myCard.value > oppCard.value ? 1 : -1;
  const myRank = s.colorRanking.indexOf(myCard.color);
  const oppRank = s.colorRanking.indexOf(oppCard.color);
  return myRank < oppRank ? 1 : -1;
}

/** Total board score for the bot. */
function boardScore(s: GameState, me: Role): number {
  return [0, 1, 2, 3, 4].reduce((sum, i) => sum + districtScore(s, me, i), 0);
}

/** Smart params — pick best target for each effect. */
function smartParams(s: GameState, me: Role, value: number): EffectParams {
  const opp = other(me);
  const trump = s.colorRanking[0];
  switch (value) {
    case 1: {
      // Reveal our weakest card (already known to us, so forced reveal — pick worst)
      const worst = [0,1,2,3,4].reduce((a, b) =>
        districtScore(s, me, a) <= districtScore(s, me, b) ? a : b);
      return { district: worst };
    }
    case 3: {
      // Reveal opponent's strongest-looking card
      const best = [0,1,2,3,4].reduce((a, b) => {
        const ca = s.hands[opp][a]; const cb = s.hands[opp][b];
        return (ca.color === trump ? 10 : ca.value) >= (cb.color === trump ? 10 : cb.value) ? a : b;
      });
      return { district: best };
    }
    case 4: {
      // Swap our worst district with our best — put strong cards where we're losing
      const scores = [0,1,2,3,4].map((i) => districtScore(s, me, i));
      const worst = scores.indexOf(Math.min(...scores));
      const best = scores.indexOf(Math.max(...scores));
      return worst !== best ? { districtA: worst, districtB: best } : { districtA: 0, districtB: 1 };
    }
    case 6: {
      // Swap at the district we're losing most
      const losing = [0,1,2,3,4].reduce((a, b) =>
        districtScore(s, me, a) <= districtScore(s, me, b) ? a : b);
      return { district: losing };
    }
    case 7: {
      // Switch Trump to our most-held color
      const colorCount = s.hands[me].reduce((acc, c) => {
        acc[c.color] = (acc[c.color] ?? 0) + 1; return acc;
      }, {} as Record<string, number>);
      const best = s.colorRanking.slice(1).reduce((a, b) =>
        (colorCount[a] ?? 0) >= (colorCount[b] ?? 0) ? a : b);
      return { targetColor: best };
    }
    default: return {};
  }
}

type BotResult = { action: TurnAction; discardedValue: number | null };

// ── EASY: fully random legal moves ───────────────────────────────────────
function easyBot(s: GameState): BotResult {
  const me = s.currentTurn;
  if (s.deck.length === 0) return { action: { type: "discardDrawn" }, discardedValue: null };
  const drawn = s.deck[0];
  const canDiscard = !(drawn.value === 8 && s.discard.length < 6);
  if (Math.random() < 0.4 || !canDiscard) {
    const legal = [0,1,2,3,4].filter((i) => !(s.hands[me][i].value === 8 && s.discard.length < 6));
    if (legal.length) {
      const slot = legal[rand(legal.length)];
      return { action: { type: "swap", slot, params: randomParams(s, s.hands[me][slot].value) }, discardedValue: s.hands[me][slot].value };
    }
  }
  return { action: { type: "discardDrawn", params: randomParams(s, drawn.value) }, discardedValue: drawn.value };
}

// ── MEDIUM: heuristic — keep Trumps, use effects wisely ──────────────────
function mediumBot(s: GameState): BotResult {
  const me = s.currentTurn;
  if (s.deck.length === 0) return { action: { type: "discardDrawn" }, discardedValue: null };
  const trump = s.colorRanking[0];
  const drawn = s.deck[0];
  const canDiscard8 = s.discard.length >= 6;

  // Call end if winning majority of districts
  if (s.discard.length >= 6 && boardScore(s, me) > 0) {
    return { action: { type: "callEnd" }, discardedValue: null };
  }

  // If drawn card is Trump → swap it into our weakest district
  if (drawn.color === trump) {
    const scores = [0,1,2,3,4].map((i) => districtScore(s, me, i));
    const worst = scores.indexOf(Math.min(...scores));
    return { action: { type: "swap", slot: worst, params: smartParams(s, me, s.hands[me][worst].value) }, discardedValue: s.hands[me][worst].value };
  }

  // Use useful effects (3,6,7) rather than discard randomly
  const usefulEffects = [3, 6, 7];
  if (usefulEffects.includes(drawn.value) && !(drawn.value === 8 && !canDiscard8)) {
    return { action: { type: "discardDrawn", params: smartParams(s, me, drawn.value) }, discardedValue: drawn.value };
  }

  // Swap drawn into rack if it improves our weakest district
  const scores = [0,1,2,3,4].map((i) => districtScore(s, me, i));
  const worst = scores.indexOf(Math.min(...scores));
  const worstCard = s.hands[me][worst];
  const drawnScore = (drawn.color === trump ? 10 : drawn.value);
  const worstScore = (worstCard.color === trump ? 10 : worstCard.value);
  if (drawnScore > worstScore && !(worstCard.value === 8 && !canDiscard8)) {
    return { action: { type: "swap", slot: worst, params: smartParams(s, me, worstCard.value) }, discardedValue: worstCard.value };
  }

  if (drawn.value === 8 && !canDiscard8) {
    // Can't discard 8 — swap into a bad slot instead
    const legal = [0,1,2,3,4].filter((i) => !(s.hands[me][i].value === 8 && !canDiscard8));
    if (legal.length) {
      const slot = legal[rand(legal.length)];
      return { action: { type: "swap", slot, params: smartParams(s, me, s.hands[me][slot].value) }, discardedValue: s.hands[me][slot].value };
    }
  }
  return { action: { type: "discardDrawn", params: smartParams(s, me, drawn.value) }, discardedValue: drawn.value };
}

// ── HARD: medium + evaluates ALL swap options, picks highest board score ──
function hardBot(s: GameState): BotResult {
  const me = s.currentTurn;
  if (s.deck.length === 0) return { action: { type: "discardDrawn" }, discardedValue: null };
  const canDiscard8 = s.discard.length >= 6;
  const drawn = s.deck[0];

  // Call end if clearly winning
  if (s.discard.length >= 6 && boardScore(s, me) >= 2) {
    return { action: { type: "callEnd" }, discardedValue: null };
  }

  let best: BotResult = { action: { type: "discardDrawn", params: smartParams(s, me, drawn.value) }, discardedValue: drawn.value };
  let bestScore = -Infinity;

  // Evaluate discard drawn
  if (!(drawn.value === 8 && !canDiscard8)) {
    const score = boardScore(s, me) + (drawn.value === 5 ? 0.5 : 0);
    if (score > bestScore) { bestScore = score; best = { action: { type: "discardDrawn", params: smartParams(s, me, drawn.value) }, discardedValue: drawn.value }; }
  }

  // Evaluate each swap slot
  for (let slot = 0; slot < 5; slot++) {
    const removed = s.hands[me][slot];
    if (removed.value === 8 && !canDiscard8) continue;
    // Simulate swap
    const newHand = [...s.hands[me]];
    newHand[slot] = { ...drawn, revealed: false };
    const simState: GameState = { ...s, hands: { ...s.hands, [me]: newHand } };
    const score = boardScore(simState, me);
    if (score > bestScore) {
      bestScore = score;
      best = { action: { type: "swap", slot, params: smartParams(s, me, removed.value) }, discardedValue: removed.value };
    }
  }
  return best;
}

function chooseBotAction(s: GameState, level: BotLevel): BotResult {
  if (level === "easy") return easyBot(s);
  if (level === "medium") return mediumBot(s);
  return hardBot(s);
}
import PlayingCard from "../_components/PlayingCard";
import RankingBoard from "../_components/RankingBoard";
import ResolutionModal from "./ResolutionModal";

const ROLE_LABEL: Record<Role, string> = {
  beast: "The Beast",
  hunter: "The Hunter",
};

const EFFECT_LABEL: Record<number, string> = {
  1: "reveal your card to the opponent",
  2: "reveal the top deck card",
  3: "reveal an opponent card",
  4: "swap two of your cards",
  5: "take another turn",
  6: "swap with the opponent",
  7: "swap the Trump token",
  8: "end the round",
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
  ownDistrict: "Pick your card to reveal to the opponent.",
  oppDistrict: "Pick the opponent's card to reveal.",
  twoOwn: "Pick your first card to swap positions.",
  district: "Pick a district to swap your card with the opponent's there.",
  color: "Pick a color to become the new Trump.",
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
  const [botLevel, setBotLevel] = useState<BotLevel>("easy");
  const logId = useRef(0);

  const current = state.currentTurn;
  // Card perspective: vs-bot → always the human's side; hot-seat → the player whose turn it is.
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
        pushLog(`${ROLE_LABEL[actor]}: called the end of the round.`);
        sound("play");
      } else if (discardedValue !== null) {
        pushLog(
          `${ROLE_LABEL[actor]}: discarded ${discardedValue} → ${EFFECT_LABEL[discardedValue]}.`,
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
        pushLog(`★ ${ROLE_LABEL[next.winner]} wins!`);
        sound("win");
      } else if (next.round !== state.round) {
        pushLog(`— Round ${next.round} begins —`);
        sound("round");
      }
      setState(next);
    } catch (e) {
      pushLog(`✖ ${(e as Error).message}`);
      sound("error");
    }
    setPending({ kind: "idle" });
  }

  // ── Main actions ──────────────────────────────────────────────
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

  // ── Clicking board elements while targeting ──────────────────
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

  // Dismiss the round-resolution screen and let play continue.
  function continueResolution() {
    setState((s) => ({ ...s, lastResolution: undefined }));
  }

  const dealKey = `${gameId}-${state.round}`;

  function setMode(useBot: boolean, level?: BotLevel) {
    if (level) setBotLevel(level);
    setBotRole(useBot ? other(humanRole) : null);
    newGame();
  }

  function chooseSide(role: Role) {
    setHumanRole(role);
    setBotRole((b) => (b ? other(role) : null));
    newGame();
  }

  // The bot moves automatically on its turn.
  useEffect(() => {
    if (botRole === null) return;
    if (state.phase !== "playing") return;
    if (state.lastResolution) return; // paused on the resolution screen
    if (state.currentTurn !== botRole) return;
    if (pending.kind !== "idle") return;
    const timer = setTimeout(() => {
      const { action, discardedValue } = chooseBotAction(state, botLevel);
      commit(action, discardedValue);
    }, 1100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, botRole, pending]);

  // ── Selection flags ──────────────────────────────────────────
  const selCurrentRack =
    pending.kind === "swapSlot" ||
    (pending.kind === "target" &&
      (pending.need === "ownDistrict" || pending.need === "twoOwn"));
  const selOppRack = pending.kind === "target" && pending.need === "oppDistrict";
  const selDistrict = pending.kind === "target" && pending.need === "district";
  const selColor = pending.kind === "target" && pending.need === "color";

  const hint =
    pending.kind === "swapSlot"
      ? "Pick a slot on your rack to swap with the drawn card."
      : pending.kind === "target"
        ? pending.need === "twoOwn" && pending.firstDistrict !== undefined
          ? "Pick your second card to swap positions."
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
      {/* Mode selector: "Play as X against Y" */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="font-display text-[0.6rem] uppercase tracking-[0.25em] text-ash">
          Play as
        </span>
        <button type="button" className={pill(humanRole === "beast")} onClick={() => chooseSide("beast")}>
          The Beast
        </button>
        <button type="button" className={pill(humanRole === "hunter")} onClick={() => chooseSide("hunter")}>
          The Hunter
        </button>
        <span className="ml-2 font-display text-[0.6rem] uppercase tracking-[0.25em] text-ash">
          against
        </span>
        <button type="button" className={pill(!botRole)} onClick={() => setMode(false)}>
          Human
        </button>
        <button type="button" className={pill(!!botRole && botLevel === "easy")} onClick={() => setMode(true, "easy")}>
          Bot: Easy
        </button>
        <button type="button" className={pill(!!botRole && botLevel === "medium")} onClick={() => setMode(true, "medium")}>
          Bot: Medium
        </button>
        <button type="button" className={pill(!!botRole && botLevel === "hard")} onClick={() => setMode(true, "hard")}>
          Bot: Hard
        </button>
      </div>

      {/* HUD */}
      <div className="flex w-full flex-wrap items-center justify-between gap-4 border-y border-[color-mix(in_srgb,var(--color-gold)_18%,transparent)] py-3">
        <div className="flex items-center gap-2">
          <span className="font-display text-[0.6rem] uppercase tracking-[0.3em] text-ash">
            Round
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
          Turn: {ROLE_LABEL[current]}
        </p>
        <div className="flex items-center gap-4">
          <p className="font-display text-xs uppercase tracking-[0.25em]">
            <span className="text-ash">Beast HP </span>
            <span key={state.beastHp} className="nf-hp-flash text-blood-bright">
              ♥ {state.beastHp}
            </span>
            <span className="text-ash">/12</span>
          </p>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
            title={muted ? "Unmute" : "Mute"}
            className="text-base text-ash transition-colors hover:text-gold-light"
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </div>
      </div>

      {/* Board — 4 rows like Uno: opponent | districts | center deck | your rack */}
      <div className="flex w-full flex-col items-center gap-5 sm:flex-row sm:items-stretch sm:justify-center sm:gap-8">
        <RankingBoard
          ranking={state.colorRanking}
          selectable={selColor}
          onPick={onColorPick}
        />

        <div className="flex flex-col gap-3">
          {/* Row 1 — Opponent rack (face-down) */}
          <div key={`opp-${dealKey}`} className="grid grid-cols-5 gap-2 sm:gap-3">
            {state.hands[other(viewer)].map((_, i) => (
              <div key={`t${i}`} className="nf-deal-card flex justify-center" style={{ animationDelay: `${i * 50}ms` }}>
                {renderCard(other(viewer), i)}
              </div>
            ))}
          </div>

          {/* Row 2 — Districts */}
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {state.districts.map((d, i) => {
              const tokens = (
                <div className="flex flex-col items-center gap-1 py-2">
                  <div className="flex items-center justify-center gap-1">
                    {Array.from({ length: d.humans + d.vampires }, (_, k) => {
                      const cursed = k < d.vampires;
                      return (
                        <span key={k} title={cursed ? "Cursed" : "Human"} className="h-3 w-3 rounded-full border"
                          style={{
                            background: cursed ? "var(--color-blood)" : "color-mix(in srgb, var(--color-parchment) 55%, transparent)",
                            borderColor: cursed ? "var(--color-blood-bright)" : "color-mix(in srgb, var(--color-gold) 30%, transparent)",
                            boxShadow: cursed ? "0 0 8px -2px var(--color-blood)" : undefined,
                          }}
                        />
                      );
                    })}
                  </div>
                  <span className="font-display text-[0.55rem] uppercase tracking-[0.2em] text-ash">
                    District {i + 1}
                  </span>
                </div>
              );
              return selDistrict ? (
                <button key={`d${i}`} type="button" onClick={() => onDistrictClick(i)}
                  className="nf-deal-card rounded-md ring-2 ring-gold-light ring-offset-2 ring-offset-transparent transition-transform hover:scale-105"
                  style={{ animationDelay: `${i * 50}ms` }}>
                  {tokens}
                </button>
              ) : (
                <div key={`d${i}`} className="nf-deal-card" style={{ animationDelay: `${i * 50}ms` }}>
                  {tokens}
                </div>
              );
            })}
          </div>

          {/* Row 3 — Center: deck pile | drawn card | action buttons */}
          {finished ? (
            <div className="flex items-center justify-center gap-4 border border-[color-mix(in_srgb,var(--color-blood)_50%,transparent)] bg-[color-mix(in_srgb,var(--color-blood)_10%,transparent)] px-8 py-4 text-center">
              <p className="font-display text-lg uppercase tracking-[0.3em] text-parchment">
                {state.winner ? `${ROLE_LABEL[state.winner]} Wins` : "Finished"}
              </p>
              <button type="button" onClick={newGame} className="nf-btn nf-btn-primary px-6! py-2!">
                Play Again
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-4">
              {/* Deck pile visual — top card flips face-up when effect 2 is active */}
              <div className="relative flex flex-col items-center gap-1.5">
                <div className="relative w-14 sm:w-16">
                  {/* Shadow cards beneath the top */}
                  {state.deck.length > 2 && (
                    <div className="absolute left-1 top-1 aspect-5/7 w-full rounded-md border bg-crypt opacity-40"
                      style={{ borderColor: "color-mix(in srgb, var(--color-gold) 16%, transparent)" }} />
                  )}
                  {state.deck.length > 1 && (
                    <div className="absolute left-0.5 top-0.5 aspect-5/7 w-full rounded-md border bg-crypt opacity-60"
                      style={{ borderColor: "color-mix(in srgb, var(--color-gold) 16%, transparent)" }} />
                  )}

                  {/* Top card: face-up when revealed, face-down otherwise */}
                  {state.deck.length > 0 ? (
                    state.deckTopRevealed ? (
                      // Efek 2 aktif → tampilkan kartu face-up di atas pile
                      <div
                        className="nf-deal-card relative"
                        style={{ boxShadow: "0 0 20px -4px var(--color-gold)" }}
                      >
                        <PlayingCard
                          value={state.deck[0].value}
                          color={state.deck[0].color}
                          isTrump={state.deck[0].color === trump}
                        />
                      </div>
                    ) : (
                      // Normal → face-down
                      <div className="aspect-5/7 w-full rounded-md border bg-crypt"
                        style={{ borderColor: "color-mix(in srgb, var(--color-gold) 22%, transparent)" }}>
                        <div className="absolute inset-1.5 rounded-sm border"
                          style={{ borderColor: "color-mix(in srgb, var(--color-gold) 14%, transparent)" }} />
                        <div className="absolute inset-0 grid place-items-center font-display text-xl text-[color-mix(in_srgb,var(--color-gold)_40%,transparent)]">
                          ☩
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="aspect-5/7 w-full rounded-md border border-dashed opacity-30"
                      style={{ borderColor: "color-mix(in srgb, var(--color-gold) 30%, transparent)" }} />
                  )}
                </div>

                <span className={`font-display text-[0.6rem] uppercase tracking-[0.25em] ${state.deckTopRevealed ? "text-gold-light" : "text-ash"}`}>
                  {state.deckTopRevealed ? "revealed!" : `${state.deck.length} left`}
                </span>
              </div>

              {/* Drawn card or hint */}
              <div className="flex flex-col items-center gap-1.5">
                {botThinking ? (
                  <div className="flex aspect-5/7 w-14 items-center justify-center sm:w-16">
                    <p className="font-body text-xs italic text-gold-light text-center">thinking… ({botLevel})</p>
                  </div>
                ) : drawn ? (
                  <PlayingCard value={drawn.value} color={drawn.color} isTrump={drawn.color === trump} />
                ) : (
                  <div className="flex aspect-5/7 w-14 items-center justify-center sm:w-16">
                    <p className="font-body text-xs italic text-ash text-center">empty</p>
                  </div>
                )}
                <span className="font-display text-[0.6rem] uppercase tracking-[0.25em] text-ash">
                  {botThinking ? ROLE_LABEL[current] : "drawn"}
                </span>
              </div>

              {/* Action buttons or hint */}
              <div className="flex flex-col gap-2">
                {hint ? (
                  <div className="flex flex-col items-start gap-2 max-w-40">
                    <p className="font-body text-xs italic text-gold-light leading-snug">{hint}</p>
                    <button type="button" onClick={() => setPending({ kind: "idle" })}
                      className="font-display text-[0.6rem] uppercase tracking-[0.2em] text-ash hover:text-parchment">
                      ← Cancel
                    </button>
                  </div>
                ) : botThinking ? (
                  <p className="font-display text-[0.6rem] uppercase tracking-[0.3em] text-ash">
                    Discard: {state.discard.length}
                  </p>
                ) : state.deck.length === 0 ? (
                  <button type="button" onClick={onBuang} className="nf-btn nf-btn-primary px-5! py-2! text-[0.65rem]!">
                    Resolve Round
                  </button>
                ) : (
                  <>
                    <button type="button" onClick={onBuang}
                      disabled={drawn?.value === 8 && state.discard.length < 6}
                      className="nf-btn nf-btn-primary px-5! py-2! text-[0.65rem]! disabled:cursor-not-allowed disabled:opacity-40">
                      Discard &amp; Trigger
                    </button>
                    <button type="button" onClick={onTukar}
                      className="nf-btn nf-btn-ghost px-5! py-2! text-[0.65rem]!">
                      Swap into Slot
                    </button>
                    <button type="button" onClick={() => commit({ type: "callEnd" }, null)}
                      disabled={!canCallEnd}
                      className="nf-btn nf-btn-ghost px-5! py-2! text-[0.65rem]! disabled:cursor-not-allowed disabled:opacity-40">
                      Call End
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Row 4 — Your rack (face-up) */}
          <div key={`you-${dealKey}`} className="grid grid-cols-5 gap-2 sm:gap-3">
            {state.hands[viewer].map((_, i) => (
              <div key={`b${i}`} className="nf-deal-card flex justify-center" style={{ animationDelay: `${i * 50}ms` }}>
                {renderCard(viewer, i)}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action log */}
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

      {/* Round resolution screen (pauses the game until dismissed) */}
      {state.lastResolution && (
        <ResolutionModal
          summary={state.lastResolution}
          onContinue={continueResolution}
        />
      )}
    </div>
  );
}
