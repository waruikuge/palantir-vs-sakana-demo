"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Workflow,
  Zap,
} from "lucide-react";
import {
  CHANGE_SCENARIOS,
  type ChangeScenarioId,
} from "@/data/comparisonScenario";

interface Act2ChangeSimulatorProps {
  useLiveAi: boolean;
  activeProvider?: "gemini" | "sarashina";
  activeModelLabel: string;
  onAiStatusChange?: (status: string) => void;
  onOpenReportMap?: () => void;
}

export function Act2ChangeSimulator({
  useLiveAi,
  activeProvider = "gemini",
  activeModelLabel,
  onAiStatusChange,
  onOpenReportMap,
}: Act2ChangeSimulatorProps) {
  const [scenarioId, setScenarioId] = useState<ChangeScenarioId>(
    "change_a_supply_chain",
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [aiMeta, setAiMeta] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const scenario = CHANGE_SCENARIOS[scenarioId];
  const currentStep = scenario.steps[stepIdx];

  useEffect(() => {
    if (!autoPlaying) return;
    if (stepIdx >= scenario.steps.length - 1) return;
    const timer = setTimeout(() => {
      setStepIdx((prev) => {
        const next = Math.min(prev + 1, scenario.steps.length - 1);
        if (next >= scenario.steps.length - 1) {
          setAutoPlaying(false);
        }
        return next;
      });
    }, 1800);
    return () => clearTimeout(timer);
  }, [autoPlaying, stepIdx, scenario.steps.length]);

  const handleSelectScenario = (id: ChangeScenarioId) => {
    setScenarioId(id);
    setStepIdx(0);
    setAutoPlaying(false);
    setAiReport(null);
    setAiMeta(null);
  };

  const handleGenerateReport = async () => {
    setAiLoading(true);
    if (!useLiveAi) {
      setAiReport(scenario.mockAiSummary);
      setAiMeta("ローカルモック応答");
      setAiLoading(false);
      return;
    }

    onAiStatusChange?.("外部AI 通信中...");
    try {
      const res = await fetch("/api/comparison-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "analyze_change",
          provider: activeProvider,
          scenarioId,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        model?: string;
        latencyMs?: number;
        summary?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.summary) {
        setAiReport(data.error ?? "外部AI分析の取得に失敗しました。");
        onAiStatusChange?.("接続エラー");
      } else {
        setAiReport(data.summary);
        setAiMeta(
          `${data.model ?? activeModelLabel} · ${data.latencyMs ?? 0}ms`,
        );
        onAiStatusChange?.(
          `外部AI 接続済み (${data.model ?? activeModelLabel} · ${data.latencyMs ?? 0}ms)`,
        );
      }
    } catch {
      setAiReport("通信エラーが発生しました。モックへ切り替えてお試しください。");
      onAiStatusChange?.("接続エラー");
    } finally {
      setAiLoading(false);
    }
  };

  const badgeToneClass = (tone: "emerald" | "amber" | "rose") => {
    if (tone === "emerald") {
      return "bg-emerald-500/15 text-emerald-200 border-emerald-400/50";
    }
    if (tone === "amber") {
      return "bg-amber-500/15 text-amber-200 border-amber-400/50";
    }
    return "bg-rose-500/15 text-rose-200 border-rose-400/50";
  };

  return (
    <section className="space-y-6 animate-reveal">
      {/* 上部コントロール */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={onOpenReportMap}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-0.5 text-xs font-extrabold text-amber-200 mb-2 transition cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5" />
              レポート v5：第5章（変化の種類と優位性）対応 → 章マップを見る
            </button>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              変化耐性シミュレーター：2つの変化で勝者が入れ替わる
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#060b14] px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-200">
            <Trophy
              className={`h-4 w-4 ${
                scenario.winner === "palantir"
                  ? "text-cyan-400"
                  : "text-emerald-400"
              }`}
            />
            {scenario.winnerLabel}
          </div>
        </div>

        {/* 変化シナリオ切替ボタン */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(Object.keys(CHANGE_SCENARIOS) as ChangeScenarioId[]).map((id) => {
            const item = CHANGE_SCENARIOS[id];
            const active = scenarioId === id;
            const isPalantirWin = item.winner === "palantir";
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectScenario(id)}
                className={`text-left rounded-xl border p-4 transition cursor-pointer space-y-1 ${
                  active
                    ? isPalantirWin
                      ? "border-cyan-400 bg-cyan-950/30"
                      : "border-emerald-400 bg-emerald-950/30"
                    : "border-slate-700 bg-[#060b14] hover:border-slate-500"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-extrabold ${
                      isPalantirWin ? "text-cyan-300" : "text-emerald-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-200">
                    {isPalantirWin ? "Palantir優位" : "Sakana優位"}
                  </span>
                </div>
                <div className="text-sm sm:text-base font-extrabold text-white">
                  {item.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* トリガー事象説明 */}
        <div className="rounded-xl border border-slate-700/80 bg-[#060b14] p-4 text-xs sm:text-sm text-slate-200 leading-relaxed">
          {scenario.triggerEvent}
        </div>
      </div>

      {/* ステップ再生バー */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (stepIdx >= scenario.steps.length - 1) setStepIdx(0);
                setAutoPlaying((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-3.5 py-2 text-xs sm:text-sm font-extrabold text-slate-950 transition cursor-pointer"
            >
              {autoPlaying ? (
                <>
                  <Pause className="h-4 w-4" />
                  停止
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  自動再生
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoPlaying(false);
                setStepIdx((prev) => Math.max(0, prev - 1));
              }}
              disabled={stepIdx === 0}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-[#060b14] px-3 py-2 text-xs sm:text-sm font-bold text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
              戻る
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoPlaying(false);
                setStepIdx((prev) =>
                  Math.min(scenario.steps.length - 1, prev + 1),
                );
              }}
              disabled={stepIdx >= scenario.steps.length - 1}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-[#060b14] px-3 py-2 text-xs sm:text-sm font-bold text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              1ステップ進む
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoPlaying(false);
                setStepIdx(0);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              最初へ
            </button>
          </div>

          {/* ステップタブ */}
          <div className="flex flex-wrap gap-1.5">
            {scenario.steps.map((st, idx) => (
              <button
                key={st.stepNumber}
                type="button"
                onClick={() => {
                  setAutoPlaying(false);
                  setStepIdx(idx);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  stepIdx === idx
                    ? "bg-white text-slate-950"
                    : "bg-[#060b14] text-slate-400 border border-slate-700 hover:text-white"
                }`}
              >
                STEP {st.stepNumber}
              </button>
            ))}
          </div>
        </div>

        {/* 現在ステップの見出し帯 */}
        <div className="rounded-xl border border-slate-700/80 bg-[#060b14] px-4 py-3">
          <div className="text-xs font-bold text-cyan-300">
            STEP {currentStep.stepNumber} / {scenario.steps.length}
          </div>
          <div className="text-base sm:text-lg font-extrabold text-white">
            {currentStep.title}
          </div>
          <div className="text-xs sm:text-sm text-slate-300">
            {currentStep.subtitle}
          </div>
        </div>

        {/* 左右並列比較カード */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Palantir */}
          <div className="rounded-xl border border-cyan-500/40 bg-[#060b14] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm sm:text-base font-extrabold text-cyan-300">
                <GitBranch className="h-4 w-4" />
                Palantir（AIP / Ontology）
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${badgeToneClass(
                  currentStep.palantir.tone,
                )}`}
              >
                {currentStep.palantir.statusLabel}
              </span>
            </div>

            <code className="block rounded-lg border border-slate-800 bg-[#0b1322] px-3 py-2 text-xs font-mono text-cyan-200 overflow-x-auto">
              {currentStep.palantir.actionLog}
            </code>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {currentStep.palantir.detail}
            </p>

            <pre className="rounded-lg border border-slate-800 bg-[#0b1322] p-3 text-xs font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap">
              {currentStep.palantir.codeHighlight}
            </pre>

            {/* 改修負荷・リードタイムゲージ */}
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-400">変化追従の改修コスト・負荷</span>
                <span className="text-cyan-300">
                  {currentStep.palantir.effortScore} / 100
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    currentStep.palantir.effortScore <= 30
                      ? "bg-emerald-400"
                      : "bg-amber-400"
                  }`}
                  style={{ width: `${currentStep.palantir.effortScore}%` }}
                />
              </div>
            </div>
          </div>

          {/* Sakana */}
          <div className="rounded-xl border border-emerald-500/40 bg-[#060b14] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm sm:text-base font-extrabold text-emerald-300">
                <Workflow className="h-4 w-4" />
                Sakana Aquarium（Workflow as YAML）
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${badgeToneClass(
                  currentStep.sakana.tone,
                )}`}
              >
                {currentStep.sakana.statusLabel}
              </span>
            </div>

            <code className="block rounded-lg border border-slate-800 bg-[#0b1322] px-3 py-2 text-xs font-mono text-emerald-200 overflow-x-auto">
              {currentStep.sakana.actionLog}
            </code>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {currentStep.sakana.detail}
            </p>

            <pre className="rounded-lg border border-slate-800 bg-[#0b1322] p-3 text-xs font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap">
              {currentStep.sakana.codeHighlight}
            </pre>

            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-400">変化追従の改修コスト・負荷</span>
                <span className="text-emerald-300">
                  {currentStep.sakana.effortScore} / 100
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    currentStep.sakana.effortScore <= 30
                      ? "bg-emerald-400"
                      : currentStep.sakana.effortScore >= 75
                        ? "bg-rose-400"
                        : "bg-amber-400"
                  }`}
                  style={{ width: `${currentStep.sakana.effortScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* まとめ＋AI分析レポート生成 */}
        <div className="rounded-xl border border-slate-700 bg-[#060b14] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-white">
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              このシナリオの要点
            </div>
            <button
              type="button"
              onClick={handleGenerateReport}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-500 hover:bg-violet-400 disabled:bg-slate-700 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition cursor-pointer"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  分析中...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  {useLiveAi
                    ? `実AI (${activeModelLabel}) で耐性レポート生成`
                    : "モックで耐性レポートを生成"}
                </>
              )}
            </button>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {scenario.keyTakeaway}
          </p>
          {aiReport && (
            <div className="rounded-xl border border-violet-500/40 bg-violet-950/20 p-3.5 space-y-1.5 animate-reveal">
              <div className="flex items-center justify-between text-xs font-bold text-violet-300">
                <span>AI アーキテクチャ耐性分析レポート</span>
                {aiMeta && <span>{aiMeta}</span>}
              </div>
              <p className="text-xs sm:text-sm text-slate-100 whitespace-pre-line leading-relaxed">
                {aiReport}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
