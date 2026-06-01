import Link from "next/link";
import HowToPlay from "./_components/HowToPlay";

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      {/* Gold hairline frame */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-4 border border-[color-mix(in_srgb,var(--color-gold)_14%,transparent)] sm:inset-6"
      />

      {/* Kicker */}
      <p
        className="nf-reveal font-display text-[0.7rem] font-medium uppercase tracking-[0.5em] text-ash"
        style={{ animationDelay: "120ms" }}
      >
        Tactical Card Duel · 2 Players
      </p>

      {/* Title */}
      <h1
        className="nf-reveal mt-7 font-display text-6xl font-black uppercase tracking-[0.16em] text-parchment sm:text-8xl"
        style={{ animationDelay: "240ms", animation: "nf-rise 0.9s cubic-bezier(0.2,0.7,0.2,1) 240ms forwards, nf-ember 6s ease-in-out 1.4s infinite" }}
      >
        Nightfall
      </h1>

      {/* Ornament + roles */}
      <div
        className="nf-reveal mt-8 flex flex-col items-center gap-4"
        style={{ animationDelay: "420ms" }}
      >
        <div className="nf-rule text-gold">
          <span className="rotate-45 text-xs text-gold">◆</span>
        </div>
        <p className="font-display text-sm uppercase tracking-[0.35em] text-gold-light">
          The Hunter <span className="text-blood-bright">vs</span> The Beast
        </p>
      </div>

      {/* Tagline */}
      <p
        className="nf-reveal mt-9 max-w-md text-balance font-body text-lg italic leading-relaxed text-ash"
        style={{ animationDelay: "560ms" }}
      >
        “Hunt the beast, or seize the city before dawn. Read your opponent,
        position your cards, and decide the city&apos;s fate across five rounds.”
      </p>

      {/* Actions (F1) */}
      <nav
        className="nf-reveal mt-12 flex flex-col items-center gap-4 sm:flex-row"
        style={{ animationDelay: "720ms" }}
      >
        <Link href="/create" className="nf-btn nf-btn-primary">
          Create Room
        </Link>
        <Link href="/join" className="nf-btn nf-btn-ghost">
          Join Room
        </Link>
      </nav>

      <div
        className="nf-reveal mt-6 flex items-center gap-5"
        style={{ animationDelay: "820ms" }}
      >
        <HowToPlay />
        <span className="text-ash/40">·</span>
        <Link
          href="/play"
          className="font-display text-[0.65rem] uppercase tracking-[0.3em] text-ash transition-colors hover:text-gold-light"
        >
          Try Local Sandbox
        </Link>
      </div>

      {/* Bottom meta */}
      <p
        className="nf-reveal absolute bottom-10 font-display text-[0.65rem] uppercase tracking-[0.4em] text-ash/70"
        style={{ animationDelay: "900ms" }}
      >
        5 Rounds · 12 Lives · Before Dawn
      </p>
    </main>
  );
}
