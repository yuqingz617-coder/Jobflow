import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

/** PATCH /api/stages — 更新阶段状态 */
export async function PATCH(request: NextRequest) {
  try {
    const { stageId, jobId, type, completed, enabled } = await request.json();

    // 更新阶段
    const updates: Record<string, unknown> = {};
    if (completed !== undefined) {
      updates.completed = completed;
      updates.completed_at = completed ? new Date().toISOString() : null;
    }
    if (enabled !== undefined) updates.enabled = enabled;

    let result;
    if (stageId) {
      result = await supabase
        .from("stages")
        .update(updates)
        .eq("id", stageId)
        .select()
        .single();
    } else if (jobId && type) {
      result = await supabase
        .from("stages")
        .update(updates)
        .eq("job_id", jobId)
        .eq("type", type)
        .select()
        .single();
    } else {
      return NextResponse.json({ error: "参数不足" }, { status: 400 });
    }

    if (result.error) {
      return NextResponse.json({ error: "更新失败" }, { status: 500 });
    }

    // 同时更新 job 的 current_stage — 找到最后已完成的已启用阶段
    if (jobId) {
      const stageOrder = [
        "apply",
        "exam",
        "interview1",
        "interview2",
        "interview3",
        "offer",
      ];

      // 重新查询该岗位所有阶段
      const { data: allStages } = await supabase
        .from("stages")
        .select("type, enabled, completed")
        .eq("job_id", jobId);

      if (allStages && allStages.length > 0) {
        const stageMap = new Map(
          allStages.map((s) => [s.type, s])
        );

        // 按顺序找到最后一个已完成的已启用阶段
        let newStage: string = "apply";
        let lastCompleted = "apply";

        for (const t of stageOrder) {
          const s = stageMap.get(t);
          if (s && s.enabled) {
            if (s.completed) {
              lastCompleted = t;
            } else {
              break;
            }
          }
        }
        newStage = lastCompleted;

        // 检查是否所有已启用阶段都已完成
        const allEnabledDone = stageOrder.every((t) => {
          const s = stageMap.get(t);
          return !s || !s.enabled || s.completed;
        });

        // 获取当前 status，如果是手动设的 rejected 就保留
        const { data: jobData } = await supabase
          .from("jobs")
          .select("status")
          .eq("id", jobId)
          .single();

        const updateData: Record<string, string> = { current_stage: newStage };
        const currentStatus = (jobData as { status?: string } | null)?.status;
        if (currentStatus !== "rejected") {
          updateData.status = allEnabledDone ? "offer" : "pending";
        }

        await supabase.from("jobs").update(updateData).eq("id", jobId);
      }
    }

    return NextResponse.json({ stage: result.data });
  } catch (err) {
    console.error("API 错误:", err);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
