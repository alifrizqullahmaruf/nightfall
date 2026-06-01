import Link from "next/link";

/** Placeholder gotik untuk route yang belum dibangun (Fase 2). */
export default function ComingSoon({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-20 text-center">
      <p className="nf-reveal font-display text-[0.7rem] uppercase tracking-[0.5em] text-ash">
        {eyebrow}
      </p>
      <h1
        className="nf-reveal mt-6 font-display text-4xl font-bold uppercase tracking-[0.18em] text-parchment sm:text-5xl"
        style={{ animationDelay: "120ms" }}
      >
        {title}
      </h1>
      <div className="nf-rule mt-8 text-gold">
        <span className="rotate-45 text-xs text-gold">◆</span>
      </div>
      <p
        className="nf-reveal mt-8 max-w-sm font-body text-lg italic text-ash"
        style={{ animationDelay: "240ms" }}
      >
        Bagian ini sedang dibangun. Fajar belum tiba.
      </p>
      <Link
        href="/"
        className="nf-btn nf-btn-ghost nf-reveal mt-10"
        style={{ animationDelay: "360ms" }}
      >
        Kembali
      </Link>
    </main>
  );
}
