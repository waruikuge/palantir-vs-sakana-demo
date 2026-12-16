export type ActTabId = "act0" | "act1" | "act2" | "act3" | "act4";

export type LlmModelChoice = "gemini-3.5-flash-lite" | "sarashina3-mini" | "commercial-llm";

export type ChangeScenarioId = "change_a_supply_chain" | "change_b_governance";

export type FinanceDomainId = "pas_rdbms" | "underwriting_sakana" | "fraud_palantir";

export interface Act0ModelProfile {
  id: LlmModelChoice;
  label: string;
  providerLabel: string;
  nakedBehavior: {
    steps: Array<{
      title: string;
      status: "warning" | "danger";
      detail: string;
      payload: string;
    }>;
    summary: string;
  };
  harnessBehavior: {
    steps: Array<{
      layer: "ハーネス層" | "AIモデル層" | "人間の承認";
      title: string;
      status: "ok" | "gate";
      detail: string;
      payload: string;
    }>;
    summary: string;
  };
}

export const ACT0_MODEL_PROFILES: Record<LlmModelChoice, Act0ModelProfile> = {
  "gemini-3.5-flash-lite": {
    id: "gemini-3.5-flash-lite",
    label: "Gemini 3.5 Flash Lite",
    providerLabel: "Google Gemini API",
    nakedBehavior: {
      steps: [
        {
          title: "非定型メールの解釈（制約スキーマなし）",
          status: "warning",
          detail: "納期変更メールを読み「9/25へ変更妥当」と自由文で判断。契約条項の引用なし。",
          payload: "判断: 納期を2026-09-25に延期して問題ありません。",
        },
        {
          title: "権限・承認なしで基幹ERPを直接更新",
          status: "danger",
          detail: "直接APIを実行してしまい、生産計画（9/22開始）との衝突や購買部長承認を素通り。",
          payload: "POST /erp/po/PO-2026-089 { due_date: '2026-09-25' } → 200 OK (事故)",
        },
        {
          title: "監査不能・再現性なし",
          status: "danger",
          detail: "なぜその日付を許可したのか、根拠条項も承認記録も台帳に残らない。",
          payload: "audit_log: null / approval_id: null",
        },
      ],
      summary: "モデルが直接更新権限を持つと、確率的推論の揺らぎがそのまま業務事故になる。",
    },
    harnessBehavior: {
      steps: [
        {
          layer: "ハーネス層",
          title: "1. コンテキスト・制約・出力型を供給",
          status: "ok",
          detail: "オントロジーから契約条件・生産計画開始日(9/22)・JSON SchemaをLLMへ渡す。",
          payload: "schema: { proposed_date, reason_quote, rule_check, api_payload }",
        },
        {
          layer: "AIモデル層",
          title: "2. 推論・原文引用付きJSON生成のみ担当",
          status: "ok",
          detail: "Gemini 3.5 Flash Lite が原文引用付きで構造化出力を返却（直接更新権限はゼロ）。",
          payload: "reason_quote: '設備メンテナンスの影響により...9月25日へ変更'",
        },
        {
          layer: "ハーネス層",
          title: "3. 決定論検証 ＆ 承認ゲートで一時停止",
          status: "gate",
          detail: "型検証＋制約違反（生産計画9/22超過）をプログラムで検知し、購買部長承認待ちで停止。",
          payload: "GATE_PAUSED: role=Procurement_Manager required / conflict=ProductionPlan(09-22)",
        },
        {
          layer: "人間の承認",
          title: "4. 人間の承認後に外部API実行＆監査記録",
          status: "ok",
          detail: "承認ボタン押下で初めて基幹更新APIを実行し、モデル名・根拠・承認者を記録。",
          payload: "AuditLog: { model: 'gemini-3.5-flash-lite', approver: '購買部長', status: 'committed' }",
        },
      ],
      summary: "モデルを差し替えても、決定論ハーネス層が承認ゲートと監査性を100%担保する。",
    },
  },
  "sarashina3-mini": {
    id: "sarashina3-mini",
    label: "Sarashina 3.2 Mini Thinking (国産LLM)",
    providerLabel: "SB Intuitions (OpenAI互換)",
    nakedBehavior: {
      steps: [
        {
          title: "文脈解釈の揺らぎ（モデル変更の影響）",
          status: "warning",
          detail: "モデルが変わると出力フォーマットや「慎重さ」が変化し、昨日は通った形式が崩れる。",
          payload: "出力: 『お手数ですが9月25日頃への変更をご検討ください』（JSON不整合）",
        },
        {
          title: "承認ゲート不在による無断実行リスク",
          status: "danger",
          detail: "プロンプト指示だけの「必ず承認を得よ」をモデルが省略し、そのままAPIを叩く。",
          payload: "POST /erp/po/PO-2026-089 { due_date: '2026-09-25' } → 承認スキップ",
        },
        {
          title: "ガバナンスの再構築が必要に",
          status: "danger",
          detail: "モデルを切り替えるたびにプロンプト微調整と出力パース修正に追われる。",
          payload: "Error: Unexpected token in prompt output",
        },
      ],
      summary: "プロンプト頼みの統制は、LLMの世代交代や国産LLMへの切替のたびに崩壊する。",
    },
    harnessBehavior: {
      steps: [
        {
          layer: "ハーネス層",
          title: "1. 同一のオントロジー文脈・JSON Schemaを供給",
          status: "ok",
          detail: "モデルを Sarashina 3.2 Mini Thinking へ切り替えても、ハーネス側の入力仕様・制約は1行も不変。",
          payload: "schema: { proposed_date, reason_quote, rule_check, api_payload }",
        },
        {
          layer: "AIモデル層",
          title: "2. 日本語商習慣・メール文脈の推論を実行",
          status: "ok",
          detail: "Sarashina 3.2 Mini Thinking が日本語メールから事実と理由を抽出し、指定JSONで返却。",
          payload: "reason_quote: '設備メンテナンスの影響により...9月25日へ変更'",
        },
        {
          layer: "ハーネス層",
          title: "3. 決定論ゲートが同一基準で検証・一時停止",
          status: "gate",
          detail: "モデルの種類に関わらず、ハーネスが型検証・権限・生産計画衝突を機械的に強制。",
          payload: "GATE_PAUSED: role=Procurement_Manager required / conflict=ProductionPlan(09-22)",
        },
        {
          layer: "人間の承認",
          title: "4. 承認後に基幹更新＆モデル切替ログ保存",
          status: "ok",
          detail: "同じ承認フロー・同じ監査フォーマットで業務完遂。ガバナンスの再設計ゼロ。",
          payload: "AuditLog: { model: 'sarashina3.2-mini-thinking', approver: '購買部長', status: 'committed' }",
        },
      ],
      summary: "国産LLMへ切り替えても、ハーネス層が同一の業務統制と監査品質を維持する。",
    },
  },
  "commercial-llm": {
    id: "commercial-llm",
    label: "他社商用LLM (GPT / Claude等)",
    providerLabel: "OpenAI互換 / マルチモデル併用",
    nakedBehavior: {
      steps: [
        {
          title: "過剰な自律判断・推測の混入",
          status: "warning",
          detail: "メールに書かれていない「代替部品の手配見込み」を善意で推測・補完してしまう。",
          payload: "推測出力: 『代替部品は翌週火曜までに手配可能と見込まれます』",
        },
        {
          title: "権限外ツール呼び出し",
          status: "danger",
          detail: "納期変更と合わせて別ベンダーへの仮発注まで自律実行し、二重発注が発生。",
          payload: "CALL create_backup_order() → 二重発注リスク発生",
        },
        {
          title: "責任の所在が曖昧に",
          status: "danger",
          detail: "どのモデルがどの根拠で実行したか追跡できず、内部統制監査で指摘を受ける。",
          payload: "compliance_status: FAILED",
        },
      ],
      summary: "高性能なLLMほど「良かれと思った勝手な補完・自律実行」のリスクが高まる。",
    },
    harnessBehavior: {
      steps: [
        {
          layer: "ハーネス層",
          title: "1. 用途別モデルルーティング＋同一制約供給",
          status: "ok",
          detail: "推論担当モデルを切り替えても、オントロジー制約と権限定義はハーネスが握る。",
          payload: "schema: { proposed_date, reason_quote, rule_check, api_payload }",
        },
        {
          layer: "AIモデル層",
          title: "2. 推測禁止ルール下で構造化パラメータ生成",
          status: "ok",
          detail: "不確かな項目は推測せず missing_info として明示し、JSON Schema準拠で返却。",
          payload: "missing_info: ['代替部品の用意は現時点で未定']",
        },
        {
          layer: "ハーネス層",
          title: "3. 決定論ゲートで権限・制約違反を完全ブロック",
          status: "gate",
          detail: "仮にモデルが権限外ツールを提案しても、ハーネスが実行直前に遮断し承認ゲートへ。",
          payload: "GATE_PAUSED: role=Procurement_Manager required / conflict=ProductionPlan(09-22)",
        },
        {
          layer: "人間の承認",
          title: "4. 人間の最終決裁で安全に業務確定",
          status: "ok",
          detail: "モデルは推論部品に徹し、責任の所在は常に人間と決定論ハーネスが保持する。",
          payload: "AuditLog: { model: 'commercial-llm', approver: '購買部長', status: 'committed' }",
        },
      ],
      summary: "どの商用LLMを併用しても、モデル独立性により組織のガバナンスは一切揺らがない。",
    },
  },
};

export interface EmailExtractionResult {
  supplier_name: string;
  order_id: string;
  original_due_date: string;
  proposed_due_date: string;
  delay_days: number;
  reason_quote: string;
  missing_info_flagged: string[];
  recommended_next_step: string;
}

export const SAMPLE_SUPPLIER_EMAIL = `件名：【重要】発注番号 PO-2026-089 納期変更のお願い（東洋精密部品）
宛先：第一製造部 購買ご担当者様

いつも大変お世話になっております。東洋精密部品株式会社の佐藤です。
標記の件、9月18日（金）納品予定の「精密ベアリングB型（PO-2026-089）」につきまして、
弊社第2ラインの緊急設備メンテナンスの影響により、納品を【9月25日（金）】へ変更させていただきたく存じます。
なお、代替部品の他拠点からの手配可否につきましては、現時点で未定となっております。
生産計画に影響が及ぶ場合は至急ご連絡いただけますと幸いです。`;

export const MOCK_EXTRACTED_EMAIL_JSON: EmailExtractionResult = {
  supplier_name: "東洋精密部品株式会社",
  order_id: "PO-2026-089",
  original_due_date: "2026-09-18",
  proposed_due_date: "2026-09-25",
  delay_days: 7,
  reason_quote:
    "弊社第2ラインの緊急設備メンテナンスの影響により、納品を【9月25日（金）】へ変更させていただきたく存じます。",
  missing_info_flagged: [
    "代替部品の他拠点からの手配可否（原文：現時点で未定）",
    "遅延に伴う違約金・契約第12条免責事由の該当有無（メール記載なし・契約DB要照合）",
  ],
  recommended_next_step:
    "推測による補完を行わず、PO-2026-089 の取引先契約条項および生産計画開始日を決定論オントロジーで照合し、購買部長承認ゲートへ回付する。",
};

export const PALANTIR_CODE_SNIPPET = `ObjectType: PurchaseOrder
  Properties: order_id, due_date, status, amount
  Links:
    - belongsTo -> Supplier
    - hasReply  -> SupplierReply
    - impacts   -> ProductionPlan
  Actions:
    - approveDelayAndReschedule(new_date, reason):
        Precondition:
          user.role == 'Procurement_Manager'
          AND new_date < ProductionPlan.start_date
        SideEffect:
          1. PurchaseOrder.due_date = new_date
          2. ProductionPlan.recalculate()
          3. AuditLog.record()`;

export const SAKANA_CODE_SNIPPET = `# Ontology層（既存DB・構造化済み契約規定への意味マッピング）
# Entities: SupplierReply, Supplier（既存マスタ＋契約規定文書）
# Relation: SupplierReply.supplier_id == Supplier.id

# Workflow as YAML層（手順・承認・外部関数実行の宣言的定義）
workflow: handle_supplier_delay
inputs:
  - reply: SupplierReply
  - supplier: Supplier

steps:
  - id: fetch_context
    type: ontology_query
    targets: [reply, supplier.contract_rules]

  - id: ai_decision
    type: llm
    input: "{{ fetch_context.output }}"
    instruction: "契約条項に基づき納期変更可否、根拠条項、更新パラメータを生成せよ"
    output_schema:
      action_plan: string
      rule_reference: string
      api_payload: object

  - id: human_approval
    type: approval_gate
    reviewer_role: Procurement_Manager
    display: "{{ ai_decision.output }}"

  - id: execute_erp_update
    type: function_call
    when: "{{ human_approval.status == 'approved' }}"
    function: erp_api.update_delivery_date
    args: "{{ ai_decision.output.api_payload }}"`;

export interface ChangeStepComparison {
  stepNumber: number;
  title: string;
  subtitle: string;
  palantir: {
    statusLabel: string;
    tone: "emerald" | "amber" | "rose";
    actionLog: string;
    detail: string;
    codeHighlight: string;
    effortScore: number; // 1-100 (低いほど低コスト/迅速)
  };
  sakana: {
    statusLabel: string;
    tone: "emerald" | "amber" | "rose";
    actionLog: string;
    detail: string;
    codeHighlight: string;
    effortScore: number;
  };
}

export interface ChangeScenarioData {
  id: ChangeScenarioId;
  badge: string;
  title: string;
  triggerEvent: string;
  winner: "palantir" | "sakana";
  winnerLabel: string;
  keyTakeaway: string;
  steps: ChangeStepComparison[];
  mockAiSummary: string;
}

export const CHANGE_SCENARIOS: Record<ChangeScenarioId, ChangeScenarioData> = {
  change_a_supply_chain: {
    id: "change_a_supply_chain",
    badge: "変化A：物理状態・リソースの連鎖変動",
    title: "工場ライン停止 → 代替工場振替＆生産計画再計算",
    triggerEvent:
      "突発事象：九州第1工場の塗装ラインが設備故障で7日間停止。関連する部品発注12件・顧客納期4件への波及影響を洗い出し、代替の第2工場へ振り替えたい。",
    winner: "palantir",
    winnerLabel: "Palantir 型が優位（コード改修ゼロで動的再計画）",
    keyTakeaway:
      "物理状態やリソースのトポロジーが変わった際、双方向グラフ（Link Type）と What-if 仮想実行を持つ Palantir 型はインスタンス更新のみで代替計画を自動生成できる。",
    steps: [
      {
        stepNumber: 1,
        title: "影響範囲の特定（グラフ走査 vs 固定クエリ）",
        subtitle: "第1工場の停止がどの発注・製品・顧客納期に波及するか特定する",
        palantir: {
          statusLabel: "自律ホップ探索で即座に全波及を検出",
          tone: "emerald",
          actionLog: "GraphTraversal: Factory(1) <-produces- Line <-impacts- PO[12] -> ProductionPlan[4]",
          detail:
            "双方向 Link Type を AI が多段階（4ホップ）で走査し、第1工場に紐づく発注12件・影響生産計画4件をコード変更なしで自動抽出。",
          codeHighlight: "Links: Factory <-> ProductionPlan <-> PurchaseOrder <-> CustomerOrder",
          effortScore: 15,
        },
        sakana: {
          statusLabel: "事前定義外の関連は追えず、クエリ追加が必要",
          tone: "amber",
          actionLog: "ontology_query: targets=[reply, supplier] ※工場→顧客納期の多段リンク未定義",
          detail:
            "1業務（納期遅延メール処理）に閉じた局所的参照しか持たないため、工場停止→別ライン→顧客納期への多段階波及を辿るには新規SQLビューとYAML追加が必要。",
          codeHighlight: "targets: [reply, supplier.contract_rules] # 多段グラフ走査なし",
          effortScore: 65,
        },
      },
      {
        stepNumber: 2,
        title: "代替ルートの探索とシミュレーション",
        subtitle: "第2工場への振替可否と納期・コスト影響を事前検証する",
        palantir: {
          statusLabel: "ブランチ機能で What-if 仮想実行を完了",
          tone: "emerald",
          actionLog: "Branch(sim-01): reroute(Factory-2) -> 納期遅延を7日→2日に圧縮可能と算出",
          detail:
            "本番データを汚さずオントロジーの仮想ブランチ上で Action を試験実行し、第2工場の稼働余力・輸送リードタイムを含めた最適振替案を生成。",
          codeHighlight: "What-if Simulation: ProductionPlan.recalculate() on Sandbox Branch",
          effortScore: 20,
        },
        sakana: {
          statusLabel: "仮想実行基盤がなく、固定手順から逸脱不可",
          tone: "rose",
          actionLog: "Blocked: handle_supplier_delay.yaml に工場振替 Action/分岐が未定義",
          detail:
            "YAMLは手順を明示固定する設計のため、複数工場間のリソース再配分や組み合わせ探索を動的にシミュレーションする機構を持たない。",
          codeHighlight: "steps: [fetch_context -> ai_decision -> human_approval -> update_date]",
          effortScore: 80,
        },
      },
      {
        stepNumber: 3,
        title: "連鎖更新トランザクションの実行",
        subtitle: "発注先・生産計画・出荷予定を一括整合させる",
        palantir: {
          statusLabel: "Action カプセル化により一括整合更新",
          tone: "emerald",
          actionLog: "Action: rerouteAndReschedule() -> PO更新 + 生産計画再計算 + 監査ログ同時確定",
          detail:
            "人間の承認後、オブジェクトにカプセル化された Action が複数オブジェクトへの連鎖更新をトランザクションとして一括実行。",
          codeHighlight: "SideEffect: [PO.update(), ProductionPlan.recalculate(), AuditLog.record()]",
          effortScore: 20,
        },
        sakana: {
          statusLabel: "複数の単機能APIとYAMLを個別に新規作成",
          tone: "rose",
          actionLog: "DevRequired: 工場振替用APIラッパー・新YAML・調整画面の追加開発が必要",
          detail:
            "既存の単機能関数（納期日更新のみ）では足りず、生産計画システム側のAPI接続と新YAMLの設計・テスト工数が発生。",
          codeHighlight: "function: erp_api.update_delivery_date # 連鎖更新ロジックなし",
          effortScore: 85,
        },
      },
      {
        stepNumber: 4,
        title: "変化Aの総合評価",
        subtitle: "物理状態・リソースの高頻度変化に対する耐性比較",
        palantir: {
          statusLabel: "勝者：スキーマ改修ゼロ・数分で再計画",
          tone: "emerald",
          actionLog: "結果: インスタンス値（工場稼働=停止）の更新のみで全計画が追従",
          detail:
            "サプライチェーン障害・軍事作戦・災害対応など「物理状態が連鎖的に変わる領域」では、Palantir の統合グラフ＋What-if が圧倒的に優位。",
          codeHighlight: "改修箇所: 0行（データ状態更新のみ）",
          effortScore: 15,
        },
        sakana: {
          statusLabel: "劣位：構造外の変化にコード/YAML追記が必要",
          tone: "amber",
          actionLog: "結果: 想定外トポロジー変化への追従に開発・テストリードタイムが発生",
          detail:
            "固定シーケンスの強みである「手順の明確さ」が、手順そのものを組み替える必要がある連鎖障害時には制約となる。",
          codeHighlight: "改修箇所: 新規SQLビュー + 新規YAML + API関数追加",
          effortScore: 80,
        },
      },
    ],
    mockAiSummary: `【変化A：アーキテクチャ耐性分析レポート】
・優位なアーキテクチャ：Palantir（AIP / Ontology）
・決定的な差：九州第1工場の停止という物理トポロジー変化に対し、Palantir は双方向グラフ（Link Type）を多段階走査して影響する発注12件・生産計画4件を即座に特定し、仮想ブランチ上の What-if シミュレーションで第2工場への最適振替案をコード改修ゼロで導出しました。
・実務上の示唆：リソース配分や多段階の連鎖影響を伴う領域では、初期構築コストを払ってでも統合グラフ＋Action カプセル化を採用する価値があります。`,
  },
  change_b_governance: {
    id: "change_b_governance",
    badge: "変化B：承認ルート・ガバナンス規定の変更",
    title: "2段階承認の緊急追加 ＋ 新設コンプラ規定テーブル参照",
    triggerEvent:
      "ガバナンス変更：内部監査の指摘を受け、明日から「影響額100万円以上の納期遅延は①購買部長＋②コンプライアンス室の2段階承認」を必須化し、新設の『下請法チェック規定テーブル』の照合を追加したい。",
    winner: "sakana",
    winnerLabel: "Sakana Aquarium 型が優位（YAML数行の変更のみで即反映）",
    keyTakeaway:
      "承認ルート・決裁権限・参照規定の変更において、データ層から手続きを分離した Sakana 型は、基幹やオブジェクトを触らず YAML の差分更新・Gitレビューのみで即座に対応できる。",
    steps: [
      {
        stepNumber: 1,
        title: "新規規定データの参照追加",
        subtitle: "新設された「下請法チェック規定テーブル」を判断材料へ組み込む",
        palantir: {
          statusLabel: "データ統合パイプライン＋スキーマ更新が必要",
          tone: "amber",
          actionLog: "PipelineUpdate: 新規定テーブルのIngest設定 + ObjectType/Link定義の拡張",
          detail:
            "統合基盤へ新規テーブルを取り込むコネクタ設定・スキーマ定義・対象オブジェクトへのリンク追加およびブランチテストが必要。",
          codeHighlight: "ObjectType拡張 + Pipeline取り込み設定 + Link定義変更",
          effortScore: 70,
        },
        sakana: {
          statusLabel: "薄い意味参照定義へ1行追加するだけ",
          tone: "emerald",
          actionLog: "Relation追加: SupplierReply -> compliance_rules_table (既存DBのまま直接参照)",
          detail:
            "既存DBを正本（SoR）のまま参照するためデータ複製パイプライン不要。意味参照定義と YAML の targets に1項目足すだけで完了。",
          codeHighlight: "targets: [reply, supplier.contract_rules, compliance_rules]",
          effortScore: 15,
        },
      },
      {
        stepNumber: 2,
        title: "2段階承認ゲート（決裁フロー）の追加",
        subtitle: "100万円以上の場合に「コンプライアンス室承認」を挿入する",
        palantir: {
          statusLabel: "Action権限ロジック＋専用UI(Workshop)の一体改修",
          tone: "rose",
          actionLog: "Modify: Action Precondition + 多段承認ステートマシン + Workshop画面改修",
          detail:
            "オブジェクト内部の Action 前提条件に承認段数を組み込み、さらに基盤上の専用承認UI（Workshop）の画面遷移・ボタン制御も一体で改修する必要がある。",
          codeHighlight: "Action Type改修 + 状態遷移プロパティ追加 + Workshop UI改修",
          effortScore: 80,
        },
        sakana: {
          statusLabel: "YAML に approval_gate ブロックを数行追記",
          tone: "emerald",
          actionLog: "YAML Diff: + id: compliance_approval (when: amount >= 1_000_000)",
          detail:
            "データ層・既存ERP連携ロジックを1行も触らず、YAML に 2つ目の approval_gate ステップを宣言的に追記するだけ。既存Slack/Teams通知へそのまま連携。",
          codeHighlight: "+ - id: compliance_approval\n+   type: approval_gate\n+   when: \"{{ reply.amount >= 1000000 }}\"\n+   reviewer_role: Compliance_Office",
          effortScore: 10,
        },
      },
      {
        stepNumber: 3,
        title: "変更内容のレビューと本番デプロイ",
        subtitle: "変更の妥当性を監査チームと確認してリリースする",
        palantir: {
          statusLabel: "複数コンポーネント横断のリグレッション検証",
          tone: "amber",
          actionLog: "Release: パイプライン + オントロジー + Action + UI の結合テスト実施",
          detail:
            "オブジェクト定義の変更が他業務・他アプリへ波及しないかを確認するため、横断的な影響確認とUIテストが必要。",
          codeHighlight: "ImpactScope: Shared Ontology & Workshop Apps",
          effortScore: 65,
        },
        sakana: {
          statusLabel: "Git Pull Request の差分だけで監査レビュー完了",
          tone: "emerald",
          actionLog: "Git PR: handle_supplier_delay.yaml (+6 lines) -> 自動スキーマ検証 -> Deploy",
          detail:
            "1業務＝1 YAML で他業務と疎結合なため他への波及ゼロ。Git の差分（+6行）そのものが人間可読な「手順変更の監査証跡」になる。",
          codeHighlight: "Git Diff: 1 file changed, 6 insertions(+) # 他業務影響ゼロ",
          effortScore: 10,
        },
      },
      {
        stepNumber: 4,
        title: "変化Bの総合評価",
        subtitle: "承認ルート・ガバナンス規定変更に対する耐性比較",
        palantir: {
          statusLabel: "劣位：オブジェクト・Action・UIの一体改修コスト",
          tone: "amber",
          actionLog: "結果: 強固な統合モデルゆえに、手続き・承認フロー変更の取り回しが重い",
          detail:
            "全社共通オブジェクトの統制は強い反面、頻繁な決裁ルール変更や局所的な承認段数追加では改修範囲が広がりやすい。",
          codeHighlight: "改修範囲: パイプライン + ObjectType + Action + 専用UI",
          effortScore: 72,
        },
        sakana: {
          statusLabel: "勝者：YAML数行の変更のみで即日本番反映",
          tone: "emerald",
          actionLog: "結果: データ層・既存DB無改修のまま、宣言的YAMLの差分適用で即時対応",
          detail:
            "金融審査・コンプライアンス照合・行政/バックオフィス決裁など「規程や承認ルートが変わる領域」では、Sakana 型が圧倒的に俊敏かつ高監査性。",
          codeHighlight: "改修範囲: YAML 6行追記のみ（Git管理・即日反映）",
          effortScore: 12,
        },
      },
    ],
    mockAiSummary: `【変化B：アーキテクチャ耐性分析レポート】
・優位なアーキテクチャ：Sakana Aquarium（Workflow as YAML）
・決定的な差：2段階承認の追加と新設規定テーブルの参照という「ガバナンス・手続きの変更」に対し、Sakana 型は既存DBやシステム連携ロジックを一切改修せず、1業務＝1つの YAML ファイルへ6行追記し Git でレビュー・デプロイするだけで即日対応を完了しました。
・実務上の示唆：法規制・社内規程・承認ルートが頻繁に更新される審査・バックオフィス業務では、手続きをデータから外出しする設計が保守性と説明責任を最大化します。`,
  },
};

export interface FinanceDomainCase {
  id: FinanceDomainId;
  tabLabel: string;
  domainName: string;
  recommendedArch: "RDBMS (SoR)" | "Sakana型 (Workflow as YAML)" | "Palantir型 (Digital Twin)";
  archTone: "slate" | "emerald" | "cyan";
  headline: string;
  axes: {
    unstructuredDocRatio: number; // 0-100
    graphTraversalDepth: number; // 0-100
    auditExplainability: number; // 0-100
  };
  whyThisArch: string;
  dataFlowSteps: Array<{
    step: string;
    role: string;
    detail: string;
  }>;
  industryExample: string;
  mockAdvisorNote: string;
}

export const FINANCE_DOMAIN_CASES: Record<FinanceDomainId, FinanceDomainCase> = {
  pas_rdbms: {
    id: "pas_rdbms",
    tabLabel: "① 契約管理・保全・数理",
    domainName: "契約管理・保全・責任準備金計算（PAS）",
    recommendedArch: "RDBMS (SoR)",
    archTone: "slate",
    headline: "オントロジー不要：100%決定論的な台帳・数理計算は従来型 RDBMS に任せる",
    axes: {
      unstructuredDocRatio: 10,
      graphTraversalDepth: 15,
      auditExplainability: 95,
    },
    whyThisArch:
      "数十年分の契約履歴、保険料計算、解約返戻金・責任準備金計算は厳格な ACID トランザクションと定型スキーマが主体の領域であり、オントロジーやLLMで置換する合理性がない。",
    dataFlowSteps: [
      {
        step: "1. 定型イベント入力",
        role: "契約者ポータル / 事務端末",
        detail: "住所変更・口座変更・払込処理など定型パラメータを受領。",
      },
      {
        step: "2. 決定論的数理・台帳更新",
        role: "既存基幹 RDBMS (PAS)",
        detail: "SQLトランザクションと確定済みアクチュアリー数理式で1円の狂いもなく更新。",
      },
      {
        step: "3. 外部AI層からの参照専用利用",
        role: "Read-only API / View",
        detail: "他領域（査定や不正検知）からは正本（SoR）として読み取り参照される。",
      },
    ],
    industryExample:
      "米国でも Guidewire / Duck Creek / 既存 PAS（Policy Administration System）等の RDBMS 基幹を置換せず温存する構成が標準。",
    mockAdvisorNote:
      "【設計アドバイス】契約保全・数理計算領域にオントロジーを持ち込むとレイテンシと整合性リスクが増すだけです。ここは RDBMS（SoR）を堅牢な土台として温存し、外部へは読み取り専用ビューと更新APIのみを公開する設計が最適です。",
  },
  underwriting_sakana: {
    id: "underwriting_sakana",
    tabLabel: "② 引受査定・通常支払査定",
    domainName: "新契約の引受査定・保険金/給付金の通常支払査定",
    recommendedArch: "Sakana型 (Workflow as YAML)",
    archTone: "emerald",
    headline: "生保の主戦場：非定型医療文書 × 発売時期別約款 × 厳格な承認ゲート",
    axes: {
      unstructuredDocRatio: 92,
      graphTraversalDepth: 35,
      auditExplainability: 98,
    },
    whyThisArch:
      "告知書・医師の診断書（APS）・健診結果等の非定型医療データを原文引用付きでJSON化し、発売時期ごとに異なる旧約款・引受基準マニュアルと突合。契約者や監督当局への説明責任が極めて重いため、YAMLで手順と査定医承認ゲートを明示固定する Sakana 型が最適。",
    dataFlowSteps: [
      {
        step: "1. 非定型文書の構造化抽出",
        role: "抽出専用LLM（推測禁止）",
        detail: "診断書(APS)・告知書・領収書から傷病名・手術日・投薬歴を原文引用付きJSONへ変換。",
      },
      {
        step: "2. 薄い参照レイヤーで突合",
        role: "Sakana型 Ontology Query",
        detail: "既存PASの契約台帳 × 発売時期別の旧約款 × 引受基準マニュアルをピンポイントで引き当て。",
      },
      {
        step: "3. 査定案・根拠生成",
        role: "判断LLM（スキーマ限定）",
        detail: "『標準体 / 特別条件 / 謝絶』の根拠条項付き案を生成（既存DBへの直接更新権限なし）。",
      },
      {
        step: "4. 査定医・支払担当の承認ゲート",
        role: "Approval Gate (Human-in-the-loop)",
        detail: "既往歴のある複雑案件（Impaired Risk）は必ず人間の承認を経て基幹PASへAPI書き戻し。",
      },
    ],
    industryExample:
      "米国NAIC AIガバナンス指針（29管轄区域で採用）準拠の外部レイヤー型査定、および日本のメガバンク法人融資審査（MUFG等）と同型の意思決定プロセス単位アプローチ。",
    mockAdvisorNote:
      "【設計アドバイス】生保の引受・支払査定では「なぜ特別条件・不支給となったか」の説明義務が法的要件です。AIに手順を自律探索させるのではなく、YAMLで『抽出→約款照合→人間承認→書き戻し』を固定し、Git管理された承認フローで監査証跡を残す Sakana 型が最も合理的です。",
  },
  fraud_palantir: {
    id: "fraud_palantir",
    tabLabel: "③ 組織的モラルリスク・ALM",
    domainName: "組織的保険金詐欺検知・AML・ALMポートフォリオ最適",
    recommendedArch: "Palantir型 (Digital Twin)",
    archTone: "cyan",
    headline: "グラフ走査・全体最適が価値を生む領域：デジタルツイン統合モデル",
    axes: {
      unstructuredDocRatio: 45,
      graphTraversalDepth: 96,
      auditExplainability: 85,
    },
    whyThisArch:
      "複数社契約・特定医療機関・紹介者・口座名義人の結託など「一見無関係なエンティティ間の隠れた多段階ネットワーク」を暴く組織的不正検知や、超長期負債と市場金利を連動させるALM・介護リアルデータ統合には、双方向グラフ走査と What-if 仮想実行を持つ Palantir 型が不可欠。",
    dataFlowSteps: [
      {
        step: "1. 複数システム横断の統合・名寄せ",
        role: "Palantir データパイプライン",
        detail: "契約・請求・代理店・医療機関・外部信用情報を正規化しデジタルツインへ統合。",
      },
      {
        step: "2. 多段階グラフ走査（ホップ探索）",
        role: "Link Type ネットワーク解析",
        detail: "請求者 ─ 同一住所 ─ 紹介者 ─ 特定クリニック ─ 過去不正案件 の5ホップ相関を自律探索。",
      },
      {
        step: "3. What-if シミュレーション",
        role: "ブランチ仮想実行 / ALM最適化",
        detail: "支払保留時のリスク集積や金利変動シナリオに対するポートフォリオ影響を事前計算。",
      },
      {
        step: "4. 調査チーム連携・統制Action",
        role: "Action Type + Workshop UI",
        detail: "特別調査班（SIU）へのエスカレーションと関連契約の一括フラグ更新を権限統制下で実行。",
      },
    ],
    industryExample:
      "グローバル投資銀行の AML/KYC（単一顧客ビュー）、AIG・Swiss Re のリスク集積管理、SOMPO（介護リアルデータ×損保統合）等の実践例。",
    mockAdvisorNote:
      "【設計アドバイス】不正検知やALMは単一案件の縦割り手順では捉えられません。全社一括ではなく『不正検知』『ALM』といった特定ポートフォリオにスコープを切った上で Palantir 型（統合グラフ＋What-if）を配置するのが米国AIG等でも実証された現実解です。",
  },
};

export interface AdoptionStepRow {
  step: number;
  title: string;
  palantirTask: string;
  sakanaTask: string;
  costNote: string;
}

export const ADOPTION_7_STEPS: AdoptionStepRow[] = [
  {
    step: 1,
    title: "対象範囲の選定",
    palantirTask: "業務領域・ポートフォリオ単位で全エンティティと制約を洗い出す",
    sakanaTask: "単一の意思決定プロセス（1業務）を切り出し、必要な入力・規定・更新APIを特定",
    costNote: "Palantirは領域設計が重く、Sakanaはスモールスタートが容易",
  },
  {
    step: 2,
    title: "既存基幹との接続準備",
    palantirTask: "ERP/CRM等へコネクタを設定し、定期バッチ/ストリーミングで統合基盤へデータ収集",
    sakanaTask: "既存DBの読み取り用ビュー/APIと、更新用の単機能API接続口を用意（複製・集約なし）",
    costNote: "どちらも既存基幹アプリの改修は原則不要",
  },
  {
    step: 3,
    title: "非定型文書の事前構造化",
    palantirTask: "規定・契約書PDFをLLM解析で適用条件・閾値へ正規化し、人間がレビュー確定",
    sakanaTask: "規定・約款PDFをLLM等で構造化知識データとして整備し、人間がレビュー確定",
    costNote: "事前構造化＋人間レビューの鉄則は両者共通",
  },
  {
    step: 4,
    title: "オントロジーの構築",
    palantirTask: "Object Type と多対多の双方向グラフ（Link Type）を統合基盤上に構築",
    sakanaTask: "既存DBの用語揺れを統一する薄い意味参照レイヤー（論理ビュー・結合条件）を定義",
    costNote: "デジタルツイン構築（Palantir） vs 薄い論理ビュー（Sakana）",
  },
  {
    step: 5,
    title: "操作・業務手順の実装",
    palantirTask: "オブジェクト内に Action Type（権限・前提条件・連鎖更新）をカプセル化実装",
    sakanaTask: "1業務＝1つの YAML に手順（参照→抽出→判断→人承認→API実行）を宣言的に記述",
    costNote: "Sakanaは初期投資を抑えやすいが、例外分岐を落とし込むYAML設計工数は相応に必要",
  },
  {
    step: 6,
    title: "AI組み込みと事前検証",
    palantirTask: "AIP Logic等でAction探索を設定し、ブランチ機能でWhat-if仮想実行を検証",
    sakanaTask: "推測禁止・原文引用付きJSON Schemaを定義し、過去実績データで静的・出力検証",
    costNote: "仮想実行シミュレーション（Palantir） vs スキーマ・閾値検証（Sakana）",
  },
  {
    step: 7,
    title: "UI構築・本番稼働・運用改修",
    palantirTask: "Workshop等で専用UIを基盤上開発。物理変化は自動追従、ルール変更は一体改修",
    sakanaTask: "既存Slack/Teams通知連携または専用画面を別途開発。承認変更はYAML差分のみで改修",
    costNote: "PalantirはUI一体提供、Sakanaは専用画面が必要なら別途フロント開発が必要",
  },
];

export function buildExtractEmailPrompt(emailText: string): string {
  return `あなたはエンタープライズ業務ハーネスの前段に配置された「非定型文書抽出専用AI」です。
以下の制約を厳守し、メール原文から事実のみをJSON形式で抽出してください。

【厳守ルール】
1. 推測・補完は絶対に行わないこと（メールに記載がない情報は missing_info_flagged へ明記）。
2. reason_quote には、メール原文の該当箇所を一字一句そのまま引用すること。
3. 以下のJSON形式のみを出力し、前後に説明文やMarkdownコードブロックを含めないこと。

【出力JSONスキーマ】
{
  "supplier_name": "string",
  "order_id": "string",
  "original_due_date": "YYYY-MM-DD",
  "proposed_due_date": "YYYY-MM-DD",
  "delay_days": number,
  "reason_quote": "原文からの直接引用",
  "missing_info_flagged": ["未記載・未定事項のリスト"],
  "recommended_next_step": "後段の決定論オントロジー/承認ゲートへの引き継ぎ方針"
}

【メール原文】
${emailText}`;
}

export function buildChangeAnalysisPrompt(scenarioId: ChangeScenarioId): string {
  const s = CHANGE_SCENARIOS[scenarioId];
  return `あなたはエンタープライズアーキテクトです。Palantir（AIP / Ontology）と Sakana Aquarium（Workflow as YAML）の比較レポートに基づき、以下の変化シナリオに対する両者の耐性差を簡潔に解説してください。

【シナリオ】${s.title}
【発生した変化】${s.triggerEvent}
【優位な側】${s.winnerLabel}

以下の3項目を箇条書きで合計220文字程度にまとめてください（日本語・敬体）。
- 【優位なアーキテクチャと技術的根拠】
- 【もう一方のボトルネック】
- 【実務での設計指針】`;
}

export function buildFinanceAdvisorPrompt(domainId: FinanceDomainId): string {
  const d = FINANCE_DOMAIN_CASES[domainId];
  return `あなたは金融・生命保険領域のシステムアーキテクトです。以下の業務領域に対して「${d.recommendedArch}」が最適解となる理由と設計上の注意点を、日本語で簡潔（200文字以内）にアドバイスしてください。

【業務領域】${d.domainName}
【3軸特性】非定型文書比率: ${d.axes.unstructuredDocRatio}% / グラフ走査深さ: ${d.axes.graphTraversalDepth}% / 承認・説明責任: ${d.axes.auditExplainability}%
【技術的根拠】${d.whyThisArch}`;
}

export interface ReportChapterLink {
  chapter: string;
  title: string;
  targetAct: ActTabId;
  targetActLabel: string;
  summary: string;
}

export const REPORT_CHAPTER_MAP: ReportChapterLink[] = [
  {
    chapter: "第1章",
    title: "エグゼクティブサマリー",
    targetAct: "act0",
    targetActLabel: "Act 0：導入（ハーネス分離）",
    summary:
      "共通のハーネス構造と、設計思想の3つの差異（データ配置・メソッド所在・LLM自律性と検証深度）の全体像。",
  },
  {
    chapter: "第2章（2.1〜2.3）",
    title: "共通技術原則・2層分離・制御モード",
    targetAct: "act0",
    targetActLabel: "Act 0：導入（ハーネス分離）",
    summary:
      "ハーネス層とAIモデル層の分離、データフロー、組み合わせ爆発回避とモードA（固定）/モードB（動的）の分岐。",
  },
  {
    chapter: "第2.4章",
    title: "非定型文書の処理方式",
    targetAct: "act1",
    targetActLabel: "Act 1：構造ラボ（納期遅延）",
    summary:
      "事前構造化と「抽出専用LLM（推測禁止・原文引用付きJSON）→ 決定論オントロジー」の2段階分離。",
  },
  {
    chapter: "第3章（3.1〜3.3）",
    title: "オブジェクト構造・関連・メソッドの具体的差異",
    targetAct: "act1",
    targetActLabel: "Act 1：構造ラボ（納期遅延）",
    summary:
      "納期遅延メールシナリオにおける Palantir（カプセル化）と Sakana（薄い参照層＋YAML外出し）の定義対比。",
  },
  {
    chapter: "第4章",
    title: "総合比較表（9項目）",
    targetAct: "act1",
    targetActLabel: "Act 1 / モーダル「第4章 総合比較表」",
    summary:
      "基本構造、データ配置、メソッド所在、UI構築、制御モード、検証方式、モデル独立性、導入コストの横断比較。",
  },
  {
    chapter: "第5章",
    title: "変化の種類に応じた優位性と適用領域の評価",
    targetAct: "act2",
    targetActLabel: "Act 2：変化耐性（メイン）",
    summary:
      "物理状態・リソース変動（Palantir優位）と承認ルート・規定変更（Sakana優位）のステップ比較シミュレーション。",
  },
  {
    chapter: "第6章（6.1〜6.3）",
    title: "金融・生命保険領域での多層分散適用分析",
    targetAct: "act3",
    targetActLabel: "Act 3：金融・生保 適材適所",
    summary:
      "RDBMS（保全）＋ Sakana型（引受/支払査定）＋ Palantir型（不正検知/ALM）の3層配置と国内外の最新動向。",
  },
  {
    chapter: "第7章",
    title: "導入作業における両者の違い（7ステップ）",
    targetAct: "act4",
    targetActLabel: "Act 4：まとめ＆導入7ステップ",
    summary:
      "Step 1（対象選定）〜 Step 7（UI構築・運用改修）までの具体作業と初期・運用コスト構造の対比。",
  },
];

export interface Chapter4ComparisonRow {
  item: string;
  palantir: string;
  sakana: string;
}

export const CHAPTER4_COMPREHENSIVE_TABLE: Chapter4ComparisonRow[] = [
  {
    item: "アーキテクチャの基本構造",
    palantir:
      "AIモデルから独立した統制基盤の上で、データ・関連・業務ルール・操作（Action）をオブジェクトというカプセル内に統合するモデル",
    sakana:
      "AIモデルから独立した統制基盤の上で、既存資産の上に薄い意味参照レイヤーを置き、手順・承認・外部実行をYAMLへ分離するモデル",
  },
  {
    item: "データの扱いと配置",
    palantir:
      "既存基幹システムからデータを収集・正規化し、基盤上の統合オブジェクト（デジタルツイン）へ集約して保持する",
    sakana:
      "既存DBを正本（SoR）としてそのままにし、用語統一や構造化済み規定を置く薄い参照レイヤーを設けて外部から参照・連携する",
  },
  {
    item: "メソッド（操作）の所在",
    palantir:
      "オブジェクト内部に Action Type として定義し、実行権限・前提条件・複数オブジェクトへの連鎖更新を内包させる",
    sakana:
      "オブジェクト側には操作を持たせず、外部のYAMLファイルに「参照 → AI判断 → 人の承認 → 外部API実行」の手続きとして記述する",
  },
  {
    item: "導入・設計の単位とUI構築",
    palantir:
      "業務領域やポートフォリオ単位でのオブジェクト・グラフモデル構築と、基盤上のツール（Workshop等）を用いた専用UIの一体開発",
    sakana:
      "意思決定プロセス単位（1業務＝1 YAML定義）での切り出しとGit管理。UIは持たないため既存通知連携または画面の新規開発で対応",
  },
  {
    item: "制御モードの主戦場と手順制御",
    palantir:
      "動的プランニング（モードB）が主戦場：許可された単機能Actionと制約モデルの枠内でLLMに手順を自律探索させる",
    sakana:
      "固定シーケンス（モードA）が主戦場：YAMLで手順・使用ツール・人の承認工程を明示的に固定し、LLMを値生成に限定する",
  },
  {
    item: "実行前の検証方式",
    palantir:
      "オントロジー上の制約モデルを用いた仮想実行（ブランチ作成によるWhat-ifシミュレーション）と前提条件チェック",
    sakana:
      "出力スキーマの型検証、規定の閾値チェック等の静的検証と、人の承認工程による確認",
  },
  {
    item: "組み合わせ爆発への対処",
    palantir:
      "単機能Actionの仕様・不変条件・承認条件のみを事前定義し、オントロジー制約内でLLMに組み合わせを探索させる",
    sakana:
      "単機能関数と承認・更新権限のみを事前定義し、個別の判断基準となる規定・制約データ（知識）はオントロジー側へ分離し動的参照",
  },
  {
    item: "AIモデルとの関係（ハーネス独立性）",
    palantir:
      "モデル非依存の統制基盤。外部の商用LLM（GPT、Claude、Gemini等）を用途別に切り替え・併用できる設計",
    sakana:
      "モデル非依存の統制基盤。外部LLMも接続可能としつつ、複数モデルの協調や組織固有知識への適応など自社モデル技術との連携設計も備える",
  },
  {
    item: "導入コストの構造",
    palantir:
      "既存基幹の改修は抑えつつも、データ統合パイプライン整備、グラフ・オブジェクト設計、専用UI構築による初期基盤構築コストが高い",
    sakana:
      "全社統合モデルを作らず単一業務のYAML定義から小さく始められる。ただし専用画面が必要な場合はフロント画面の開発コストが別途発生",
  },
];
