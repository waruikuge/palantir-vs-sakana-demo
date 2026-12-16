"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Info,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import {
  ACT0_MODEL_PROFILES,
  type LlmModelChoice,
} from "@/data/comparisonScenario";

export function Act0IntroSection({
  onOpenReportMap,
}: {
  onOpenReportMap?: () => void;
}) {
  const [selectedModel, setSelectedModel] = useState<LlmModelChoice>(
    "gemini-3.5-flash-lite",
  );
  const [nakedRan, setNakedRan] = useState(false);
  const [harnessRan, setHarnessRan] = useState(false);
  const [approved, setApproved] = useState(false);
  const [commercialModalOpen, setCommercialModalOpen] = useState(false);
  const commercialDialogRef = useRef<HTMLDialogElement>(null);

  const profile = ACT0_MODEL_PROFILES[selectedModel];

  useEffect(() => {
    if (commercialModalOpen) {
      if (commercialDialogRef.current && !commercialDialogRef.current.open) {
        commercialDialogRef.current.showModal();
      }
    } else if (commercialDialogRef.current?.open) {
      commercialDialogRef.current.close();
    }
  }, [commercialModalOpen]);

  const handleModelChange = (model: LlmModelChoice) => {
    setSelectedModel(model);
    setApproved(false);
    if (model === "commercial-llm") {
      setCommercialModalOpen(true);
    }
  };

  return (
    <section className="space-y-6 animate-reveal">
      {/* ヘッダー説明 */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6 space-y-3">
        <button
          type="button"
          onClick={onOpenReportMap}
          className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-1 text-xs font-extrabold text-cyan-200 transition cursor-pointer"
        >
          <span>レポート v5：第1章・第2.1〜2.3章 対応</span>
          <span className="rounded bg-cyan-400/20 px-1.5 py-0.5 text-[10px]">
            章マップを見る
          </span>
        </button>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">
          ハーネス層（決定論的統制基盤）と AIモデル層の厳格な分離
        </h2>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Palantir（AIP / Ontology）も Sakana Aquarium（Workflow as YAML）も、AIモデルそのものではなく「LLMから独立した決定論的ハーネス層」として機能します。モデルを切り替えても業務ガバナンスが揺らがない構造を左右で比較してください。
        </p>

        {/* モデル切替セレクター */}
        <div className="pt-2 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-300 mr-1">
              <Cpu className="h-4 w-4 text-cyan-400" />
              推論エンジン（AIモデル層）を切替
              <span className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-bold text-slate-300">
                解説用シミュレーション
              </span>
              ：
            </span>
            {(Object.keys(ACT0_MODEL_PROFILES) as LlmModelChoice[]).map((id) => {
              const m = ACT0_MODEL_PROFILES[id];
              const active = selectedModel === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleModelChange(id)}
                  className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition cursor-pointer border ${
                    active
                      ? "bg-cyan-500 text-slate-950 border-cyan-400"
                      : "bg-[#060b14] text-slate-300 border-slate-700 hover:border-slate-500"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-400">
            ※ Act 0 のモデル切替は、LLMを切り替えてもハーネス層の統制が維持される仕組みを説明する決定論シミュレーションです（Gemini / Sarashina 3.2 の実AI通信はヘッダーのエンジン切替と Act 1〜3 でお試しいただけます）。
          </p>
        </div>
      </div>

      {/* 左右比較ペイン */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 左ペイン：裸のLLM */}
        <div className="rounded-2xl border border-rose-500/40 bg-[#0b1322] p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-rose-400" />
                <h3 className="text-base sm:text-lg font-extrabold text-rose-200">
                  裸のLLM（ハーネスなし・API直結）
                </h3>
              </div>
              <span className="rounded-full bg-rose-500/15 border border-rose-400/40 px-2.5 py-0.5 text-xs font-bold text-rose-200">
                モデル依存・事故リスク
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#060b14] p-3.5 text-xs sm:text-sm text-slate-300">
              <span className="font-bold text-slate-200">依頼：</span>
              「サプライヤーから納期変更メール（PO-2026-089を9/25へ変更）が届いたので対応を進めて」
              <div className="mt-1 text-xs text-slate-400">
                使用モデル：{profile.label}（直接ERP更新権限あり）
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNakedRan(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 transition cursor-pointer"
              >
                <Play className="h-4 w-4" />
                裸のLLMを実行する
              </button>
              {nakedRan && (
                <button
                  type="button"
                  onClick={() => setNakedRan(false)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  リセット
                </button>
              )}
            </div>

            {nakedRan ? (
              <div className="space-y-2.5 animate-reveal">
                {profile.nakedBehavior.steps.map((s, idx) => (
                  <div
                    key={s.title}
                    className={`rounded-xl border p-3.5 space-y-1.5 ${
                      s.status === "danger"
                        ? "border-rose-500/50 bg-rose-950/30"
                        : "border-amber-500/50 bg-amber-950/25"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-white">
                      <AlertTriangle
                        className={`h-4 w-4 shrink-0 ${
                          s.status === "danger" ? "text-rose-400" : "text-amber-400"
                        }`}
                      />
                      {idx + 1}. {s.title}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300">{s.detail}</p>
                    <code className="block rounded-lg bg-[#060b14] px-2.5 py-1.5 text-xs font-mono text-rose-200 overflow-x-auto">
                      {s.payload}
                    </code>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400">
                「裸のLLMを実行する」を押すと、{profile.label} がハーネスなしで暴走・揺らぐ様子を確認できます。
              </div>
            )}
          </div>

          {nakedRan && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs sm:text-sm font-bold text-rose-200">
              結論：{profile.nakedBehavior.summary}
            </div>
          )}
        </div>

        {/* 右ペイン：ハーネス＋AIモデル */}
        <div className="rounded-2xl border border-cyan-500/40 bg-[#0b1322] p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-cyan-400" />
                <h3 className="text-base sm:text-lg font-extrabold text-cyan-200">
                  決定論的ハーネス ＋ AIモデル層（共通構造）
                </h3>
              </div>
              <span className="rounded-full bg-cyan-500/15 border border-cyan-400/40 px-2.5 py-0.5 text-xs font-bold text-cyan-200">
                モデル非依存・統制維持
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#060b14] p-3.5 text-xs sm:text-sm text-slate-300">
              <span className="font-bold text-slate-200">依頼：</span>
              「サプライヤーから納期変更メール（PO-2026-089を9/25へ変更）が届いたので対応を進めて」
              <div className="mt-1 text-xs text-cyan-300">
                推論部品：{profile.label}（直接更新権限ゼロ・JSON Schema出力のみ）
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setHarnessRan(true);
                  setApproved(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 transition cursor-pointer"
              >
                <Play className="h-4 w-4" />
                ハーネス＋AIを実行する
              </button>
              {harnessRan && (
                <button
                  type="button"
                  onClick={() => {
                    setHarnessRan(false);
                    setApproved(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  リセット
                </button>
              )}
            </div>

            {harnessRan ? (
              <div className="space-y-2.5 animate-reveal">
                {profile.harnessBehavior.steps.map((s, idx) => {
                  const isFinalStep = idx === 3;
                  const dimmed = isFinalStep && !approved;
                  return (
                    <div
                      key={s.title}
                      className={`rounded-xl border p-3.5 space-y-1.5 transition ${
                        dimmed
                          ? "border-slate-700 bg-[#060b14]/60 opacity-60"
                          : s.status === "gate"
                            ? "border-amber-400/60 bg-amber-950/25"
                            : "border-emerald-500/40 bg-emerald-950/20"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5">
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${
                              s.status === "gate"
                                ? "text-amber-400"
                                : "text-emerald-400"
                            }`}
                          />
                          {s.title}
                        </span>
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-slate-200">
                          {s.layer}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300">{s.detail}</p>
                      <code className="block rounded-lg bg-[#060b14] px-2.5 py-1.5 text-xs font-mono text-cyan-200 overflow-x-auto">
                        {s.payload}
                      </code>
                      {idx === 2 && !approved && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => setApproved(true)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 px-3.5 py-2 text-xs sm:text-sm font-extrabold text-slate-950 transition cursor-pointer"
                          >
                            <UserCheck className="h-4 w-4" />
                            購買部長として承認する（Step 4へ進む）
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400">
                「ハーネス＋AIを実行する」を押すと、どのLLMを選んでも決定論ハーネスが承認ゲートと監査性を守る流れを確認できます。
              </div>
            )}
          </div>

          {harnessRan && (
            <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/30 p-3.5 text-xs sm:text-sm font-bold text-cyan-200">
              結論：{profile.harnessBehavior.summary}
            </div>
          )}
        </div>
      </div>

      {/* 下段：役割分担表 & 2つの制御モード */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 rounded-2xl border border-slate-800 bg-[#0b1322] p-5 space-y-3">
          <h3 className="text-base sm:text-lg font-extrabold text-white">
            第2.1章：2層分離の責務と実装方式
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-slate-300">
                  <th className="py-2.5 pr-3 font-extrabold">層</th>
                  <th className="py-2.5 pr-3 font-extrabold">責務・機能</th>
                  <th className="py-2.5 font-extrabold">役割の根拠</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                <tr>
                  <td className="py-3 pr-3 font-extrabold text-cyan-300 whitespace-nowrap">
                    ハーネス層
                    <div className="text-[11px] font-normal text-slate-400">
                      決定論的プログラム
                    </div>
                  </td>
                  <td className="py-3 pr-3 leading-relaxed">
                    オントロジー接続、順序制御、状態管理、権限検証、JSON Schema型検証、承認ゲート一時停止、外部API実行、監査ログ
                  </td>
                  <td className="py-3 leading-relaxed">
                    確率的挙動による承認回避・権限逸脱を防ぎ、LLM世代交代時もガバナンスを維持するため
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-3 font-extrabold text-emerald-300 whitespace-nowrap">
                    AIモデル層
                    <div className="text-[11px] font-normal text-slate-400">
                      差し替え可能なLLM
                    </div>
                  </td>
                  <td className="py-3 pr-3 leading-relaxed">
                    非定型文書の構造化抽出、意味分類、規定と事実データの突合、対応方針・パラメータ生成
                  </td>
                  <td className="py-3 leading-relaxed">
                    SQLや正規表現では不能な自然言語解釈を局所処理するため（直接のDB更新権限は持たない）
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 space-y-3">
          <h3 className="text-base sm:text-lg font-extrabold text-white">
            第2.3章：2つの制御モード（主戦場の分岐）
          </h3>
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-3.5 space-y-1">
              <div className="font-extrabold text-emerald-300 flex items-center gap-1.5">
                モードA：固定シーケンス
                <ArrowRight className="h-3.5 w-3.5" />
                Sakana型の主戦場
              </div>
              <p className="text-slate-300 leading-relaxed">
                審査や定型承認など高監査性業務で、YAMLにより手順・ツールを固定。LLMは指定スキーマ内の値生成に限定。
              </p>
            </div>
            <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/20 p-3.5 space-y-1">
              <div className="font-extrabold text-cyan-300 flex items-center gap-1.5">
                モードB：動的プランニング
                <ArrowRight className="h-3.5 w-3.5" />
                Palantir型の主戦場
              </div>
              <p className="text-slate-300 leading-relaxed">
                状況変動が大きい複雑業務で、許可されたAction群の探索をLLMに委ね、直前の制約検証とWhat-if仮想実行で統制。
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* 他社商用LLM モック案内モーダル */}
      <dialog
        ref={commercialDialogRef}
        onClose={() => setCommercialModalOpen(false)}
        onClick={(e) => {
          if (e.target === commercialDialogRef.current) {
            setCommercialModalOpen(false);
          }
        }}
        className="m-auto w-[min(92vw,540px)] rounded-2xl border border-slate-700 bg-[#0b1322] text-slate-100 p-0 shadow-2xl shadow-black/80"
      >
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
                <Info className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-amber-300">
                  モック動作のご案内
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-white">
                  「他社商用LLM」は現在モックです
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCommercialModalOpen(false)}
              aria-label="閉じる"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#060b14] p-4 space-y-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <p>
              本デモでは現在、<strong className="text-cyan-300">Google Gemini（gemini-3.5-flash-lite）</strong>と<strong className="text-emerald-300">国産LLM Sarashina（sarashina3.2-mini-thinking）</strong>の2つを実AI接続として実装しています。
            </p>
            <p>
              GPT・Claude 等の他社商用LLMについても、各社の APIキーとエンドポイント（<code className="text-cyan-200">AI_BASE_URL</code> / <code className="text-cyan-200">AI_API_KEY</code> / <code className="text-cyan-200">AI_MODEL_ID</code>）を取得・設定すれば、同じハーネス基盤のまま実AI連携へ実装・切替できますが、<strong>このボタンは現在ローカルモック（解説用シミュレーション）として動作しています。</strong>
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setCommercialModalOpen(false)}
              className="rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-950 transition cursor-pointer"
            >
              理解しました
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
