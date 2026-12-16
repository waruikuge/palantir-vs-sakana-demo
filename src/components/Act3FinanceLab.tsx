"use client";

import { useState } from "react";
import {
  Building2,
  Database,
  GitFork,
  Loader2,
  Scale,
  Sparkles,
  Workflow,
} from "lucide-react";
import {
  FINANCE_DOMAIN_CASES,
  type FinanceDomainId,
} from "@/data/comparisonScenario";

interface Act3FinanceLabProps {
  useLiveAi: boolean;
  activeProvider?: "gemini" | "sarashina";
  activeModelLabel: string;
  onAiStatusChange?: (status: string) => void;
  onOpenReportMap?: () => void;
}

export function Act3FinanceLab({
  useLiveAi,
  activeProvider = "gemini",
  activeModelLabel,
  onAiStatusChange,
  onOpenReportMap,
}: Act3FinanceLabProps) {
  const [domainId, setDomainId] = useState<FinanceDomainId>(
    "underwriting_sakana",
  );
  const [advice, setAdvice] = useState<string | null>(null);
  const [adviceMeta, setAdviceMeta] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const current = FINANCE_DOMAIN_CASES[domainId];

  const handleDomainChange = (id: FinanceDomainId) => {
    setDomainId(id);
    setAdvice(null);
    setAdviceMeta(null);
  };

  const handleGetAdvice = async () => {
    setLoading(true);
    if (!useLiveAi) {
      setAdvice(current.mockAdvisorNote);
      setAdviceMeta("ローカルモック応答");
      setLoading(false);
      return;
    }

    onAiStatusChange?.("外部AI 通信中...");
    try {
      const res = await fetch("/api/comparison-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "finance_advisor",
          provider: activeProvider,
          domainId,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        model?: string;
        latencyMs?: number;
        advice?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.advice) {
        setAdvice(data.error ?? "外部AIアドバイスの取得に失敗しました。");
        onAiStatusChange?.("接続エラー");
      } else {
        setAdvice(data.advice);
        setAdviceMeta(
          `${data.model ?? activeModelLabel} · ${data.latencyMs ?? 0}ms`,
        );
        onAiStatusChange?.(
          `外部AI 接続済み (${data.model ?? activeModelLabel} · ${data.latencyMs ?? 0}ms)`,
        );
      }
    } catch {
      setAdvice("通信エラーが発生しました。モックへ切り替えてお試しください。");
      onAiStatusChange?.("接続エラー");
    } finally {
      setLoading(false);
    }
  };

  const badgeStyle =
    current.archTone === "cyan"
      ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
      : current.archTone === "emerald"
        ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
        : "border-slate-500/50 bg-slate-700/40 text-slate-200";

  return (
    <section className="space-y-6 animate-reveal">
      <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6 space-y-4">
        <button
          type="button"
          onClick={onOpenReportMap}
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-0.5 text-xs font-extrabold text-emerald-200 transition cursor-pointer"
        >
          <Building2 className="h-3.5 w-3.5" />
          レポート v5：第6章（6.1〜6.3 金融・生保領域の適用分析）対応 → 章マップを見る
        </button>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">
          適材適所ラボ：RDBMS（SoR）＋ Sakana型 ＋ Palantir型の分散配置
        </h2>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          単一の巨大な中央集権オントロジーで全社を賄うのは破綻しやすく、現実の最適解は「業務特性に応じた3層の適材適所配置」です。生命保険の3業務を切り替えて、選定根拠とデータフローを確認してください。
        </p>

        {/* 3業務タブ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(Object.keys(FINANCE_DOMAIN_CASES) as FinanceDomainId[]).map((id) => {
            const item = FINANCE_DOMAIN_CASES[id];
            const active = domainId === id;
            const icon =
              item.archTone === "slate" ? (
                <Database className="h-4 w-4 text-slate-300" />
              ) : item.archTone === "emerald" ? (
                <Workflow className="h-4 w-4 text-emerald-300" />
              ) : (
                <GitFork className="h-4 w-4 text-cyan-300" />
              );
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleDomainChange(id)}
                className={`text-left rounded-xl border p-4 transition cursor-pointer space-y-1.5 ${
                  active
                    ? "border-white bg-[#111c31]"
                    : "border-slate-700 bg-[#060b14] hover:border-slate-500"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300">
                    {icon}
                    {item.tabLabel}
                  </span>
                </div>
                <div className="text-sm font-extrabold text-white">
                  {item.recommendedArch}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* メイン詳細パネル */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 左：3軸特性スコア & 根拠 */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0b1322] p-5 space-y-4">
          <div className="space-y-2">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-extrabold ${badgeStyle}`}
            >
              最適解：{current.recommendedArch}
            </span>
            <h3 className="text-lg font-extrabold text-white">
              {current.domainName}
            </h3>
            <p className="text-xs sm:text-sm font-bold text-cyan-200">
              {current.headline}
            </p>
          </div>

          {/* 3軸判断ゲージ */}
          <div className="rounded-xl border border-slate-800 bg-[#060b14] p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
              <Scale className="h-4 w-4 text-cyan-400" />
              選定の3軸プロファイル（第6.1章）
            </div>
            {[
              {
                label: "① 非定型文書の比率（診断書・約款・稟議）",
                value: current.axes.unstructuredDocRatio,
                color: "bg-emerald-400",
              },
              {
                label: "② エンティティ間グラフ走査の深さ",
                value: current.axes.graphTraversalDepth,
                color: "bg-cyan-400",
              },
              {
                label: "③ 承認ガバナンスと説明責任の厳格さ",
                value: current.axes.auditExplainability,
                color: "bg-amber-400",
              },
            ].map((axis) => (
              <div key={axis.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">{axis.label}</span>
                  <span className="font-bold text-white">{axis.value}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${axis.color}`}
                    style={{ width: `${axis.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <div className="font-extrabold text-white">技術的根拠</div>
            <p>{current.whyThisArch}</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#060b14] p-3.5 text-xs text-slate-300 leading-relaxed">
            <strong className="text-slate-100">国内外の実務事例：</strong>
            {current.industryExample}
          </div>
        </div>

        {/* 右：実務データフロー & AI設計アドバイザー */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0b1322] p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-base sm:text-lg font-extrabold text-white">
              実務データフロー（3層構造における処理パイプライン）
            </h3>
            <div className="space-y-3">
              {current.dataFlowSteps.map((st) => (
                <div
                  key={st.step}
                  className="rounded-xl border border-slate-700/80 bg-[#060b14] p-3.5 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-extrabold text-white">
                      {st.step}
                    </span>
                    <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-cyan-200">
                      {st.role}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {st.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-violet-500/30 bg-[#060b14] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-extrabold text-violet-200">
                アーキテクト AI アドバイザー
              </span>
              <button
                type="button"
                onClick={handleGetAdvice}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-500 hover:bg-violet-400 disabled:bg-slate-700 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    {useLiveAi
                      ? `実AI (${activeModelLabel}) で設計アドバイス`
                      : "モックで設計アドバイスを表示"}
                  </>
                )}
              </button>
            </div>
            {advice ? (
              <div className="space-y-1 animate-reveal">
                {adviceMeta && (
                  <div className="text-[11px] text-violet-300">{adviceMeta}</div>
                )}
                <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                  {advice}
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                ボタンを押すと、この業務領域における設計上の勘所を要約します。
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
