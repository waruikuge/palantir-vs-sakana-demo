import type { Metadata } from "next";
import { UnlockForm } from "@/components/UnlockForm";

export const metadata: Metadata = {
  title: "認証｜Palantir vs Sakana Aquarium アーキテクチャ比較デモ",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function UnlockPage() {
  return <UnlockForm />;
}
