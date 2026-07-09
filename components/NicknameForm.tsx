"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Sparkles, ArrowRight } from "lucide-react";

interface Props {
  onSuccess: (userId: string) => void;
}

export default function NicknameForm({ onSuccess }: Props) {
  const [nickname, setNickname] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nickname.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: nickname.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "注册失败");
        return;
      }
      localStorage.setItem("jobflow_user_id", data.user.id);
      onSuccess(data.user.id);
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 bg-gradient-to-b from-background to-secondary/30">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 shadow-sm">
            <Send className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">JobFlow</h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            你的求职助手
          </p>
        </div>

        {/* 表单 */}
        <Card className="border-border/40 shadow-sm">
          <CardContent className="p-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="nickname"
                  className="text-xs font-medium text-muted-foreground"
                >
                  输入昵称开始使用
                </label>
                <Input
                  id="nickname"
                  placeholder="你的昵称"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={20}
                  className="h-12 rounded-xl text-base bg-secondary/30 focus:bg-white transition-colors"
                  autoFocus
                />
                {error && (
                  <p className="text-xs text-destructive">{error}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={!nickname.trim() || loading}
                className="w-full h-12 rounded-xl text-base font-semibold gap-2"
              >
                {loading ? (
                  "注册中..."
                ) : (
                  <>
                    开始使用
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* 底部说明 */}
        <p className="text-center text-xs text-muted-foreground mt-4 flex items-center justify-center gap-1">
          <Sparkles className="h-3 w-3" />
          数据仅保存在你的浏览器中
        </p>
      </div>
    </div>
  );
}
