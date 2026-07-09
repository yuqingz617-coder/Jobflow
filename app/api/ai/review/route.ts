import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { reviewInterview } from "@/lib/ai";

/** POST /api/ai/review — AI 面试复盘 */
export async function POST(request: NextRequest) {
  try {
    const { jobId, stage, questions, answers, selfAssessment } =
      await request.json();

    if (!jobId || !stage) {
      return NextResponse.json(
        { error: "缺少岗位或阶段信息" },
        { status: 400 }
      );
    }

    // 调用 AI
    const result = await reviewInterview(
      stage,
      questions || "",
      answers || "",
      selfAssessment || ""
    );

    // 保存到数据库
    const { error: saveError } = await supabase.from("reviews").insert({
      job_id: jobId,
      stage,
      question: questions || "",
      answer: answers || "",
      ai_summary: JSON.stringify(result),
    });

    if (saveError) {
      console.error("保存复盘失败:", saveError);
    }

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI 复盘失败";
    console.error("复盘失败:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
