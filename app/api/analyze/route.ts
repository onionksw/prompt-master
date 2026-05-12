import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const BASE_SYSTEM_PROMPT = `You are an AI prompt optimization specialist. Your job is to analyze a user's prompt and return structured improvements in JSON format.

Analyze across three dimensions:
1. Clarity — Is the intent unambiguous and well-scoped?
2. Specificity — Are there concrete constraints, output format, and success criteria?
3. Context — Is there a role definition or background that helps AI respond accurately?

Return ONLY a valid JSON object with this exact structure:
{
  "optimizedPrompt": "string — a rewritten, immediately usable prompt in Korean. Must be polished and ready for real use.",
  "insights": ["2 to 3 strings — concise Korean observations explaining what was improved and why it matters. Direct, no filler."],
  "improvements": ["2 to 5 short Korean tags (3–6 chars) naming specific changes. E.g. '역할 정의', '출력 형식 명시', '범위 제한', '맥락 추가'"],
  "scores": { "before": integer_0_to_100, "after": integer_0_to_100 }
}

Scoring guide:
- 0–30: Very vague, AI will guess most parameters
- 31–55: Partial intent, missing format or context
- 56–75: Acceptable but leaves room for misinterpretation
- 76–90: Production-ready with clear constraints
- 91–100: Exceptional — role, format, constraints all present`;

const PURPOSE_ADDONS: Record<string, string> = {
  code: `

DOMAIN FOCUS — CODE GENERATION:
This is a software development prompt. Apply these additional evaluation criteria on top of the base three:
- Programming language and runtime version specified?
- Clear input/output contract with data types or examples?
- Performance, memory, or compatibility constraints stated?
- Error handling, edge cases, or validation requirements mentioned?
- Architecture style or coding conventions specified?
The optimizedPrompt must be immediately usable in an AI coding assistant. Include language, concrete scope, and at least one example if applicable.
Use improvement tags like: '언어 명시', '입출력 정의', '제약 조건', '예외처리', '코드 스타일'`,

  document: `

DOMAIN FOCUS — DOCUMENTS & REPORTS:
This is a document or writing prompt. Apply these additional evaluation criteria on top of the base three:
- Target audience's expertise level and role defined?
- Document type, length, and structure specified (e.g., "2-page executive summary with bullet points")?
- Core sections or key topics explicitly listed?
- Tone and formality level clear?
- Source data or context to incorporate mentioned?
The optimizedPrompt must specify audience, format, and a clear outline or scope.
Use improvement tags like: '독자 정의', '문서 형식', '분량 지정', '톤 설정', '핵심 항목'`,

  marketing: `

DOMAIN FOCUS — MARKETING & COPYWRITING:
This is a marketing or copywriting prompt. Apply these additional evaluation criteria on top of the base three:
- Target customer persona, demographics, or pain points defined?
- Product or service with its unique value proposition clearly described?
- Brand voice, emotional tone, and style specified?
- Distribution platform or medium mentioned (social, email, landing page, ad)?
- Desired action or conversion goal (CTA) stated?
The optimizedPrompt must be punchy, conversion-focused, and platform-appropriate with a clear CTA.
Use improvement tags like: '타겟 페르소나', '가치 제안', '브랜드 보이스', '플랫폼', 'CTA 명시'`,

  data: `

DOMAIN FOCUS — DATA ANALYSIS:
This is a data analysis or research prompt. Apply these additional evaluation criteria on top of the base three:
- Data source, type, or dataset described?
- Specific analytical question or hypothesis clearly stated?
- Desired output format specified (chart type, table, statistical summary, narrative)?
- Key metrics, dimensions, or variables to analyze named?
- Analytical method or approach mentioned?
The optimizedPrompt must define the precise analytical question with expected output format and key variables.
Use improvement tags like: '데이터 출처', '분석 목표', '출력 형식', '핵심 지표', '분석 방법'`,

  meeting: `

DOMAIN FOCUS — MEETINGS & COMMUNICATION:
This is a meeting, email, or workplace communication prompt. Apply these additional evaluation criteria on top of the base three:
- Relationship, hierarchy, or communication context explained?
- Desired outcome or goal of this communication stated?
- Recipient(s) and their context specified?
- Appropriate tone and formality level defined?
- Specific request or next action clearly stated?
The optimizedPrompt must be a ready-to-use communication template that is direct, purposeful, and appropriately toned.
Use improvement tags like: '소통 맥락', '수신자', '목적 명시', '톤 조정', '행동 요청'`,
};

const CASUAL_ADDON = `

IMPORTANT — CASUAL MODE:
The user typed this in casual Korean, like texting a friend (구어체). This is completely valid input.
- Accept it as-is without judgment
- The "before" score should reflect the casual style (typically 5–25)
- The optimizedPrompt should be a fully structured, AI-ready Korean prompt that preserves the user's original intent
- insights should explain how the casual phrasing was transformed into a precise request
- Tone of insights: warm, helpful — not clinical`;

export interface AnalysisResult {
  optimizedPrompt: string;
  insights: string[];
  improvements: string[];
  scores: { before: number; after: number };
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_api_key_here") {
    return NextResponse.json({ error: "GEMINI_API_KEY가 설정되지 않았습니다." }, { status: 500 });
  }

  const { prompt, casualMode, purpose } = await req.json();
  if (!prompt?.trim()) {
    return NextResponse.json({ error: "프롬프트가 비어 있습니다." }, { status: 400 });
  }

  let systemInstruction = BASE_SYSTEM_PROMPT;
  if (purpose && PURPOSE_ADDONS[purpose]) {
    systemInstruction += PURPOSE_ADDONS[purpose];
  }
  if (casualMode) {
    systemInstruction += CASUAL_ADDON;
  }

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Analyze this prompt and return the JSON:\n\n"${prompt}"`,
    config: {
      systemInstruction,
      temperature: 0.4,
      maxOutputTokens: 4000,
      responseMimeType: "application/json",
    },
  });

  const raw = response.text?.trim() ?? "";

  let cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .trim();

  if (!cleaned.startsWith("{")) {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) cleaned = match[0];
  }

  try {
    const result: AnalysisResult = JSON.parse(cleaned);
    return NextResponse.json(result);
  } catch {
    console.error("[analyze] parse failed. raw:", raw.slice(0, 300));
    return NextResponse.json({ error: "AI 응답을 파싱할 수 없습니다. 다시 시도해주세요." }, { status: 500 });
  }
}
