import type { Metadata } from "next";
import { Cinzel, EB_Garamond } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const garamond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Nightfall — Duel Kartu Taktis",
  description:
    "Duel kartu strategi 2 pemain — buru atau bertahan sebelum fajar tiba. Pemburu vs Sang Pemangsa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${cinzel.variable} ${garamond.variable} h-full antialiased`}
    >
      <body className="relative min-h-full">
        <div className="nf-atmosphere" aria-hidden />
        <div className="nf-grain" aria-hidden />
        {children}
      </body>
    </html>
  );
}
