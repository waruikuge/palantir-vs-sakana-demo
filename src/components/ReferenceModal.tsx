"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, BookOpen, Code2, Table2, X } from "lucide-react";
import {
  CHAPTER4_COMPREHENSIVE_TABLE,
  PALANTIR_CODE_SNIPPET,
  REPORT_CHAPTER_MAP,
  SAKANA_CODE_SNIPPET,
  type ActTabId,
} from "@/data/comparisonScenario";

export type ReferenceModalTab = "map" | "table" | "code";

interface ReferenceModalProps {
  openTab: ReferenceModalTab | null;
  onClose: () => void;
  onJumpToAct?: (actId: ActTabId) => void;
}

export function ReferenceModal({
  openTab,
  onClose,
  onJumpToAct,
}: ReferenceModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [overrideTab, setOverrideTab] = useState<ReferenceModalTab | null>(
    null,
  );
  const activeTab = overrideTab ?? openTab ?? "map";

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

  const handleJump = (actId: ActTabId) => {
    onJumpToAct?.(actId);
    handleClose();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
      className="m-auto w-[min(95vw,1120px)] max-h-[88vh] rounded-2xl border border-slate-700 bg-[#0b1322] text-slate-100 p-0 shadow-2xl shadow-black/80"
    >
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0b1322]/95 px-5 py-4 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOverrideTab("map")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === "map"
                ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/50"
                : "text-slate-300 hover:bg-slate-800 border border-transparent"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            レポートv5 章対応マップ
          </button>
          <button
            type="button"
            onClick={() => setOverrideTab("table")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === "table"
                ? "bg-amber-500/20 text-amber-200 border border-amber-400/50"
                : "text-slate-300 hover:bg-slate-800 border border-transparent"
            }`}
          >
            <Table2 className="h-4 w-4" />
            第4章 総合比較表
          </button>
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
        {activeTab === "map" && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300 leading-relaxed">
              レポート v5（第1章〜第7章）の各章と、このデモの Act 0〜Act 4 の対応一覧です。各行をクリックすると該当するデモ画面へ直接ジャンプできます。
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060b14]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-300 bg-slate-900/50">
                    <th className="py-3 px-4 font-extrabold whitespace-nowrap">
                      レポート v5
                    </th>
                    <th className="py-3 px-4 font-extrabold">章タイトル・要点</th>
                    <th className="py-3 px-4 font-extrabold whitespace-nowrap">
                      対応するデモ画面
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {REPORT_CHAPTER_MAP.map((row) => (
                    <tr
                      key={row.chapter}
                      onClick={() => handleJump(row.targetAct)}
                      className="cursor-pointer transition hover:bg-slate-800/60"
                    >
                      <td className="py-3.5 px-4 font-extrabold text-emerald-300 whitespace-nowrap align-top">
                        {row.chapter}
                      </td>
                      <td className="py-3.5 px-4 space-y-1 align-top">
                        <div className="font-extrabold text-white">
                          {row.title}
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {row.summary}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap align-top">
                        <span className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-bold text-cyan-200">
                          {row.targetActLabel}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 p-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <strong className="text-white">用語の区別（第2.1章）：</strong>
              「オーケストレーション」の曖昧さを避けるため、ハーネス層による決定論的制御を「ワークフロー制御機構（決定論的）」、AIモデル層による自律ツール選択を「動的プランニング（非決定論的）」と定義しています。
            </div>
          </div>
        )}

        {activeTab === "table" && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300 leading-relaxed">
              レポート v5 第4章「総合比較表」の9項目対比です。
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060b14]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/60">
                    <th className="py-3 px-4 font-extrabold text-slate-200 whitespace-nowrap">
                      比較項目
                    </th>
                    <th className="py-3 px-4 font-extrabold text-cyan-300">
                      Palantir（AIP / Ontology）
                    </th>
                    <th className="py-3 px-4 font-extrabold text-emerald-300">
                      Sakana Aquarium（Workflow as YAML）
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {CHAPTER4_COMPREHENSIVE_TABLE.map((row) => (
                    <tr key={row.item} className="hover:bg-slate-900/40">
                      <td className="py-3.5 px-4 font-extrabold text-white whitespace-nowrap align-top">
                        {row.item}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 leading-relaxed align-top">
                        {row.palantir}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 leading-relaxed align-top">
                        {row.sakana}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "code" && (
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
        )}
      </div>
    </dialog>
  );
}
