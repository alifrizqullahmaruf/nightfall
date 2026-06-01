"use client";

import dynamic from "next/dynamic";

// ssr: false → the random deal only happens on the client (no hydration mismatch).
const GameBoard = dynamic(() => import("./GameBoard"), {
  ssr: false,
  loading: () => (
    <p className="font-display text-sm uppercase tracking-[0.4em] text-ash">
      Shuffling the deck…
    </p>
  ),
});

export default function GameBoardClient() {
  return <GameBoard />;
}
