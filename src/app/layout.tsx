import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { SidebarNav } from "@/components/SidebarNav";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: "SPM Study Lab — Latihan Kertas Soalan Tahun Lepas (KSSM 2021–2024)",
  description:
    "Platform ulang kaji SPM interaktif KSSM (2021–2024) untuk Matematik, Sains, Sejarah, Bahasa Melayu dan Bahasa Inggeris dengan skema pemarkahan rasmi dan petunjuk AI ILMU berperingkat.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ms">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-950 antialiased md:flex-row">
        <SidebarNav />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
        <Analytics />
      </body>
    </html>
  );
}
