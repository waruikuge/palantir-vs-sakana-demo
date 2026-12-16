import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "Palantir vs Sakana Aquarium アーキテクチャ比較デモ｜ハーネス層・設計思想・変化耐性・多層分散",
  description:
    "Palantir（AIP / Ontology）と Sakana Aquarium（Workflow as YAML）の共通基盤（ハーネス層とAIモデル層の分離）、3つの設計思想の違い、変化の種類による優位性逆転、金融・生保における多層分散配置を対話的に体感できるデモ",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="dark h-full antialiased">
      <body className="min-h-full bg-[#060b14] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
