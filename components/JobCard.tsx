"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  STAGE_LABELS,
  STAGE_ORDER,
} from "@/lib/types";
import type { Job, Stage } from "@/lib/types";
import { MoreHorizontal, ListChecks, Sparkles, Trash2 } from "lucide-react";

interface Props {
  job: Job & {
    stages: Stage[];
    checklistTotal?: number;
    checklistDone?: number;
  };
  onDelete?: (jobId: string) => void;
}

/** 根据当前阶段和状态返回展示标签 */
function getTag(job: Props["job"]): { label: string; className: string } {
  if (job.status === "rejected") {
    return { label: "已拒绝", className: "bg-red-50 text-red-600" };
  }
  if (job.status === "offer") {
    return { label: "已获Offer", className: "bg-emerald-50 text-emerald-600" };
  }
  const interviewStages = ["exam", "interview1", "interview2", "interview3"];
  if (interviewStages.includes(job.current_stage)) {
    return { label: "面试中", className: "bg-blue-50 text-blue-600" };
  }
  if (job.current_stage === "offer") {
    return { label: "已获Offer", className: "bg-emerald-50 text-emerald-600" };
  }
  return { label: "已投递", className: "bg-gray-100 text-gray-600" };
}

export default function JobCard({ job, onDelete }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭菜单
  useEffect(() => {
    if (!menuOpen) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  const stages = job.stages || [];
  const completedStages = stages.filter((s) => s.completed && s.enabled).length;
  const enabledStages = stages.filter((s) => s.enabled);

  // 第一个未完成的已启用阶段
  const firstPendingType = STAGE_ORDER.find((t) => {
    const s = stages.find((ss) => ss.type === t);
    return s && s.enabled && !s.completed;
  });

  const hasChecklist = (job.checklistTotal ?? 0) > 0;
  const tag = getTag(job);

  const aiTip = firstPendingType
    ? `建议准备${STAGE_LABELS[firstPendingType]}相关内容`
    : hasChecklist
    ? "清单全部完成，准备推进吧"
    : "创建准备清单，让 AI 帮你规划";

  return (
    <div className="relative">
      <Link
        href={`/jobs/${job.id}`}
        className="block"
        aria-label={`${job.company} ${job.position}`}
      >
        <div className="bg-white rounded-2xl border border-border p-4 shadow-sm active:bg-secondary/50 transition-all">
          {/* Row 1: 公司 + 状态标签 */}
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-[15px] text-foreground truncate flex-1 min-w-0">
              {job.company}
            </h3>
            <span
              className={`ml-3 mr-10 flex-shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full ${tag.className}`}
            >
              {tag.label}
            </span>
          </div>

          {/* Row 2: 岗位 + 当前阶段 */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm text-muted-foreground truncate">
              {job.position}
            </span>
            <span className="text-muted-foreground/40">·</span>
            <span className="text-sm text-muted-foreground flex-shrink-0">
              {STAGE_LABELS[job.current_stage]}
            </span>
          </div>

          {/* Row 3: 阶段进度点 */}
          <div className="flex items-center mb-3">
            {STAGE_ORDER.map((type, idx, arr) => {
              const stage = stages.find((s) => s.type === type);
              if (!stage?.enabled) return null;
              const isCompleted = stage.completed;
              const isCurrent = type === firstPendingType;
              const isLast = idx === arr.length - 1;
              // 连接线颜色取决于下一个阶段是否已完成
              const nextStageType = !isLast ? arr[idx + 1] : null;
              const nextStage = nextStageType
                ? stages.find((s) => s.type === nextStageType)
                : null;
              const nextCompleted = nextStage?.completed ?? false;

              return (
                <div key={type} className="flex items-center flex-1 last:flex-[0_0_auto]">
                  {/* 圆点 */}
                  <div
                    className={`h-2.5 w-2.5 rounded-full flex-shrink-0 transition-colors ${
                      isCompleted
                        ? "bg-primary"
                        : isCurrent
                        ? "bg-white border-2 border-primary"
                        : "bg-border"
                    }`}
                  />
                  {/* 连接线 */}
                  {!isLast && (
                    <div className="flex-1 h-0.5 rounded-full ml-1 mr-1 bg-border">
                      {nextCompleted && <div className="h-full rounded-full bg-primary" />}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Row 4: 清单进度 + AI 建议 */}
          <div className="flex items-center justify-between pt-2 border-t border-border/60">
            {hasChecklist ? (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ListChecks className="h-3.5 w-3.5" />
                <span>
                  {job.checklistDone}/{job.checklistTotal}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ListChecks className="h-3.5 w-3.5" />
                <span>准备清单</span>
              </div>
            )}
            <div className="flex items-center gap-1 text-xs text-primary font-medium truncate max-w-[60%]">
              <Sparkles className="h-3 w-3 flex-shrink-0" />
              <span className="truncate">{aiTip}</span>
            </div>
          </div>
        </div>
      </Link>

      {/* 三个点菜单 — 卡片外部右上角 */}
      {onDelete && (
        <div className="absolute top-3 right-3" ref={menuRef}>
          <button
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen((v) => !v);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground/70 hover:text-foreground hover:bg-secondary transition-colors"
            aria-label="更多操作"
          >
            <MoreHorizontal className="h-[18px] w-[18px]" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 bg-white rounded-xl border border-border shadow-md py-1 min-w-[120px] z-20">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onDelete(job.id);
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                删除岗位
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
