import { NextResponse, type NextRequest } from "next/server";
import {
  buildChangeAnalysisPrompt,
  buildExtractEmailPrompt,
  buildFinanceAdvisorPrompt,
  SAMPLE_SUPPLIER_EMAIL,
  type ChangeScenarioId,
  type FinanceDomainId,
} from "@/data/comparisonScenario";
import {
  DEMO_AUTH_COOKIE_NAME,
  getConfiguredDemoPassword,
  verifyDemoAuthToken,
} from "@/lib/demoAuth";
import {
  generateAiText,
  getAiRuntimeConfig,
  type AiProviderId,
} from "@/lib/aiProvider";

interface RequestPayload {
  action?: "ping" | "extract_email" | "analyze_change" | "finance_advisor";
  provider?: AiProviderId;
  emailText?: string;
  scenarioId?: ChangeScenarioId;
  domainId?: FinanceDomainId;
}

function parseProvider(raw: unknown): AiProviderId | undefined {
  if (raw === "gemini" || raw === "sarashina" || raw === "openai-compatible") {
    return raw;
  }
  return undefined;
}

async function isAuthorizedRequest(request: NextRequest): Promise<boolean> {
  const expectedPassword = getConfiguredDemoPassword();
  if (!expectedPassword) return true;
  const token = request.cookies.get(DEMO_AUTH_COOKIE_NAME)?.value;
  return verifyDemoAuthToken(token, expectedPassword);
}

export async function GET(request: NextRequest) {
  if (!(await isAuthorizedRequest(request))) {
    return NextResponse.json(
      { ok: false, error: "閲覧パスワードの認証が必要です。" },
      { status: 401 },
    );
  }
  const defaultCfg = getAiRuntimeConfig();
  const geminiCfg = getAiRuntimeConfig("gemini");
  const sarashinaCfg = getAiRuntimeConfig("sarashina");

  return NextResponse.json({
    ok: true,
    provider: defaultCfg.provider,
    model: defaultCfg.modelId,
    configured: defaultCfg.configured,
    providers: {
      gemini: {
        configured: geminiCfg.configured,
        model: geminiCfg.modelId,
      },
      sarashina: {
        configured: sarashinaCfg.configured,
        model: sarashinaCfg.modelId,
      },
    },
  });
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorizedRequest(request))) {
    return NextResponse.json(
      { ok: false, error: "閲覧パスワードの認証が必要です。" },
      { status: 401 },
    );
  }

  let body: RequestPayload = {};
  try {
    body = (await request.json()) as RequestPayload;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "リクエストJSONの解析に失敗しました。",
      },
      { status: 400 },
    );
  }

  const config = getAiRuntimeConfig(parseProvider(body.provider));
  if (!config.configured) {
    return NextResponse.json(
      {
        ok: false,
        provider: config.provider,
        model: config.modelId,
        error:
          config.missingReason ??
          "外部AIの環境変数が設定されていません（ローカルモックへ切り替えてお試しください）。",
      },
      { status: 500 },
    );
  }

  const action = body.action ?? "ping";

  if (action === "ping") {
    const start = Date.now();
    try {
      const reply = await generateAiText({
        config,
        prompt: "接続テストです。「OK」とだけ短く返答してください。",
        maxCompletionTokens: 256,
      });
      return NextResponse.json({
        ok: true,
        provider: config.provider,
        model: config.modelId,
        latencyMs: Date.now() - start,
        reply: reply || "OK",
        checkedAt: new Date().toISOString(),
      });
    } catch (error) {
      return NextResponse.json(
        {
          ok: false,
          provider: config.provider,
          model: config.modelId,
          error:
            error instanceof Error
              ? error.message
              : "外部AIとの接続テストに失敗しました。",
        },
        { status: 502 },
      );
    }
  }

  if (action === "extract_email") {
    const emailText =
      typeof body.emailText === "string" && body.emailText.trim()
        ? body.emailText.trim()
        : SAMPLE_SUPPLIER_EMAIL;
    const start = Date.now();
    try {
      const raw = await generateAiText({
        config,
        prompt: buildExtractEmailPrompt(emailText),
        maxCompletionTokens: 4000,
      });
      const cleaned = raw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      const jsonText = cleaned.match(/\{[\s\S]*\}/)?.[0] ?? cleaned;
      const parsed = JSON.parse(jsonText) as Record<string, unknown>;
      return NextResponse.json({
        ok: true,
        provider: config.provider,
        model: config.modelId,
        latencyMs: Date.now() - start,
        extracted: parsed,
      });
    } catch (error) {
      return NextResponse.json(
        {
          ok: false,
          provider: config.provider,
          model: config.modelId,
          error:
            error instanceof Error
              ? error.message
              : "メール抽出の外部AI呼び出しに失敗しました。",
        },
        { status: 502 },
      );
    }
  }

  if (action === "analyze_change") {
    const scenarioId: ChangeScenarioId =
      body.scenarioId === "change_b_governance"
        ? "change_b_governance"
        : "change_a_supply_chain";
    const start = Date.now();
    try {
      const summary = await generateAiText({
        config,
        prompt: buildChangeAnalysisPrompt(scenarioId),
        maxCompletionTokens: 3000,
      });
      return NextResponse.json({
        ok: true,
        provider: config.provider,
        model: config.modelId,
        latencyMs: Date.now() - start,
        summary,
      });
    } catch (error) {
      return NextResponse.json(
        {
          ok: false,
          provider: config.provider,
          model: config.modelId,
          error:
            error instanceof Error
              ? error.message
              : "変化耐性分析の外部AI呼び出しに失敗しました。",
        },
        { status: 502 },
      );
    }
  }

  if (action === "finance_advisor") {
    const domainId: FinanceDomainId =
      body.domainId === "pas_rdbms" || body.domainId === "fraud_palantir"
        ? body.domainId
        : "underwriting_sakana";
    const start = Date.now();
    try {
      const advice = await generateAiText({
        config,
        prompt: buildFinanceAdvisorPrompt(domainId),
        maxCompletionTokens: 3000,
      });
      return NextResponse.json({
        ok: true,
        provider: config.provider,
        model: config.modelId,
        latencyMs: Date.now() - start,
        advice,
      });
    } catch (error) {
      return NextResponse.json(
        {
          ok: false,
          provider: config.provider,
          model: config.modelId,
          error:
            error instanceof Error
              ? error.message
              : "設計アドバイスの外部AI呼び出しに失敗しました。",
        },
        { status: 502 },
      );
    }
  }

  return NextResponse.json(
    { ok: false, error: `未対応のアクションです: ${action}` },
    { status: 400 },
  );
}
