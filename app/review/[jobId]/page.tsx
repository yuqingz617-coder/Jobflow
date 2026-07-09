"use client";

import { useState, use } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

import {
  ArrowLeft,
  Sparkles,
  Loader2,
  Star,
  ThumbsUp,
  ThumbsDown,
  Lightbulb,
  BookOpen,
  RefreshCw,
  CheckCircle2,
  MessageSquareText,
} from "lucide-react";
import { STAGE_LABELS } from "@/lib/types";
import type { StageType } from "@/lib/types";
import BottomNav from "@/components/BottomNav";

interface ReviewResult {
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  recommendedTopics: string[];
}

export default function ReviewPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = use(params);
  const searchParams = useSearchParams();
  const router = useRouter();
  const stage = (searchParams.get("stage") || "interview1") as StageType;

  const [questions, setQuestions] = useState("");
  const [answers, setAnswers] = useState("");
  const [selfAssessment, setSelfAssessment] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [error, setError] = useState("");

  async function handleReview() {
    if (!questions.trim() && !selfAssessment.trim()) {
      setError("请至少填写面试问题或自我评估");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          stage,
          questions: questions.trim(),
          answers: answers.trim(),
          selfAssessment: selfAssessment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI 复盘失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen pb-24">
      <div className="max-w-lg mx-auto px-4">
        {/* 顶部 */}
        <header className="pt-6 pb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              aria-label="返回上一页"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary hover:bg-secondary/80 transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-muted-foreground" />
            </button>
            <div>
              <p className="text-xs font-medium text-muted-foreground tracking-wide uppercase">
                AI 复盘
              </p>
              <h1 className="text-xl font-semibold tracking-tight flex items-center gap-2">
                面试复盘
                <Badge variant="outline" className="text-xs font-normal">
                  {STAGE_LABELS[stage]}
                </Badge>
              </h1>
            </div>
          </div>
        </header>

        {!result ? (
          <Card className="border-border/40 shadow-sm overflow-hidden">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-ai-bg">
                  <Sparkles className="h-4 w-4 text-ai" />
                </div>
                <p className="text-sm font-semibold">填写复盘信息</p>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">
                  面试官问了什么问题？
                </Label>
                <Textarea
                  placeholder="列出面试中遇到的问题..."
                  value={questions}
                  onChange={(e) => setQuestions(e.target.value)}
                  className="min-h-24 rounded-xl border-border/60 bg-secondary/30 focus:bg-white transition-colors resize-y"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">
                  你的回答如何？
                </Label>
                <Textarea
                  placeholder="回忆并记录你的回答内容..."
                  value={answers}
                  onChange={(e) => setAnswers(e.target.value)}
                  className="min-h-24 rounded-xl border-border/60 bg-secondary/30 focus:bg-white transition-colors resize-y"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">
                  你觉得哪里答得不好？
                </Label>
                <Textarea
                  placeholder="自我评估：哪些问题没答好、哪些知识点薄弱..."
                  value={selfAssessment}
                  onChange={(e) => setSelfAssessment(e.target.value)}
                  className="min-h-24 rounded-xl border-border/60 bg-secondary/30 focus:bg-white transition-colors resize-y"
                />
              </div>

              {error && (
                <div className="bg-destructive-bg border border-destructive/20 rounded-xl px-4 py-3">
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              <Button
                onClick={handleReview}
                disabled={loading}
                className="w-full h-12 rounded-xl text-base font-semibold gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    AI 分析中...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    生成 AI 复盘
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-5">
            {/* 评分 */}
            <Card className="border-border/40 shadow-sm overflow-hidden">
              <CardContent className="p-6 text-center">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-warning-bg">
                  <Star className="h-7 w-7 fill-warning text-warning" />
                </div>
                <p className="text-sm text-muted-foreground mb-2">综合评分</p>
                <div className="flex justify-center gap-1 mb-2">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={`h-6 w-6 ${
                        i < result.score
                          ? "fill-warning text-warning"
                          : "text-muted-foreground/15"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-3xl font-bold text-warning">
                  {result.score}
                  <span className="text-base text-muted-foreground font-normal">
                    /5
                  </span>
                </span>
              </CardContent>
            </Card>

            {/* 优势 */}
            <Card className="border-success/20 bg-gradient-to-b from-success-bg to-card shadow-sm overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-success-bg">
                    <ThumbsUp className="h-4 w-4 text-success" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">优势</p>
                </div>
                <ul className="space-y-2">
                  {result.strengths.map((s, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-foreground"
                    >
                      <CheckCircle2 className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* 不足 */}
            <Card className="border-destructive/20 bg-gradient-to-b from-destructive-bg to-card shadow-sm overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-destructive-bg">
                    <ThumbsDown className="h-4 w-4 text-destructive" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">不足</p>
                </div>
                <ul className="space-y-2">
                  {result.weaknesses.map((w, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-foreground"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-destructive/60 flex-shrink-0" />
                      {w}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* 建议 */}
            <Card className="border-info/20 bg-gradient-to-b from-info-bg to-card shadow-sm overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-info-bg">
                    <Lightbulb className="h-4 w-4 text-info" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">改进建议</p>
                </div>
                <ul className="space-y-2">
                  {result.suggestions.map((s, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-foreground"
                    >
                      <span className="text-info font-bold text-xs mt-0.5">
                        {i + 1}.
                      </span>
                      {s}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* 推荐 */}
            <Card className="border-ai/20 bg-gradient-to-b from-ai-bg to-card shadow-sm overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-ai-bg">
                    <BookOpen className="h-4 w-4 text-ai" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    推荐准备
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.recommendedTopics.map((t, i) => (
                    <Badge
                      key={i}
                      className="bg-card border-ai/20 text-ai text-xs font-medium px-3 py-1"
                    >
                      {t}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 操作按钮 */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 h-12 rounded-xl text-sm font-medium gap-2"
                onClick={() => {
                  setResult(null);
                  setQuestions("");
                  setAnswers("");
                  setSelfAssessment("");
                }}
              >
                <RefreshCw className="h-4 w-4" />
                再来一次
              </Button>
              <Link href={`/jobs/${jobId}`} className="flex-1">
                <Button className="w-full h-12 rounded-xl text-sm font-semibold gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  返回岗位
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
