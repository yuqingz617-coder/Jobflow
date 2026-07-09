import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

/** GET /api/jobs/[id] — 获取单个岗位详情 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const { data: job, error } = await supabase
      .from("jobs")
      .select("*, stages(*), checklists(*), reviews(*)")
      .eq("id", id)
      .single();

    if (error) {
      return NextResponse.json({ error: "岗位不存在" }, { status: 404 });
    }

    // 基于实际阶段状态修正 current_stage 和 status
    const STAGE_ORDER = [
      "apply",
      "exam",
      "interview1",
      "interview2",
      "interview3",
      "offer",
    ];
    const jobStages = (job as Record<string, unknown>).stages as
      | Array<{ type: string; enabled: boolean; completed: boolean }>
      | undefined;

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
      (job as Record<string, unknown>).current_stage = lastCompleted;

      // 从阶段状态推导 status（手动设为 rejected 的保留）
      const currentStatus = (job as Record<string, unknown>).status as string;
      if (currentStatus !== "rejected") {
        (job as Record<string, unknown>).status = allEnabledDone ? "offer" : "pending";
      }
    }

    return NextResponse.json({ job });
  } catch (err) {
    console.error("API 错误:", err);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}

/** PATCH /api/jobs/[id] — 更新岗位阶段或状态 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const { data, error } = await supabase
      .from("jobs")
      .update(body)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: "更新失败" }, { status: 500 });
    }

    return NextResponse.json({ job: data });
  } catch (err) {
    console.error("API 错误:", err);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}

/** DELETE /api/jobs/[id] — 删除岗位 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 删除关联数据
    await supabase.from("stages").delete().eq("job_id", id);
    await supabase.from("checklists").delete().eq("job_id", id);
    await supabase.from("reviews").delete().eq("job_id", id);

    const { error } = await supabase.from("jobs").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: "删除失败" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("API 错误:", err);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
