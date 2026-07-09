import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

/** POST /api/users — 昵称注册 */
export async function POST(request: NextRequest) {
  try {
    const { nickname } = await request.json();

    if (!nickname || nickname.trim().length === 0) {
      return NextResponse.json({ error: "昵称不能为空" }, { status: 400 });
    }

    if (nickname.trim().length > 20) {
      return NextResponse.json({ error: "昵称最多20个字符" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("users")
      .insert({ nickname: nickname.trim() })
      .select()
      .single();

    if (error) {
      console.error("创建用户失败:", error);
      return NextResponse.json({ error: "创建用户失败" }, { status: 500 });
    }

    return NextResponse.json({ user: data }, { status: 201 });
  } catch (err) {
    console.error("API 错误:", err);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
