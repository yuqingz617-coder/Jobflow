import { NextRequest, NextResponse } from "next/server";
import { analyzeJD } from "@/lib/ai";

/** POST /api/ai/analyze-jd — AI 解析 JD */
export async function POST(request: NextRequest) {
  try {
    const { jd } = await request.json();

    if (!jd || jd.trim().length === 0) {
      return NextResponse.json({ error: "JD 内容不能为空" }, { status: 400 });
    }

    const result = await analyzeJD(jd.trim());
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "AI 分析失败";
    console.error("JD 分析失败:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
