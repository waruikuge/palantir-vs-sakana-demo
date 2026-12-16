"use client";

import { useState } from "react";
import { CheckCircle2, Globe2, Layers, ListChecks } from "lucide-react";
import { ADOPTION_7_STEPS } from "@/data/comparisonScenario";

import type { ReferenceModalTab } from "@/components/ReferenceModal";

export function Act4SummarySection({
  onOpenReportTab,
}: {
  onOpenReportTab?: (tab: ReferenceModalTab) => void;
}) {
  const [selectedStep, setSelectedStep] = useState<number>(4);

  const activeRow =
    ADOPTION_7_STEPS.find((r) => r.step === selectedStep) ?? ADOPTION_7_STEPS[0];

  return (
    <section className="space-y-6 animate-reveal">
      {/* 総括カード */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6 space-y-4">
        <button
          type="button"
          onClick={() => onOpenReportTab?.("map")}
          className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-0.5 text-xs font-extrabold text-cyan-200 transition cursor-pointer"
        >
          <Layers className="h-3.5 w-3.5" />
          レポート v5：第6.3章・第7章（導入7ステップ）対応 → 章マップを見る
        </button>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">
          結論：多層・分散アーキテクチャ（Federated / Domain-scoped Ontology）
        </h2>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          現実のエンタープライズ設計は「Palantir型か Sakana型か」の二者択一ではありません。厳格な台帳・数理処理は RDBMS（SoR）に任せ、多段階グラフ走査や全体最適が不可欠な領域に Palantir型を、非定型文書×規程・約款×明確な承認ガバナンスが主体の領域に Sakana型を配置する多層・分散構成が最適解となります。
        </p>

        {/* 3層まとめ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="rounded-xl border border-slate-700 bg-[#060b14] p-4 space-y-1.5">
            <div className="text-xs font-extrabold text-slate-300">
              土台：従来型 RDBMS（SoR）
            </div>
            <div className="text-sm font-extrabold text-white">
              勘定系・契約保全・数理計算
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              オントロジー不要。100%決定論的なACIDトランザクションと数理処理を担保し、外部AI層へ正本データを提供。
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-4 space-y-1.5">
            <div className="text-xs font-extrabold text-emerald-300">
              外付け意思決定層：Sakana型
            </div>
            <div className="text-sm font-extrabold text-white">
              引受/支払査定・融資審査・稟議
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              既存DBの上に薄い参照層と YAML を載せ、非定型文書×規程の突合と明確な承認ゲート・変更容易性を両立。
            </p>
          </div>
          <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/20 p-4 space-y-1.5">
            <div className="text-xs font-extrabold text-cyan-300">
              統合最適化層：Palantir型
            </div>
            <div className="text-sm font-extrabold text-white">
              不正検知・AML・サプライチェーン
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              双方向グラフ（Link Type）による多段階ホップ探索とブランチ上の What-if 仮想実行で全体最適を実現。
            </p>
          </div>
        </div>
      </div>

      {/* 第7章：導入7ステップ比較 */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-cyan-400" />
            第7章：導入作業7ステップにおける両者の違い（行クリックで詳細強調）
          </h3>
        </div>

        <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/20 p-3.5 text-xs sm:text-sm text-cyan-100">
          <strong className="text-cyan-300">
            Step {activeRow.step}（{activeRow.title}）のポイント：
          </strong>
          {activeRow.costNote}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-slate-300">
                <th className="py-2.5 pr-3 font-extrabold whitespace-nowrap">
                  導入ステップ
                </th>
                <th className="py-2.5 pr-3 font-extrabold text-cyan-300">
                  Palantir（AIP / Ontology）の具体作業
                </th>
                <th className="py-2.5 font-extrabold text-emerald-300">
                  Sakana Aquarium（Workflow as YAML）の具体作業
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {ADOPTION_7_STEPS.map((row) => {
                const active = row.step === selectedStep;
                return (
                  <tr
                    key={row.step}
                    onClick={() => setSelectedStep(row.step)}
                    className={`cursor-pointer transition ${
                      active ? "bg-slate-800/70" : "hover:bg-slate-900/60"
                    }`}
                  >
                    <td className="py-3 pr-3 font-extrabold text-white whitespace-nowrap align-top">
                      Step {row.step}. {row.title}
                    </td>
                    <td className="py-3 pr-3 text-slate-300 leading-relaxed align-top">
                      {row.palantirTask}
                    </td>
                    <td className="py-3 text-slate-300 leading-relaxed align-top">
                      {row.sakanaTask}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 国内外の導入動向（2025〜2026年） */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6 space-y-3">
        <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
          <Globe2 className="h-5 w-5 text-emerald-400" />
          第6.3章：米国・日本国内の導入動向（2025〜2026年）
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <div className="rounded-xl border border-slate-800 bg-[#060b14] p-4 space-y-1.5">
            <div className="font-extrabold text-white flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-cyan-400" />
              「全社一括」から「ユースケース別オントロジー」へ
            </div>
            <p>
              Palantir 大口導入先の米 AIG でも、全社単一モデルではなく事業ライン・ポートフォリオ単位で個別オントロジーを構築。生保査定では NAIC ガバナンス指針に準拠した外部レイヤー型が進展。
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#060b14] p-4 space-y-1.5">
            <div className="font-extrabold text-white flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              日本市場における実利的な棲み分け
            </div>
            <p>
              介護リアルデータ×損保を統合する SOMPO（Palantir型）に対し、既存勘定系を温存し法人融資審査（MUFG）や提案書作成（SMBC）など意思決定単位で立ち上げるメガバンク・証券（Sakana系アプローチ）へ分化。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
