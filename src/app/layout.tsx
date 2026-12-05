import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "SPM Study Lab — Latihan Kertas Soalan Tahun Lepas",
  description:
    "Platform ulang kaji SPM interaktif untuk Sains, Sejarah, Bahasa Melayu, Bahasa Inggeris dan Matematik dengan skema pemarkahan dan petunjuk AI berperingkat.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ms">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-950 antialiased">
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
