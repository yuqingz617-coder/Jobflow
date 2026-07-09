import { createClient } from "@supabase/supabase-js";

// 这些值会在连接 Supabase 项目后填入
// 目前先用占位符，后续配置环境变量
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/** 获取当前用户 ID（从 localStorage 读取） */
export function getUserId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("jobflow_user_id");
}

/** 保存用户 ID 到 localStorage */
export function setUserId(id: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("jobflow_user_id", id);
}
