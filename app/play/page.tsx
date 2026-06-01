import Link from "next/link";
import GameBoardClient from "./GameBoardClient";
import HowToPlay from "../_components/HowToPlay";
import EffectsLegend from "../_components/EffectsLegend";

export default function PlayPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 px-5 py-16">
      <header className="text-center">
        <p className="font-display text-[0.65rem] uppercase tracking-[0.45em] text-ash">
          Local Sandbox · Hot-seat
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold uppercase tracking-[0.18em] text-parchment sm:text-4xl">
          The City Board
        </h1>
      </header>

      <GameBoardClient />

      <EffectsLegend />

      <div className="flex items-center gap-5">
        <Link
          href="/"
          className="font-display text-[0.65rem] uppercase tracking-[0.3em] text-ash transition-colors hover:text-gold-light"
        >
          ← Back
        </Link>
        <span className="text-ash/40">·</span>
        <HowToPlay />
      </div>
    </main>
  );
}
