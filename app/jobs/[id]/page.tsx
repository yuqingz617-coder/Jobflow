"use client";

import { useState, useEffect, use, useRef } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  STAGE_LABELS,
  STAGE_ORDER,
  STATUS_LABELS,
} from "@/lib/types";
import type { Job, Stage, Checklist, Review } from "@/lib/types";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  ChevronDown,
  Sparkles,
  MessageSquareText,
  EyeOff,
  Eye,
  Calendar,
  Clock,
  ListChecks,
  FileText,
  Loader2,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Ban,
} from "lucide-react";
import BottomNav from "@/components/BottomNav";

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [job, setJob] = useState<
    | (Job & {
        stages: Stage[];
        checklists: Checklist[];
        reviews: Review[];
      })
    | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [expandedStage, setExpandedStage] = useState<string | null>(null);

  // JD 展开/收起
  const [jdExpanded, setJdExpanded] = useState(false);

  // Checklist 管理
  const [newItemTitle, setNewItemTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [addingItem, setAddingItem] = useState(false);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadJob();
  }, [id]);

  // 聚焦编辑输入框
  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  async function loadJob() {
    setLoading(true);
    try {
      const res = await fetch(`/api/jobs/${id}`);
      const data = await res.json();
      if (res.ok) setJob(data.job);
    } catch (err) {
      console.error("加载岗位失败:", err);
    } finally {
      setLoading(false);
    }
  }

  async function toggleStage(stage: Stage) {
    if (!job) return;
    const newCompleted = !stage.completed;
    const updatedStages = job.stages.map((s) =>
      s.id === stage.id
        ? {
            ...s,
            completed: newCompleted,
            completed_at: newCompleted ? new Date().toISOString() : null,
          }
        : s
    );
    setJob({ ...job, stages: updatedStages });

    try {
      await fetch("/api/stages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stageId: stage.id,
          jobId: job.id,
          type: stage.type,
          completed: newCompleted,
        }),
      });
    } catch {
      loadJob();
    }
  }

  async function toggleStageEnabled(stage: Stage) {
    if (!job) return;
    const newEnabled = !stage.enabled;
    const updatedStages = job.stages.map((s) =>
      s.id === stage.id ? { ...s, enabled: newEnabled, completed: false } : s
    );
    setJob({ ...job, stages: updatedStages });

    try {
      await fetch("/api/stages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stageId: stage.id,
          jobId: job.id,
          type: stage.type,
          enabled: newEnabled,
        }),
      });
    } catch {
      loadJob();
    }
  }

  // === Checklist CRUD ===

  async function toggleChecklist(item: Checklist) {
    if (!job) return;
    const updated = job.checklists.map((c) =>
      c.id === item.id ? { ...c, completed: !c.completed } : c
    );
    setJob({ ...job, checklists: updated });

    try {
      await fetch("/api/checklists", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, completed: !item.completed }),
      });
    } catch {
      loadJob();
    }
  }

  async function addChecklistItem() {
    if (!job || !newItemTitle.trim()) return;
    setAddingItem(true);
    try {
      const res = await fetch("/api/checklists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id, title: newItemTitle.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setJob({
          ...job,
          checklists: [...job.checklists, data.checklist],
        });
        setNewItemTitle("");
      }
    } catch (err) {
      console.error("新增清单项失败:", err);
    } finally {
      setAddingItem(false);
    }
  }

  function startEdit(item: Checklist) {
    setEditingId(item.id);
    setEditingTitle(item.title);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingTitle("");
  }

  async function saveEdit() {
    if (!job || !editingId || !editingTitle.trim()) return;

    const updated = job.checklists.map((c) =>
      c.id === editingId ? { ...c, title: editingTitle.trim() } : c
    );
    setJob({ ...job, checklists: updated });
    setEditingId(null);
    setEditingTitle("");

    try {
      await fetch("/api/checklists", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingId, title: editingTitle.trim() }),
      });
    } catch {
      loadJob();
    }
  }

  async function deleteItem(itemId: string) {
    if (!job) return;
    const updated = job.checklists.filter((c) => c.id !== itemId);
    setJob({ ...job, checklists: updated });

    try {
      await fetch(`/api/checklists?id=${itemId}`, { method: "DELETE" });
    } catch {
      loadJob();
    }
  }

  function handleEditKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") saveEdit();
    if (e.key === "Escape") cancelEdit();
  }

  async function toggleRejected() {
    if (!job) return;
    const newStatus = job.status === "rejected" ? "pending" : "rejected";
    const updated = { ...job, status: newStatus as typeof job.status };
    setJob(updated);

    try {
      await fetch(`/api/jobs/${job.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch {
      loadJob();
    }
  }

  // ====================================

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">加载岗位详情...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-semibold mb-2">岗位不存在</p>
          <Link href="/" className="text-sm text-primary hover:underline">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  const stages = job.stages || [];
  const checklists = job.checklists || [];
  const reviews = job.reviews || [];
  const completedStages = stages.filter((s) => s.completed).length;
  const enabledStages = stages.filter((s) => s.enabled);

  const statusStyle: Record<string, string> = {
    pending: "bg-info-bg text-info border-info/30",
    passed: "bg-success-bg text-success border-success/30",
    rejected: "bg-destructive-bg text-destructive border-destructive/30",
    offer: "bg-warning-bg text-warning border-warning/30",
  };
  const currentStatus = statusStyle[job.status] || "";

  return (
    <div className="min-h-screen pb-24">
      <div className="max-w-lg mx-auto px-4">
        {/* 顶部 */}
        <header className="pt-6 pb-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="返回首页"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary hover:bg-secondary/80 transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-muted-foreground" />
            </Link>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-semibold tracking-tight truncate">
                {job.company}
              </h1>
              <p className="text-sm text-muted-foreground truncate">
                {job.position}
              </p>
            </div>
            <Badge
              variant="outline"
              className={`text-xs font-medium border ${currentStatus}`}
            >
              {STATUS_LABELS[job.status]}
            </Badge>
          </div>

          <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {job.apply_date}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {STAGE_LABELS[job.current_stage]}
            </span>
          </div>
        </header>

        {/* Pipeline Timeline */}
        <Card className="mb-5 border-border/40 shadow-sm overflow-hidden">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
                <ListChecks className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">Pipeline</p>
                <p className="text-xs text-muted-foreground">
                  {completedStages}/{enabledStages.length} 阶段完成
                </p>
              </div>
            </div>

            <div className="relative">
              {STAGE_ORDER.map((type, idx) => {
                const stage = stages.find((s) => s.type === type);
                const isExpanded = expandedStage === type;
                if (!stage) return null;
                // 第一个未完成的已启用阶段才显示脉冲
                const firstPendingType = STAGE_ORDER.find((t) => {
                  const s = stages.find((ss) => ss.type === t);
                  return s && s.enabled && !s.completed;
                });
                const isCurrent = type === firstPendingType;
                const isLast =
                  idx === STAGE_ORDER.length - 1 ||
                  !stages.find((s) => s.type === STAGE_ORDER[idx + 1])
                    ?.enabled;

                return (
                  <div key={type} className="relative">
                    {!isLast && stage.enabled && (
                      <div
                        className={`absolute left-[19px] top-12 w-0.5 h-10 rounded-full transition-colors ${
                          stage.completed ? "bg-primary" : "bg-border"
                        }`}
                      />
                    )}

                    <div
                      className={`flex items-center gap-4 py-2.5 ${
                        !stage.enabled ? "opacity-40" : ""
                      }`}
                    >
                      <button
                        onClick={() =>
                          setExpandedStage(isExpanded ? null : type)
                        }
                        className="relative z-10 flex-shrink-0"
                      >
                        {stage.completed ? (
                          <CheckCircle2 className="h-10 w-10 text-primary drop-shadow-sm" />
                        ) : isCurrent ? (
                          <div className="relative">
                            <Circle className="h-10 w-10 text-primary" />
                            <Circle className="absolute inset-0 h-10 w-10 text-primary animate-ping opacity-15" />
                          </div>
                        ) : (
                          <Circle className="h-10 w-10 text-muted-foreground/20" />
                        )}
                      </button>

                      <button
                        onClick={() =>
                          setExpandedStage(isExpanded ? null : type)
                        }
                        className="flex-1 min-w-0 text-left"
                      >
                        <span
                          className={`text-sm font-semibold ${
                            stage.completed
                              ? "text-primary"
                              : isCurrent
                              ? "text-foreground"
                              : "text-muted-foreground"
                          }`}
                        >
                          {STAGE_LABELS[type]}
                        </span>
                        {stage.completed && stage.completed_at && (
                          <span className="block text-xs text-muted-foreground">
                            {new Date(stage.completed_at).toLocaleDateString(
                              "zh-CN"
                            )}
                          </span>
                        )}
                      </button>

                      <ChevronDown
                        className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </div>

                    {isExpanded && (
                      <div className="ml-14 mb-4 p-3 bg-secondary/40 rounded-2xl space-y-2 animate-in slide-in-from-top-2 duration-200">
                        {stage.enabled ? (
                          <>
                            <Button
                              size="sm"
                              variant={stage.completed ? "outline" : "default"}
                              className="w-full h-10 rounded-xl text-sm font-medium"
                              onClick={() => toggleStage(stage)}
                            >
                              {stage.completed ? (
                                <>↩ 恢复未完成</>
                              ) : (
                                <>
                                  <CheckCircle2 className="h-4 w-4 mr-1.5" />
                                  标记完成
                                </>
                              )}
                            </Button>

                            {(type.startsWith("interview") ||
                              type === "exam") && (
                              <Link
                                href={`/review/${job.id}?stage=${type}`}
                                className="block"
                              >
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="w-full h-10 rounded-xl text-sm font-medium gap-1.5 border-ai/30 text-ai hover:bg-ai-bg"
                                >
                                  <MessageSquareText className="h-4 w-4" />
                                  AI 面试复盘
                                </Button>
                              </Link>
                            )}

                            <Button
                              size="sm"
                              variant="ghost"
                              className="w-full h-9 rounded-xl text-xs text-muted-foreground hover:text-destructive"
                              onClick={() => toggleStageEnabled(stage)}
                            >
                              <EyeOff className="h-3.5 w-3.5 mr-1" />
                              关闭此阶段
                            </Button>
                          </>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full h-10 rounded-xl text-sm"
                            onClick={() => toggleStageEnabled(stage)}
                          >
                            <Eye className="h-4 w-4 mr-1.5" />
                            重新开启
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Checklist — 支持新增/编辑/删除 */}
        <Card className="mb-5 border-border/40 shadow-sm overflow-hidden">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-success-bg">
                  <ListChecks className="h-4 w-4 text-success" />
                </div>
                <div>
                  <p className="text-sm font-semibold">准备清单</p>
                  <p className="text-xs text-muted-foreground">
                    {checklists.filter((c) => c.completed).length}/
                    {checklists.length} 已完成
                  </p>
                </div>
              </div>
            </div>

            {/* 清单列表 */}
            {checklists.length === 0 && !newItemTitle ? (
              <div className="text-center py-4">
                <FileText className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">暂无准备项</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  点击下方按钮添加
                </p>
              </div>
            ) : (
              <div className="space-y-1 mb-3">
                {checklists.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 p-2 rounded-xl hover:bg-secondary/40 transition-colors group"
                  >
                    {/* 勾选框 */}
                    <button
                      onClick={() => toggleChecklist(item)}
                      className="flex-shrink-0"
                    >
                      <Checkbox
                        checked={item.completed}
                        className="h-5 w-5 rounded-md data-[state=checked]:bg-primary data-[state=checked]:border-primary pointer-events-none"
                      />
                    </button>

                    {/* 文字 / 编辑框 */}
                    {editingId === item.id ? (
                      <div className="flex-1 flex items-center gap-1.5">
                        <Input
                          ref={editInputRef}
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={handleEditKeyDown}
                          className="h-8 text-sm"
                          autoFocus
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 flex-shrink-0"
                          onClick={saveEdit}
                        >
                          <Check className="h-3.5 w-3.5 text-success" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 flex-shrink-0"
                          onClick={cancelEdit}
                        >
                          <X className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span
                          className={`flex-1 text-sm leading-relaxed transition-colors ${
                            item.completed
                              ? "line-through text-muted-foreground/60"
                              : "group-hover:text-foreground"
                          }`}
                        >
                          {item.title}
                        </span>

                        {/* 操作按钮 — hover 显示 */}
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0"
                            onClick={() => startEdit(item)}
                            aria-label="编辑"
                          >
                            <Pencil className="h-3 w-3 text-muted-foreground" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0"
                            onClick={() => deleteItem(item.id)}
                            aria-label="删除"
                          >
                            <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 新增输入框 */}
            <div className="flex items-center gap-2">
              <Input
                placeholder="添加新的准备项..."
                value={newItemTitle}
                onChange={(e) => setNewItemTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addChecklistItem();
                }}
                className="h-10 text-sm rounded-xl bg-secondary/30 focus:bg-white transition-colors"
              />
              <Button
                size="sm"
                variant="outline"
                className="h-10 w-10 p-0 rounded-xl flex-shrink-0"
                onClick={addChecklistItem}
                disabled={!newItemTitle.trim() || addingItem}
              >
                {addingItem ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 标记已拒绝 */}
        <Card className={`mb-4 shadow-sm overflow-hidden transition-colors ${
          job.status === "rejected"
            ? "border-destructive/30 bg-destructive-bg"
            : "border-border/40"
        }`}>
          <button
            onClick={toggleRejected}
            className="w-full p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                job.status === "rejected"
                  ? "bg-destructive/10"
                  : "bg-destructive-bg"
              }`}>
                <Ban className={`h-5 w-5 ${
                  job.status === "rejected" ? "text-destructive" : "text-muted-foreground"
                }`} />
              </div>
              <div className="text-left">
                <p className={`text-sm font-semibold ${
                  job.status === "rejected" ? "text-destructive" : "text-foreground"
                }`}>
                  {job.status === "rejected" ? "已标记为拒绝" : "标记为已拒绝"}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {job.status === "rejected"
                    ? "点击恢复为进行中"
                    : "此岗位不再继续推进"}
                </p>
              </div>
            </div>
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
              job.status === "rejected"
                ? "border-destructive/30 bg-white text-destructive"
                : "border-border/60 bg-white text-muted-foreground"
            }`}>
              {job.status === "rejected" ? (
                <X className="h-4 w-4" />
              ) : (
                <Ban className="h-4 w-4" />
              )}
            </div>
          </button>
        </Card>

        {/* JD 可展开区域 */}
        {job.jd && (
          <Card className="mb-4 border-ai/20 bg-gradient-to-b from-ai-bg to-card shadow-sm overflow-hidden">
            <button
              onClick={() => setJdExpanded(!jdExpanded)}
              className="w-full p-5 text-left"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-ai-bg">
                    <Sparkles className="h-4 w-4 text-ai" />
                  </div>
                  <p className="text-sm font-semibold text-primary">
                    岗位 JD
                  </p>
                </div>
                <div
                  className={`text-primary transition-transform duration-200 ${
                    jdExpanded ? "rotate-180" : ""
                  }`}
                >
                  <ChevronDown className="h-5 w-5" />
                </div>
              </div>

              {/* 收起时显示前 3 行预览 */}
              {!jdExpanded && (
                <p className="mt-3 text-sm text-foreground/80 leading-relaxed line-clamp-3 pl-10">
                  {job.jd}
                </p>
              )}
            </button>

            {/* 展开后的完整内容 */}
            {jdExpanded && (
              <div className="px-5 pb-5 pl-[52px] animate-in slide-in-from-top-2 duration-200">
                <div className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap break-words">
                  {job.jd}
                </div>
              </div>
            )}
          </Card>
        )}

        {/* 面试复盘记录 */}
        {reviews.length > 0 && (
          <Card className="mb-5 border-border/40 shadow-sm overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-warning-bg">
                  <MessageSquareText className="h-4 w-4 text-warning" />
                </div>
                <div>
                  <p className="text-sm font-semibold">面试复盘</p>
                  <p className="text-xs text-muted-foreground">
                    {reviews.length} 次记录
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {reviews.map((review) => {
                  let parsed = null;
                  try {
                    parsed = JSON.parse(review.ai_summary);
                  } catch {
                    parsed = { score: "—" };
                  }
                  return (
                    <Link
                      key={review.id}
                      href={`/review/${job.id}?stage=${review.stage}`}
                      className="block p-3 rounded-xl bg-secondary/40 hover:bg-secondary/60 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <Badge variant="outline" className="text-[10px]">
                          {STAGE_LABELS[review.stage]}
                        </Badge>
                        {parsed?.score && (
                          <span className="text-xs font-semibold text-warning">
                            {"⭐".repeat(Math.min(parsed.score, 5))}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {parsed?.strengths?.[0] ||
                          parsed?.suggestions?.[0] ||
                          "查看复盘详情"}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
