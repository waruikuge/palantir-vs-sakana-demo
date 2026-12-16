"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Code2, X } from "lucide-react";
import {
  PALANTIR_CODE_SNIPPET,
  SAKANA_CODE_SNIPPET,
} from "@/data/comparisonScenario";

interface ReferenceModalProps {
  openTab: "code" | "summary" | null;
  onClose: () => void;
}

export function ReferenceModal({ openTab, onClose }: ReferenceModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [overrideTab, setOverrideTab] = useState<"code" | "summary" | null>(
    null,
  );
  const activeTab = overrideTab ?? openTab ?? "code";

  useEffect(() => {
    if (openTab) {
      if (dialogRef.current && !dialogRef.current.open) {
        dialogRef.current.showModal();
      }
    } else if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  }, [openTab]);

  const handleClose = () => {
    setOverrideTab(null);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
      className="m-auto w-[min(94vw,1080px)] max-h-[88vh] rounded-2xl border border-slate-700 bg-[#0b1322] text-slate-100 p-0 shadow-2xl shadow-black/80"
    >
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0b1322]/95 px-5 py-4 backdrop-blur">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOverrideTab("code")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === "code"
                ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/50"
                : "text-slate-300 hover:bg-slate-800 border border-transparent"
            }`}
          >
            <Code2 className="h-4 w-4" />
            第3.3章 定義構造の対比コード
          </button>
          <button
            type="button"
            onClick={() => setOverrideTab("summary")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === "summary"
                ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/50"
                : "text-slate-300 hover:bg-slate-800 border border-transparent"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            レポートv5 4大メッセージ
          </button>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="モーダルを閉じる"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-y-auto p-5 sm:p-6 space-y-5 max-h-[calc(88vh-72px)]">
        {activeTab === "code" ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-300 leading-relaxed">
              同一業務シナリオ（サプライヤーからの納期遅延回答を受領し、契約条件を照合の上、承認を経て納期変更を実行する）に対する両アーキテクチャの定義構造です。
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-cyan-500/40 bg-[#060b14] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-cyan-300">
                    Palantir（オブジェクト側へのカプセル化）
                  </span>
                  <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-bold text-cyan-200">
                    ObjectType + Action
                  </span>
                </div>
                <pre className="overflow-x-auto text-xs sm:text-[13px] leading-relaxed text-slate-200 font-mono whitespace-pre">
                  {PALANTIR_CODE_SNIPPET}
                </pre>
              </div>
              <div className="rounded-xl border border-emerald-500/40 bg-[#060b14] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-emerald-300">
                    Sakana Aquarium（薄い参照層＋YAML外出し）
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-200">
                    Workflow as YAML
                  </span>
                </div>
                <pre className="overflow-x-auto text-xs sm:text-[13px] leading-relaxed text-slate-200 font-mono whitespace-pre">
                  {SAKANA_CODE_SNIPPET}
                </pre>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-700 bg-[#060b14] p-4 space-y-2">
                <h3 className="text-sm font-extrabold text-cyan-300">
                  1. 共通の土台（ハーネス層とAIモデル層の分離）
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Palantir も Sakana Aquarium も、本質は「LLMから厳格に分離された決定論的ハーネス層」であり、LLMを切り替えても承認ゲート・権限統制・監査性は維持される。
                </p>
              </div>
              <div className="rounded-xl border border-slate-700 bg-[#060b14] p-4 space-y-2">
                <h3 className="text-sm font-extrabold text-emerald-300">
                  2. 設計思想の3つの違い
                </h3>
                <ul className="text-sm text-slate-300 space-y-1 list-disc list-inside">
                  <li>データ配置：統合デジタルツイン vs 既存DB(SoR)上の薄い参照層</li>
                  <li>メソッド所在：オブジェクト内 Action vs 外部 YAML 定義</li>
                  <li>制御の主戦場：動的プランニング(モードB) vs 固定シーケンス(モードA)</li>
                </ul>
              </div>
              <div className="rounded-xl border border-slate-700 bg-[#060b14] p-4 space-y-2">
                <h3 className="text-sm font-extrabold text-amber-300">
                  3. 「変化の種類」で優位性が入れ替わる
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  物理状態・リソースの多段階な連鎖変動には Palantir 型が優位。承認ルート・決裁権限の変更や既存DBへのスモールスタート連携には Sakana 型が優位。
                </p>
              </div>
              <div className="rounded-xl border border-slate-700 bg-[#060b14] p-4 space-y-2">
                <h3 className="text-sm font-extrabold text-violet-300">
                  4. 結論（多層・分散アーキテクチャ）
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  二者択一ではなく、「従来型 RDBMS（SoR）＋ Sakana型（文書×規程×承認説明責任）＋ Palantir型（多段階グラフ走査・全体最適）」を適材適所で配置する。
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 p-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <strong className="text-white">用語の区別（第2.1章）：</strong>
              「オーケストレーション」の曖昧さを避けるため、ハーネス層による決定論的制御を「ワークフロー制御機構（決定論的）」、AIモデル層による自律ツール選択を「動的プランニング（非決定論的）」と定義しています。
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
