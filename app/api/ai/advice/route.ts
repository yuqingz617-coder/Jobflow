import { NextRequest, NextResponse } from "next/server";
import { analyzeJobSearchDeep } from "@/lib/ai";
import type { JobSummary } from "@/lib/ai";

/** POST /api/ai/advice — 深度求职分析建议 */
export async function POST(request: NextRequest) {
  try {
    const { jobs, stats } = (await request.json()) as {
      jobs: JobSummary[];
      stats: Record<string, number>;
    };

    if (!jobs || jobs.length === 0) {
      return NextResponse.json(
        { error: "缺少岗位数据" },
        { status: 400 }
      );
    }

    const advice = await analyzeJobSearchDeep(jobs, {
      total: stats.total || 0,
      pending: stats.pending || 0,
      offer: stats.offer || 0,
      rejected: stats.rejected || 0,
      interviewRate: stats.interviewRate || 0,
      offerRate: stats.offerRate || 0,
      rejectRate: stats.rejectRate || 0,
      avgWaitDays: stats.avgWaitDays || 0,
    });

    return NextResponse.json({ advice });
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI 分析失败";
    console.error("求职分析失败:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
