import type { Metadata, Viewport } from "next";
import "./globals.css";
<<<<<<< HEAD
import "./legacy.css";

export const metadata: Metadata = {
  title: "KatoKito — Asisten Etika Tutur Minangkabau",
  description:
    "Kawan baraja untuk meracik ucapan sopan, membedah pituah, dan melatih Kato Nan Ampek.",
  keywords: ["Minangkabau", "Kato Nan Ampek", "Budaya", "Petatah Petitih", "Raso jo Pareso"]
=======

export const metadata: Metadata = {
  title: "KatoLoka - Asisten Etika Tutur & Kato Nan Ampek",
  description:
    "KatoLoka: Mamak Digital untuk anak muda & perantau Minang. Meracik ucapan sopan, latihan diff-checker, dan bedah pituah adat.",
  keywords: ["KatoLoka", "Minangkabau", "Kato Nan Ampek", "Budaya", "Petatah Petitih", "Raso jo Pareso"]
>>>>>>> master
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
<<<<<<< HEAD
      <body className="antialiased">{children}</body>
=======
      <body className="antialiased font-ui">{children}</body>
>>>>>>> master
    </html>
  );
}
