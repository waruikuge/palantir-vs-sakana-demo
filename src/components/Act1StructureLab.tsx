"use client";

import { useState } from "react";
import {
  FileText,
  GitFork,
  Loader2,
  Quote,
  Sparkles,
  Workflow,
} from "lucide-react";
import {
  MOCK_EXTRACTED_EMAIL_JSON,
  PALANTIR_CODE_SNIPPET,
  SAKANA_CODE_SNIPPET,
  SAMPLE_SUPPLIER_EMAIL,
  type EmailExtractionResult,
} from "@/data/comparisonScenario";

import type { ReferenceModalTab } from "@/components/ReferenceModal";

interface Act1StructureLabProps {
  useLiveAi: boolean;
  activeProvider?: "gemini" | "sarashina";
  activeModelLabel: string;
  onAiStatusChange?: (status: string) => void;
  onOpenReportTab?: (tab: ReferenceModalTab) => void;
}

export function Act1StructureLab({
  useLiveAi,
  activeProvider = "gemini",
  activeModelLabel,
  onAiStatusChange,
  onOpenReportTab,
}: Act1StructureLabProps) {
  const [emailText, setEmailText] = useState(SAMPLE_SUPPLIER_EMAIL);
  const [extracted, setExtracted] = useState<EmailExtractionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [metaNote, setMetaNote] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [focusArea, setFocusArea] = useState<"data" | "method" | "control">("data");

  const handleExtract = async () => {
    setLoading(true);
    setErrorMsg(null);
    if (!useLiveAi) {
      setExtracted(MOCK_EXTRACTED_EMAIL_JSON);
      setMetaNote("ローカルモック応答（決定論的テストケース）");
      setLoading(false);
      return;
    }

    onAiStatusChange?.("外部AI 通信中...");
    try {
      const res = await fetch("/api/comparison-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "extract_email",
          provider: activeProvider,
          emailText,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        model?: string;
        latencyMs?: number;
        extracted?: EmailExtractionResult;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.extracted) {
        setErrorMsg(data.error ?? "外部AIでの抽出に失敗しました。");
        onAiStatusChange?.("接続エラー");
      } else {
        setExtracted(data.extracted);
        setMetaNote(
          `外部AI 応答 (${data.model ?? activeModelLabel} · ${data.latencyMs ?? 0}ms)`,
        );
        onAiStatusChange?.(
          `外部AI 接続済み (${data.model ?? activeModelLabel} · ${data.latencyMs ?? 0}ms)`,
        );
      }
    } catch {
      setErrorMsg("通信エラーが発生しました。ローカルモックへ切り替えてお試しください。");
      onAiStatusChange?.("接続エラー");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-6 animate-reveal">
      {/* 上段：第2.4章 原文引用付きJSON抽出 */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <button
              type="button"
              onClick={() => onOpenReportTab?.("map")}
              className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/10 hover:bg-violet-500/20 px-3 py-0.5 text-xs font-extrabold text-violet-200 mb-2 transition cursor-pointer"
            >
              <Quote className="h-3.5 w-3.5" />
              レポート v5：第2.4章（非定型文書の処理方式）対応
            </button>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              ステップ1：推測禁止・原文引用付き JSON 抽出
            </h2>
          </div>
          <button
            type="button"
            onClick={handleExtract}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-500 hover:bg-violet-400 disabled:bg-slate-700 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 transition cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                抽出中...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {useLiveAi
                  ? `実AI (${activeModelLabel}) で引用付きJSON抽出`
                  : "モックで引用付きJSON抽出を実行"}
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label
              htmlFor="supplier-email-input"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-300"
            >
              <FileText className="h-4 w-4 text-slate-400" />
              サプライヤーからの非定型メール原文（編集可能）
            </label>
            <textarea
              id="supplier-email-input"
              rows={8}
              value={emailText}
              onChange={(e) => setEmailText(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#060b14] p-3.5 text-xs sm:text-sm text-slate-200 leading-relaxed focus:border-violet-400 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-300">
              <span>抽出専用LLMの出力（後段の決定論オントロジーへ渡すJSON）</span>
              {metaNote && (
                <span className="text-xs font-normal text-violet-300">
                  {metaNote}
                </span>
              )}
            </div>
            {errorMsg && (
              <div className="rounded-xl border border-rose-500/50 bg-rose-950/40 p-3 text-xs sm:text-sm text-rose-200">
                {errorMsg}
              </div>
            )}
            {extracted ? (
              <pre className="h-[212px] overflow-auto rounded-xl border border-violet-500/40 bg-[#060b14] p-3.5 text-xs font-mono text-violet-100 leading-relaxed">
                {JSON.stringify(extracted, null, 2)}
              </pre>
            ) : (
              <div className="h-[212px] flex items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#060b14]/50 p-4 text-center text-sm text-slate-400">
                右上のボタンを押すと、「推測を禁止し、原文引用付きで事実のみをJSON化」した結果が表示されます。
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 下段：第3.3章 同一シナリオにおける定義構造の対比 */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onOpenReportTab?.("table")}
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-0.5 text-xs font-extrabold text-cyan-200 transition cursor-pointer"
            >
              レポート v5：第3章・第4章（総合比較表）対応 → 表を開く
            </button>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              ステップ2：Palantir（カプセル化） vs Sakana（YAML外出し）の構造対比
            </h2>
          </div>
        </div>

        {/* 3つの設計思想フォーカス切替 */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "data" as const, label: "① データの扱いと配置" },
            { id: "method" as const, label: "② メソッド（Action）の所在" },
            { id: "control" as const, label: "③ 関連の辿り方と制御" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFocusArea(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer border ${
                focusArea === tab.id
                  ? "bg-slate-100 text-slate-950 border-white"
                  : "bg-[#060b14] text-slate-300 border-slate-700 hover:border-slate-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* フォーカス解説帯 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/20 p-4 text-xs sm:text-sm text-cyan-100 leading-relaxed">
            <strong className="text-cyan-300 block mb-1">
              Palantir の設計思想（
              {focusArea === "data"
                ? "データ配置"
                : focusArea === "method"
                  ? "メソッド所在"
                  : "関連と制御"}
              ）
            </strong>
            {focusArea === "data" &&
              "既存基幹システムからパイプラインでデータを収集・正規化し、基盤上の統合オブジェクト（デジタルツイン）へ集約して保持します。"}
            {focusArea === "method" &&
              "PurchaseOrder オブジェクト内部に Action Type（approveDelayAndReschedule）を定義し、実行権限・前提条件・連鎖更新をカプセル化します。"}
            {focusArea === "control" &&
              "組織全体を網羅する双方向グラフ（Link Type）を AI が多段階ホップ走査し、What-if 仮想実行を伴う動的プランニングを行います。"}
          </div>
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-4 text-xs sm:text-sm text-emerald-100 leading-relaxed">
            <strong className="text-emerald-300 block mb-1">
              Sakana Aquarium の設計思想（
              {focusArea === "data"
                ? "データ配置"
                : focusArea === "method"
                  ? "メソッド所在"
                  : "関連と制御"}
              ）
            </strong>
            {focusArea === "data" &&
              "既存DBを正本（SoR）としてそのまま温存し、意味定義や構造化済み契約規定を置く薄い参照レイヤー（論理ビュー）から参照します。"}
            {focusArea === "method" &&
              "オブジェクト側には操作を持たせず、外部の YAML（Workflow as YAML）に『参照 → AI判断 → 人承認 → 外部API実行』として外出しします。"}
            {focusArea === "control" &&
              "特定の意思決定に必要なデータ・規定だけを論理結合し、YAMLの ontology_query ステップで明示的に引き当てる固定シーケンスを採用します。"}
          </div>
        </div>

        {/* 左右構造図＋コード */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Palantir側 */}
          <div className="rounded-xl border border-cyan-500/40 bg-[#060b14] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-cyan-300">
                <GitFork className="h-4 w-4" />
                Palantir：双方向グラフ ＋ Actionカプセル化
              </span>
            </div>
            {/* SVGミニグラフ */}
            <svg viewBox="0 0 460 110" className="w-full h-auto rounded-lg bg-[#0b1322] border border-slate-800">
              <line x1="115" y1="55" x2="180" y2="55" stroke="#22d3ee" strokeWidth="2" />
              <line x1="285" y1="55" x2="345" y2="55" stroke="#22d3ee" strokeWidth="2" />
              <rect x="10" y="30" width="105" height="50" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="62" y="52" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">SupplierReply</text>
              <text x="62" y="68" textAnchor="middle" fill="#94a3b8" fontSize="9">納期遅延メール</text>

              <rect x="180" y="20" width="105" height="70" rx="8" fill="#083344" stroke="#22d3ee" strokeWidth="2" />
              <text x="232" y="42" textAnchor="middle" fill="#67e8f0" fontSize="11" fontWeight="bold">PurchaseOrder</text>
              <text x="232" y="58" textAnchor="middle" fill="#cbd5e1" fontSize="9">Properties + Links</text>
              <text x="232" y="74" textAnchor="middle" fill="#22d3ee" fontSize="9" fontWeight="bold">[Action内包]</text>

              <rect x="345" y="30" width="105" height="50" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="397" y="52" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">ProductionPlan</text>
              <text x="397" y="68" textAnchor="middle" fill="#94a3b8" fontSize="9">連鎖再計算対象</text>
            </svg>
            <pre className="overflow-x-auto text-xs leading-relaxed text-slate-200 font-mono">
              {PALANTIR_CODE_SNIPPET}
            </pre>
          </div>

          {/* Sakana側 */}
          <div className="rounded-xl border border-emerald-500/40 bg-[#060b14] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-300">
                <Workflow className="h-4 w-4" />
                Sakana Aquarium：薄い参照層 ＋ Workflow as YAML
              </span>
            </div>
            {/* SVGミニパイプライン */}
            <svg viewBox="0 0 460 110" className="w-full h-auto rounded-lg bg-[#0b1322] border border-slate-800">
              <line x1="105" y1="55" x2="122" y2="55" stroke="#34d399" strokeWidth="2" />
              <line x1="215" y1="55" x2="232" y2="55" stroke="#34d399" strokeWidth="2" />
              <line x1="335" y1="55" x2="352" y2="55" stroke="#34d399" strokeWidth="2" />

              <rect x="10" y="30" width="95" height="50" rx="8" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
              <text x="57" y="52" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontWeight="bold">1. ontology_query</text>
              <text x="57" y="67" textAnchor="middle" fill="#cbd5e1" fontSize="9">既存DB参照</text>

              <rect x="122" y="30" width="93" height="50" rx="8" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
              <text x="168" y="52" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">2. ai_decision</text>
              <text x="168" y="67" textAnchor="middle" fill="#94a3b8" fontSize="9">JSON Schema</text>

              <rect x="232" y="30" width="103" height="50" rx="8" fill="#451a03" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="283" y="52" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="bold">3. approval_gate</text>
              <text x="283" y="67" textAnchor="middle" fill="#fcd34d" fontSize="9">人の承認必須</text>

              <rect x="352" y="30" width="98" height="50" rx="8" fill="#0f172a" stroke="#34d399" strokeWidth="1.5" />
              <text x="401" y="52" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">4. function_call</text>
              <text x="401" y="67" textAnchor="middle" fill="#94a3b8" fontSize="9">既存ERP API</text>
            </svg>
            <pre className="overflow-x-auto text-xs leading-relaxed text-slate-200 font-mono">
              {SAKANA_CODE_SNIPPET}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
