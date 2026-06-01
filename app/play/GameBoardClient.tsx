"use client";

import dynamic from "next/dynamic";

// ssr: false → deal acak hanya terjadi di klien (tak ada hydration mismatch).
const GameBoard = dynamic(() => import("./GameBoard"), {
  ssr: false,
  loading: () => (
    <p className="font-display text-sm uppercase tracking-[0.4em] text-ash">
      Mengocok deck…
    </p>
  ),
});

export default function GameBoardClient() {
  return <GameBoard />;
}
