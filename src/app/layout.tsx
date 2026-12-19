import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KatoLoka - Asisten Etika Tutur & Kato Nan Ampek",
  description:
    "KatoLoka: Mamak Digital untuk anak muda & perantau Minang. Meracik ucapan sopan, latihan diff-checker, dan bedah pituah adat.",
  keywords: ["KatoLoka", "Minangkabau", "Kato Nan Ampek", "Budaya", "Petatah Petitih", "Raso jo Pareso"]
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="antialiased font-ui">{children}</body>
    </html>
  );
}
