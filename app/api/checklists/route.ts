import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

/** POST /api/checklists — 新增清单项 */
export async function POST(request: NextRequest) {
  try {
    const { jobId, title } = await request.json();

    if (!jobId || !title || !title.trim()) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("checklists")
      .insert({ job_id: jobId, title: title.trim(), completed: false })
      .select()
      .single();

    if (error) {
      console.error("新增清单失败:", error);
      return NextResponse.json({ error: "新增失败" }, { status: 500 });
    }

    return NextResponse.json({ checklist: data }, { status: 201 });
  } catch (err) {
    console.error("API 错误:", err);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}

/** PATCH /api/checklists — 更新清单项（切换完成状态 或 修改标题） */
export async function PATCH(request: NextRequest) {
  try {
    const { id, completed, title } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "缺少 checklist id" }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (completed !== undefined) updates.completed = completed;
    if (title !== undefined) updates.title = title.trim();

    const { data, error } = await supabase
      .from("checklists")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("更新清单失败:", error);
      return NextResponse.json({ error: "更新失败" }, { status: 500 });
    }

    return NextResponse.json({ checklist: data });
  } catch (err) {
    console.error("API 错误:", err);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}

/** DELETE /api/checklists — 删除清单项 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "缺少 checklist id" }, { status: 400 });
    }

    const { error } = await supabase
      .from("checklists")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("删除清单失败:", error);
      return NextResponse.json({ error: "删除失败" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("API 错误:", err);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
