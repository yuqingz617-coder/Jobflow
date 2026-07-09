import { NextRequest, NextResponse } from "next/server";
import { generateChecklist } from "@/lib/ai";

/** POST /api/ai/checklist — AI 生成准备清单 */
export async function POST(request: NextRequest) {
  try {
    const { jd, analysis } = await request.json();

    if (!jd && !analysis) {
      return NextResponse.json(
        { error: "请提供 JD 或分析结果" },
        { status: 400 }
      );
    }

    const items = await generateChecklist(
      jd || "",
      analysis || ""
    );
    return NextResponse.json({ items });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "AI 生成失败";
    console.error("Checklist 生成失败:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
