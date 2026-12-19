import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RasoAI — Asisten Etika Tutur & Kato Nan Ampek",
  description:
    "Mamak Digital untuk membantu generasi muda Minang meracik ucapan sopan, membedah pituah, dan melatih Kato Nan Ampek.",
  keywords: ["Minangkabau", "Kato Nan Ampek", "Budaya", "Petatah Petitih", "Raso jo Pareso"]
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="antialiased font-ui">{children}</body>
    </html>
  );
}
