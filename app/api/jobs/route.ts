import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

/** GET /api/jobs?userId=xxx — 获取用户所有岗位 */
export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    if (!userId) {
      return NextResponse.json({ error: "缺少 userId" }, { status: 400 });
    }

    const { data: jobs, error } = await supabase
      .from("jobs")
      .select("*, stages(*)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("查询岗位失败:", error);
      return NextResponse.json({ error: "查询失败" }, { status: 500 });
    }

    // 同时获取 checklist 数量
    const { data: checklists } = await supabase
      .from("checklists")
      .select("job_id, completed");

    // 为每个岗位附加 checklist 统计，并修正 current_stage 和 status
    const STAGE_ORDER = [
      "apply",
      "exam",
      "interview1",
      "interview2",
      "interview3",
      "offer",
    ];

    const jobsWithStats = (jobs || []).map((job) => {
      const jobChecklists = (checklists || []).filter(
        (c) => c.job_id === job.id
      );

      // 基于实际阶段状态计算 current_stage
      const jobStages = (job as Record<string, unknown>).stages as
        | Array<{ type: string; enabled: boolean; completed: boolean }>
        | undefined;
      let currentStage = (job as Record<string, unknown>).current_stage as string;
      let status = (job as Record<string, unknown>).status as string;

      if (jobStages && jobStages.length > 0) {
        let lastCompleted = "apply";
        let allEnabledDone = true;

        for (const t of STAGE_ORDER) {
          const s = jobStages.find((s) => s.type === t);
          if (s && s.enabled) {
            if (s.completed) {
              lastCompleted = t;
            } else {
              allEnabledDone = false;
              break;
            }
          }
        }
        currentStage = lastCompleted;

        // 从阶段状态推导 status（手动设为 rejected 的保留）
        if (status !== "rejected") {
          status = allEnabledDone ? "offer" : "pending";
        }
      }

      return {
        ...job,
        current_stage: currentStage,
        status,
        checklistTotal: jobChecklists.length,
        checklistDone: jobChecklists.filter((c) => c.completed).length,
      };
    });

    return NextResponse.json({ jobs: jobsWithStats });
  } catch (err) {
    console.error("API 错误:", err);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}

/** POST /api/jobs — 创建岗位 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, company, position, jd, applyDate, stages, checklists } = body;

    if (!userId || !company || !position) {
      return NextResponse.json(
        { error: "公司、岗位名称为必填项" },
        { status: 400 }
      );
    }

    // 创建岗位
    const { data: job, error: jobError } = await supabase
      .from("jobs")
      .insert({
        user_id: userId,
        company: company.trim(),
        position: position.trim(),
        jd: (jd || "").trim(),
        apply_date: applyDate || new Date().toISOString().slice(0, 10),
        status: "pending",
        current_stage: "apply",
      })
      .select()
      .single();

    if (jobError) {
      console.error("创建岗位失败:", jobError);
      return NextResponse.json({ error: "创建岗位失败" }, { status: 500 });
    }

    // 创建默认阶段
    const defaultStages = [
      "apply",
      "exam",
      "interview1",
      "interview2",
      "interview3",
      "offer",
    ];
    const stageInserts = defaultStages.map((type) => ({
      job_id: job.id,
      type,
      enabled: true,
      completed: false,
    }));

    await supabase.from("stages").insert(stageInserts);

    // 创建 Checklist（如果有的话，来自 AI 生成）
    if (checklists && checklists.length > 0) {
      const checklistInserts = checklists.map((title: string) => ({
        job_id: job.id,
        title,
        completed: false,
      }));
      await supabase.from("checklists").insert(checklistInserts);
    }

    return NextResponse.json({ job }, { status: 201 });
  } catch (err) {
    console.error("API 错误:", err);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
