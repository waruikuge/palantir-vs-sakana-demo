"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  BookOpen,
  Code2,
  Cpu,
  Layers,
  Loader2,
  Table2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Act0IntroSection } from "@/components/Act0IntroSection";
import { Act1StructureLab } from "@/components/Act1StructureLab";
import { Act2ChangeSimulator } from "@/components/Act2ChangeSimulator";
import { Act3FinanceLab } from "@/components/Act3FinanceLab";
import { Act4SummarySection } from "@/components/Act4SummarySection";
import {
  ReferenceModal,
  type ReferenceModalTab,
} from "@/components/ReferenceModal";
import type { ActTabId } from "@/data/comparisonScenario";

type EngineMode = "gemini" | "sarashina" | "mock";

interface ProviderInfo {
  configured: boolean;
  model: string;
}

const ACT_TABS: Array<{
  id: ActTabId;
  badge: string;
  label: string;
  chapterBadge: string;
}> = [
  {
    id: "act0",
    badge: "0",
    label: "Act 0：導入（ハーネス分離）",
    chapterBadge: "第1〜2.3章",
  },
  {
    id: "act1",
    badge: "1",
    label: "Act 1：構造ラボ（納期遅延）",
    chapterBadge: "第2.4・3章",
  },
  {
    id: "act2",
    badge: "2",
    label: "Act 2：変化耐性（メイン）",
    chapterBadge: "第5章",
  },
  {
    id: "act3",
    badge: "3",
    label: "Act 3：金融・生保 適材適所",
    chapterBadge: "第6章",
  },
  {
    id: "act4",
    badge: "4",
    label: "Act 4：まとめ＆導入7ステップ",
    chapterBadge: "第7章",
  },
];

export function ComparisonDemoApp() {
  const [activeAct, setActiveAct] = useState<ActTabId>("act0");
  const [engineMode, setEngineMode] = useState<EngineMode>("mock");
  const [providers, setProviders] = useState<{
    gemini: ProviderInfo;
    sarashina: ProviderInfo;
  }>({
    gemini: { configured: false, model: "gemini-3.5-flash-lite" },
    sarashina: { configured: false, model: "sarashina3.2-mini-thinking" },
  });
  const [aiStatus, setAiStatus] = useState<string>("待機中（モック）");
  const [pinging, setPinging] = useState<boolean>(false);
  const [modalTab, setModalTab] = useState<ReferenceModalTab | null>(null);

  const useLiveAi = engineMode !== "mock";
  const activeProvider: "gemini" | "sarashina" =
    engineMode === "sarashina" ? "sarashina" : "gemini";
  const activeModelLabel =
    engineMode === "sarashina"
      ? providers.sarashina.model
      : providers.gemini.model;

  useEffect(() => {
    let cancelled = false;
    fetch("/api/comparison-demo")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            provider?: string;
            configured?: boolean;
            providers?: {
              gemini: ProviderInfo;
              sarashina: ProviderInfo;
            };
          } | null,
        ) => {
          if (cancelled || !data?.ok) return;
          if (data.providers) {
            setProviders(data.providers);
          }
          const gOk = Boolean(data.providers?.gemini?.configured);
          const sOk = Boolean(data.providers?.sarashina?.configured);
          if (data.provider === "sarashina" && sOk) {
            setEngineMode("sarashina");
            setAiStatus(`待機中 (Sarashina 実AI利用可)`);
          } else if (gOk) {
            setEngineMode("gemini");
            setAiStatus(`待機中 (Gemini 実AI利用可)`);
          } else if (sOk) {
            setEngineMode("sarashina");
            setAiStatus(`待機中 (Sarashina 実AI利用可)`);
          } else {
            setEngineMode("mock");
            setAiStatus("待機中（APIキー未設定のためモック）");
          }
        },
      )
      .catch(() => {
        if (!cancelled) {
          setEngineMode("mock");
          setAiStatus("待機中（ローカルモック）");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSelectEngine = (mode: EngineMode) => {
    setEngineMode(mode);
    if (mode === "mock") {
      setAiStatus("待機中（ローカルモック）");
      return;
    }
    const info = mode === "gemini" ? providers.gemini : providers.sarashina;
    if (!info.configured) {
      setAiStatus(`${mode === "gemini" ? "Gemini" : "Sarashina"} APIキー未設定`);
    } else {
      setAiStatus(`待機中 (${info.model})`);
    }
  };

  const handlePing = async () => {
    if (engineMode === "mock") {
      setAiStatus("モックモード中（Gemini または Sarashina を選択してください）");
      return;
    }
    setPinging(true);
    setAiStatus("外部AI 通信中...");
    try {
      const res = await fetch("/api/comparison-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ping", provider: activeProvider }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        model?: string;
        latencyMs?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setAiStatus(data.error ?? "接続エラー");
      } else {
        setAiStatus(
          `接続済み (${data.model ?? activeModelLabel} · ${data.latencyMs ?? 0}ms)`,
        );
      }
    } catch {
      setAiStatus("接続エラー（ネットワーク不通）");
    } finally {
      setPinging(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060b14] text-slate-100 pb-16">
      {/* 共通トップヘッダー */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#060b14]/92 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* 左：タイトル＋実行エンジン切替 */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-500/15 text-cyan-300">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-white">
                    Palantir vs Sakana Aquarium アーキテクチャ比較デモ
                  </h1>
                  <div className="text-[11px] sm:text-xs text-slate-400">
                    ハーネス分離・設計思想・変化耐性・多層分散を体感する
                  </div>
                </div>
              </div>

              {/* 外部AI（Gemini / Sarashina）⇄ モック切替バー */}
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0b1322] px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectEngine("gemini")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                    engineMode === "gemini"
                      ? "bg-cyan-500 text-slate-950"
                      : "bg-slate-800/70 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  <Wifi className="h-3 w-3" />
                  Gemini ({providers.gemini.model})
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectEngine("sarashina")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                    engineMode === "sarashina"
                      ? "bg-emerald-400 text-slate-950"
                      : "bg-slate-800/70 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  <Wifi className="h-3 w-3" />
                  Sarashina ({providers.sarashina.model})
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectEngine("mock")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                    engineMode === "mock"
                      ? "bg-slate-200 text-slate-950"
                      : "bg-slate-800/70 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  <WifiOff className="h-3 w-3" />
                  モック
                </button>

                <button
                  type="button"
                  onClick={handlePing}
                  disabled={pinging}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#060b14] hover:border-cyan-400/60 px-2.5 py-1 text-xs font-bold text-slate-200 transition cursor-pointer disabled:opacity-50"
                >
                  {pinging ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Activity className="h-3.5 w-3.5 text-cyan-400" />
                  )}
                  接続テスト
                </button>

                <span className="inline-flex items-center gap-1 text-[11px] text-slate-300 px-1">
                  <Cpu className="h-3 w-3 text-slate-400" />
                  {aiStatus}
                </span>
              </div>
            </div>

            {/* 右：補助資料モーダルボタン */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setModalTab("map")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-200 transition cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                章対応マップ (v5)
              </button>
              <button
                type="button"
                onClick={() => setModalTab("table")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1.5 text-xs font-bold text-amber-200 transition cursor-pointer"
              >
                <Table2 className="h-3.5 w-3.5" />
                総合比較表 (4章)
              </button>
              <button
                type="button"
                onClick={() => setModalTab("code")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-200 transition cursor-pointer"
              >
                <Code2 className="h-3.5 w-3.5" />
                定義コード (3.3章)
              </button>
            </div>
          </div>

          {/* 5ステップ大型タブナビゲーション */}
          <nav
            aria-label="デモの進行ステップ"
            className="flex gap-2 overflow-x-auto pb-1"
          >
            {ACT_TABS.map((tab) => {
              const active = activeAct === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveAct(tab.id)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs sm:text-sm font-extrabold transition cursor-pointer border ${
                    active
                      ? "bg-white text-slate-950 border-white shadow-sm"
                      : "bg-[#0b1322] text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-md text-xs font-black ${
                      active
                        ? "bg-slate-950 text-white"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {tab.badge}
                  </span>
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-slate-200 text-slate-800"
                        : "bg-slate-800/90 text-slate-400"
                    }`}
                  >
                    {tab.chapterBadge}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-6">
        {activeAct === "act0" && (
          <Act0IntroSection onOpenReportMap={() => setModalTab("map")} />
        )}
        {activeAct === "act1" && (
          <Act1StructureLab
            useLiveAi={useLiveAi}
            activeProvider={activeProvider}
            activeModelLabel={activeModelLabel}
            onAiStatusChange={setAiStatus}
            onOpenReportTab={setModalTab}
          />
        )}
        {activeAct === "act2" && (
          <Act2ChangeSimulator
            useLiveAi={useLiveAi}
            activeProvider={activeProvider}
            activeModelLabel={activeModelLabel}
            onAiStatusChange={setAiStatus}
            onOpenReportMap={() => setModalTab("map")}
          />
        )}
        {activeAct === "act3" && (
          <Act3FinanceLab
            useLiveAi={useLiveAi}
            activeProvider={activeProvider}
            activeModelLabel={activeModelLabel}
            onAiStatusChange={setAiStatus}
            onOpenReportMap={() => setModalTab("map")}
          />
        )}
        {activeAct === "act4" && (
          <Act4SummarySection onOpenReportTab={setModalTab} />
        )}
      </main>

      <ReferenceModal
        openTab={modalTab}
        onClose={() => setModalTab(null)}
        onJumpToAct={(actId) => setActiveAct(actId)}
      />
    </div>
  );
}
