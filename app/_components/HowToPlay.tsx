"use client";

import { useEffect, useState } from "react";

const EFFECTS: [number, string][] = [
  [1, "Buka salah satu kartumu (ke lawan)."],
  [2, "Buka kartu teratas deck."],
  [3, "Buka salah satu kartu lawan."],
  [4, "Tukar posisi 2 kartumu sendiri."],
  [5, "Main 1 giliran lagi."],
  [6, "Tukar 1 kartumu dengan kartu lawan di distrik sama."],
  [7, "Tukar token Warna Trump dengan warna lain."],
  [8, "Akhiri ronde (butuh ≥ 6 buangan); lawan tak dapat giliran."],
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
        Cara Bermain
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cara bermain Nightfall"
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
              aria-label="Tutup"
              className="absolute right-4 top-3 font-display text-lg text-ash transition-colors hover:text-blood-bright"
            >
              ✕
            </button>

            <h2 className="font-display text-2xl uppercase tracking-[0.2em] text-parchment">
              Cara Bermain
            </h2>
            <div className="nf-rule mt-4 mb-6 text-gold">
              <span className="rotate-45 text-xs text-gold">◆</span>
            </div>

            <div className="space-y-5 font-body text-sm leading-relaxed text-parchment/90">
              <section>
                <h3 className="font-display text-xs uppercase tracking-[0.25em] text-gold-light">
                  Tujuan
                </h3>
                <p className="mt-1.5">
                  <b className="text-parchment">Pemburu</b> menang dengan
                  menghabiskan 12 Nyawa Beast.{" "}
                  <b className="text-parchment">Sang Pemangsa</b> menang dengan
                  mengutuk 4 penduduk di satu distrik, atau bertahan sampai akhir
                  ronde ke-5.
                </p>
              </section>

              <section>
                <h3 className="font-display text-xs uppercase tracking-[0.25em] text-gold-light">
                  Giliran
                </h3>
                <p className="mt-1.5">
                  Tarik 1 kartu, lalu <b>buang</b> (picu efeknya) atau{" "}
                  <b>tukar</b> ke rakmu (buang kartu lama, picu efek kartu yang
                  dibuang). Beast selalu jalan duluan.
                </p>
              </section>

              <section>
                <h3 className="font-display text-xs uppercase tracking-[0.25em] text-gold-light">
                  Trump &amp; Resolusi
                </h3>
                <p className="mt-1.5">
                  Warna teratas Ranking Board adalah <b>Trump</b> — kartu Trump
                  menang berapa pun nilainya. Tiap akhir ronde, kartu Pemburu vs
                  Beast diadu per distrik (kiri→kanan): hanya satu Trump → menang;
                  selain itu nilai tertinggi; seri dipecah warna lebih tinggi.
                </p>
              </section>

              <section>
                <h3 className="font-display text-xs uppercase tracking-[0.25em] text-gold-light">
                  Efek Kartu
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
