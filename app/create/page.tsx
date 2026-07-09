"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";

import {
  ArrowLeft,
  Sparkles,
  Loader2,
  Building2,
  Briefcase,
  FileText,
  Calendar,
  ListChecks,
  Wand2,
  ChevronRight,
  Check,
} from "lucide-react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";

interface Analysis {
  summary: string;
  coreSkills: string[];
  keywords: string[];
  preparationItems: string[];
}

export default function CreateJobPage() {
  const router = useRouter();

  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [jd, setJd] = useState("");
  const [applyDate, setApplyDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [checklistItems, setChecklistItems] = useState<string[]>([]);
  const [selectedChecklist, setSelectedChecklist] = useState<Set<number>>(
    new Set()
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState<"form" | "review">("form");

  useEffect(() => {
    setSelectedChecklist(new Set(checklistItems.map((_, i) => i)));
  }, [checklistItems]);

  async function handleAnalyze() {
    if (!jd.trim()) {
      setError("请先填入岗位 JD");
      return;
    }
    setAnalyzing(true);
    setError("");
    try {
      const res = await fetch("/api/ai/analyze-jd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jd: jd.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI 分析失败");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleGenerateChecklist() {
    setGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/ai/checklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jd: jd.trim(),
          analysis: analysis ? JSON.stringify(analysis) : "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setChecklistItems(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败");
    } finally {
      setGenerating(false);
    }
  }

  function toggleChecklist(index: number) {
    const next = new Set(selectedChecklist);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    setSelectedChecklist(next);
  }

  async function handleSave() {
    if (!company.trim() || !position.trim()) {
      setError("请填写公司名称和岗位");
      return;
    }
    const userId = localStorage.getItem("jobflow_user_id");
    if (!userId) {
      setError("请先注册");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          company: company.trim(),
          position: position.trim(),
          jd: jd.trim(),
          applyDate,
          checklists: checklistItems.filter((_, i) => selectedChecklist.has(i)),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/jobs/${data.job.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen pb-24">
      <div className="max-w-lg mx-auto px-4">
        {/* 顶部 */}
        <header className="pt-6 pb-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="返回首页"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary hover:bg-secondary/80 transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-muted-foreground" />
            </Link>
            <div>
              <p className="text-xs font-medium text-muted-foreground tracking-wide uppercase">
                新增岗位
              </p>
              <h1 className="text-xl font-semibold tracking-tight">创建岗位</h1>
            </div>
          </div>
        </header>

        {/* 表单 */}
        <Card className="border-border/40 shadow-sm overflow-hidden">
          <CardContent className="p-5 space-y-5">
            {/* 公司 + 岗位 */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label
                  htmlFor="company"
                  className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"
                >
                  <Building2 className="h-3 w-3" />
                  公司 *
                </Label>
                <Input
                  id="company"
                  placeholder="字节跳动"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="h-11 rounded-xl border-border/60 bg-secondary/30 focus:bg-white transition-colors"
                />
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="position"
                  className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"
                >
                  <Briefcase className="h-3 w-3" />
                  岗位 *
                </Label>
                <Input
                  id="position"
                  placeholder="前端开发"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="h-11 rounded-xl border-border/60 bg-secondary/30 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* 投递日期 */}
            <div className="space-y-2">
              <Label
                htmlFor="applyDate"
                className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"
              >
                <Calendar className="h-3 w-3" />
                投递日期
              </Label>
              <Input
                id="applyDate"
                type="date"
                value={applyDate}
                onChange={(e) => setApplyDate(e.target.value)}
                className="h-11 rounded-xl border-border/60 bg-secondary/30 focus:bg-white transition-colors"
              />
            </div>

            <Separator className="bg-border/50" />

            {/* JD 输入区 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="jd"
                  className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"
                >
                  <FileText className="h-3 w-3" />
                  岗位 JD
                </Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAnalyze}
                  disabled={analyzing || !jd.trim()}
                  className="h-8 rounded-lg text-xs gap-1.5 border-ai/30 text-ai hover:bg-ai-bg hover:text-ai"
                >
                  {analyzing ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Wand2 className="h-3 w-3" />
                  )}
                  AI 解析
                </Button>
              </div>
              <Textarea
                id="jd"
                placeholder="粘贴岗位 JD 内容，AI 会自动提取关键信息..."
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                className="min-h-28 rounded-xl border-border/60 bg-secondary/30 focus:bg-white transition-colors resize-y"
              />
            </div>
          </CardContent>
        </Card>

        {/* AI 分析结果 */}
        {analysis && (
          <Card className="mt-5 border-ai/20 bg-gradient-to-b from-ai-bg/60 to-card shadow-sm overflow-hidden">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-ai-bg">
                  <Sparkles className="h-4 w-4 text-ai" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-primary">
                    AI 岗位分析
                  </p>
                  <p className="text-xs text-foreground/80">{analysis.summary}</p>
                </div>
              </div>

              {/* 核心技能 */}
              <div>
                <p className="text-xs font-semibold text-ai uppercase tracking-wider mb-2">
                  核心技能
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.coreSkills.map((s, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="bg-white border-ai/20 text-foreground text-xs font-medium"
                    >
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* 关键词 */}
              <div>
                <p className="text-xs font-semibold text-ai uppercase tracking-wider mb-2">
                  高频关键词
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.keywords.map((k, i) => (
                    <Badge
                      key={i}
                      variant="outline"
                      className="border-ai/20 text-primary text-xs"
                    >
                      {k}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* 准备方向 */}
              <div>
                <p className="text-xs font-semibold text-ai uppercase tracking-wider mb-2">
                  准备方向
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {analysis.preparationItems.map((p, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-1.5 text-sm text-foreground"
                    >
                      <span className="mt-1.5 h-1 w-1 rounded-full bg-primary/60 flex-shrink-0" />
                      {p}
                    </div>
                  ))}
                </div>
              </div>

              <Button
                variant="outline"
                onClick={handleGenerateChecklist}
                disabled={generating}
                className="w-full h-10 rounded-xl gap-2 border-ai/30 text-ai hover:bg-ai-bg transition-all"
              >
                {generating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ListChecks className="h-4 w-4" />
                )}
                {generating ? "生成中..." : "AI 生成准备清单"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Checklist 预览 */}
        {checklistItems.length > 0 && (
          <Card className="mt-5 border-border/40 shadow-sm overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-success-bg">
                    <ListChecks className="h-4 w-4 text-success" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">准备清单</p>
                    <p className="text-xs text-muted-foreground">
                      已选 {selectedChecklist.size}/{checklistItems.length} 项
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 rounded-lg text-xs"
                  onClick={() =>
                    setSelectedChecklist(
                      selectedChecklist.size === checklistItems.length
                        ? new Set()
                        : new Set(checklistItems.map((_, i) => i))
                    )
                  }
                >
                  {selectedChecklist.size === checklistItems.length
                    ? "取消全选"
                    : "全选"}
                </Button>
              </div>

              <div className="space-y-1">
                {checklistItems.map((item, i) => (
                  <label
                    key={i}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-secondary/50 cursor-pointer transition-colors group"
                  >
                    <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-md border-2 border-muted-foreground/30 group-hover:border-primary/50 transition-colors">
                      <Checkbox
                        checked={selectedChecklist.has(i)}
                        onCheckedChange={() => toggleChecklist(i)}
                        className="sr-only"
                      />
                      {selectedChecklist.has(i) && (
                        <Check className="h-3 w-3 text-primary" />
                      )}
                    </div>
                    <span className="text-sm leading-relaxed">{item}</span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 错误提示 */}
        {error && (
          <div className="mt-5 bg-destructive-bg border border-destructive/20 rounded-xl px-4 py-3 flex items-center gap-2">
            <span className="text-sm text-destructive">{error}</span>
          </div>
        )}

        {/* 保存按钮 */}
        <div className="mt-6">
          <Button
            onClick={handleSave}
            disabled={saving || !company.trim() || !position.trim()}
            className="w-full h-12 rounded-xl text-base font-semibold gap-2 shadow-sm hover:shadow-md transition-all"
          >
            {saving ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                保存中...
              </>
            ) : (
              <>
                保存岗位
                <ChevronRight className="h-5 w-5" />
              </>
            )}
          </Button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
