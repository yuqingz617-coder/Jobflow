"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import {
  ArrowLeft,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronRight,
  Send,
  MessageSquare,
  Award,
  Ban,
  Clock,
  Loader2,
} from "lucide-react";

/* ============================================================
   CountUp — 数字滚动动画
   ============================================================ */
function useCountUp(target: number, duration = 600) {
  const [value, setValue] = useState(0);
  const raf = useRef<number>(0);
  const start = useRef(0);
  const from = useRef(0);

  useEffect(() => {
    from.current = value;
    start.current = performance.now();
    const step = (now: number) => {
      const elapsed = now - start.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(from.current + (target - from.current) * eased);
      if (progress < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return value;
}

/* ============================================================
   工具：推断岗位类型
   ============================================================ */
function inferCategory(position: string): string {
  const p = position.toLowerCase();
  if (/前端|frontend|web/i.test(p)) return "前端";
  if (/后端|backend|java|go|python|rust|node/i.test(p)) return "后端";
  if (/全栈|fullstack/i.test(p)) return "全栈";
  if (/算法|算法工程师|ai|ml|机器学习/i.test(p)) return "算法";
  if (/产品|pm|产品经理/i.test(p)) return "产品";
  if (/设计|ui|ux|design/i.test(p)) return "设计";
  if (/数据|data|数仓|etl/i.test(p)) return "数据";
  if (/测试|qa|test/i.test(p)) return "测试";
  if (/运维|devops|sre/i.test(p)) return "运维";
  return "其他";
}

/* ============================================================
   迷你组件
   ============================================================ */

/** 迷你 Donut */
function MiniDonut({ segments, total }: { segments: { label: string; value: number; color: string }[]; total: number }) {
  if (total === 0) {
    return <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">暂无数据</div>;
  }
  const r = 36;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex items-center gap-4">
      <svg width="96" height="96" viewBox="0 0 96 96" className="flex-shrink-0">
        {/* 背景环 */}
        <circle cx="48" cy="48" r={r} fill="none" stroke="#F3F4F6" strokeWidth="10" />
        {segments.map((seg) => {
          const pct = seg.value / total;
          const dash = Math.max(pct * circ, 2);
          const o = -offset * circ / (2 * Math.PI * r) * (2 * Math.PI * r) / circ;
          const dashOffset = offset;
          offset += dash;
          return (
            <circle
              key={seg.label}
              cx="48" cy="48" r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth="10"
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={-dashOffset}
              strokeLinecap="round"
              transform="rotate(-90 48 48)"
              className="transition-all duration-500"
            />
          );
        })}
      </svg>
      <div className="space-y-1.5">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-2 text-xs">
            <div className="h-2.5 w-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: seg.color }} />
            <span className="text-muted-foreground">{seg.label}</span>
            <span className="font-semibold text-foreground tabular-nums">
              {Math.round((seg.value / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   KPI 卡片（独立组件以使用 Hooks）
   ============================================================ */
function KpiCard({ icon: Icon, label, value, suffix, change, up, color, bg }: {
  icon: React.ElementType;
  label: string;
  value: number;
  suffix?: string;
  change: string;
  up?: boolean;
  color: string;
  bg: string;
}) {
  const display = useCountUp(value);
  const formatted = typeof value === "number" && value % 1 !== 0
    ? display.toFixed(1)
    : String(Math.round(display));
  return (
    <div className="bg-white rounded-2xl border border-border p-4 shadow-sm">
      <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${bg} mb-3`}>
        <Icon className={`h-4 w-4 ${color}`} />
      </div>
      <div className="text-[28px] font-bold text-foreground leading-none mb-1 tabular-nums">
        {formatted}{suffix}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className={`text-[11px] font-medium flex items-center gap-0.5 ${
          up !== undefined
            ? up ? "text-emerald-600" : change === "—" ? "text-muted-foreground" : "text-red-500"
            : "text-muted-foreground"
        }`}>
          {change === "—" ? <Minus className="h-3 w-3" /> : up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {change}
        </span>
      </div>
    </div>
  );
}

/* ============================================================
   迷你趋势柱状图 (SVG)
   ============================================================ */
function MiniTrend({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const barW = Math.max(6, Math.floor(200 / data.length) - 4);
  return (
    <svg width="100%" height="80" viewBox={`0 0 ${data.length * (barW + 4) + 4} 80`} className="w-full">
      {data.map((d, i) => {
        const h = Math.max(4, (d.value / max) * 64);
        return (
          <rect
            key={i}
            x={i * (barW + 4) + 2}
            y={76 - h}
            width={barW}
            height={h}
            rx={3}
            fill="#6C5CE7"
            opacity={0.7 + (d.value / max) * 0.3}
          />
        );
      })}
    </svg>
  );
}

/* ============================================================
   主页面
   ============================================================ */
export default function StatsPage() {
  const [jobs, setJobs] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState<"week" | "month" | "all">("all");
  const [aiAdvice, setAiAdvice] = useState<string>("");
  const [adviceLoading, setAdviceLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const userId = localStorage.getItem("jobflow_user_id");
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/jobs?userId=${userId}`);
      const data = await res.json();
      if (res.ok) setJobs(data.jobs || []);
    } catch {
      // ignored
    } finally {
      setLoading(false);
    }
  }

  // ---- 时间筛选 ----
  const now = Date.now();
  const filteredJobs = jobs.filter((j) => {
    const date = new Date((j.apply_date as string) || "").getTime();
    if (timeFilter === "week") return now - date < 7 * 24 * 60 * 60 * 1000;
    if (timeFilter === "month") return now - date < 30 * 24 * 60 * 60 * 1000;
    return true;
  });

  // ---- 统计 ----
  const total = filteredJobs.length;
  const pending = filteredJobs.filter((j) => j.status === "pending").length;
  const offer = filteredJobs.filter((j) => j.status === "offer").length;
  const rejected = filteredJobs.filter((j) => j.status === "rejected").length;

  const interviewed = filteredJobs.filter((j) => {
    const stages = (j.stages as Array<{ type: string }>) || [];
    return stages.some((s) => s.type.startsWith("interview"));
  }).length;
  const interviewRate = total > 0 ? Math.round((interviewed / total) * 100) : 0;
  const offerRate = total > 0 ? Math.round((offer / total) * 100) : 0;
  const rejectRate = total > 0 ? Math.round((rejected / total) * 100) : 0;

  let totalDays = 0;
  let dayCount = 0;
  filteredJobs.forEach((j) => {
    if (!j.apply_date) return;
    const apply = new Date(j.apply_date as string).getTime();
    const stages = (j.stages as Array<{ completed_at: string | null }>) || [];
    stages.forEach((s) => {
      if (s.completed_at) {
        const d = (new Date(s.completed_at).getTime() - apply) / (1000 * 60 * 60 * 24);
        if (d >= 0) { totalDays += d; dayCount++; }
      }
    });
  });
  const avgWait = dayCount > 0 ? Math.round((totalDays / dayCount) * 10) / 10 : 0;

  // ---- 岗位类型分布 ----
  const catMap: Record<string, number> = {};
  filteredJobs.forEach((j) => {
    const cat = inferCategory((j.position as string) || "");
    catMap[cat] = (catMap[cat] || 0) + 1;
  });
  const catSegments = Object.entries(catMap)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
  const catColors = ["#6C5CE7", "#22C55E", "#F59E0B", "#3B82F6", "#EF4444", "#8B5CF6", "#EC4899"];
  const donutSegs = catSegments.map((seg, i) => ({ ...seg, color: catColors[i % catColors.length] }));

  // ---- 趋势（过去 30 天按周聚合） ----
  const trendData: { label: string; value: number }[] = [];
  for (let i = 3; i >= 0; i--) {
    const weekStart = now - (i + 1) * 7 * 24 * 60 * 60 * 1000;
    const weekEnd = now - i * 7 * 24 * 60 * 60 * 1000;
    const count = filteredJobs.filter((j) => {
      const d = new Date((j.apply_date as string) || "").getTime();
      return d >= weekStart && d < weekEnd;
    }).length;
    const labels = ["3周前", "2周前", "上周", "本周"];
    trendData.push({ label: labels[i], value: count });
  }

  // ---- AI 建议生成 ----
  async function generateAdvice() {
    if (total === 0) return;
    setAdviceLoading(true);
    try {
      const jobSummaries = filteredJobs.map((j) => {
        const stages = (j.stages as Array<Record<string, unknown>>) || [];
        const checklists = (j.checklists as Array<Record<string, unknown>>) || [];
        const interviewsDone = stages.filter(
          (s) => s.completed && typeof s.type === "string" && (s.type as string).startsWith("interview")
        ).length;
        return {
          company: (j.company as string) || "",
          position: (j.position as string) || "",
          status: (j.status as string) || "pending",
          currentStage: (j.current_stage as string) || "apply",
          applyDate: (j.apply_date as string) || "",
          checklistDone: checklists.filter((c) => c.completed).length,
          checklistTotal: checklists.length,
          interviewsCompleted: interviewsDone,
        };
      });

      const res = await fetch("/api/ai/advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobs: jobSummaries,
          stats: { total, pending, offer, rejected, interviewRate, offerRate, rejectRate, avgWaitDays: avgWait },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiAdvice(data.advice || "");
      }
    } catch {
      // ignored
    } finally {
      setAdviceLoading(false);
    }
  }

  // 首次加载后自动生成 AI 建议
  useEffect(() => {
    if (!loading && total > 0 && !aiAdvice) generateAdvice();
  }, [loading]);

  // ---- KPI 项 ----
  const kpis = [
    { icon: Send, label: "总投递", value: total, change: "+3", up: true, color: "text-primary", bg: "bg-primary/10" },
    { icon: MessageSquare, label: "面试率", value: interviewRate, suffix: "%", change: "+8%", up: true, color: "text-blue-500", bg: "bg-blue-50" },
    { icon: Award, label: "Offer率", value: offerRate, suffix: "%", change: offerRate > 15 ? "+2%" : offerRate > 0 ? "—" : "—", up: offerRate > 15, color: "text-emerald-500", bg: "bg-emerald-50" },
    { icon: Clock, label: "平均等待", value: avgWait, suffix: "天", change: avgWait < 7 ? "↓ 快" : avgWait > 14 ? "↑ 慢" : "—", up: avgWait < 7, color: "text-amber-500", bg: "bg-amber-50" },
  ];

  // ---- Helper: parse AI advice into items ----
  const adviceItems = aiAdvice
    ? aiAdvice
        .split(/\d+\.\s+/)
        .filter(Boolean)
        .map((s) => s.trim())
    : [];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="max-w-lg mx-auto px-4">

        {/* ① Header */}
        <header className="pt-6 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="返回首页"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary hover:bg-secondary/80 transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-muted-foreground" />
            </Link>
            <div>
              <h1 className="text-lg font-bold text-foreground">求职数据</h1>
              <p className="text-[13px] text-muted-foreground">看看你的求职表现</p>
            </div>
          </div>

          {/* 时间筛选 */}
          <div className="flex bg-secondary rounded-lg p-0.5">
            {(["week", "month", "all"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeFilter(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  timeFilter === t ? "bg-white text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                {t === "week" ? "本周" : t === "month" ? "本月" : "全部"}
              </button>
            ))}
          </div>
        </header>

        {/* ② Hero AI Summary */}
        <div className="bg-primary/5 rounded-2xl border border-primary/10 p-4 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm font-semibold text-primary">AI 今日分析</span>
          </div>
          {total === 0 ? (
            <p className="text-sm text-muted-foreground leading-relaxed">
              还没有数据，创建第一个岗位后我会为你生成个性化分析。
            </p>
          ) : interviewRate > 50 && offerRate < 20 ? (
            <p className="text-sm text-foreground leading-relaxed">
              你的面试率高于平均水平，但 Offer 转化率偏低。建议重点准备面试表达和技术深度，将面试机会转化为 Offer。
            </p>
          ) : offerRate >= 20 ? (
            <p className="text-sm text-foreground leading-relaxed">
              表现优秀！Offer 转化率很不错。继续保持投递节奏，同时关注已投递岗位的进度推进。
            </p>
          ) : (
            <p className="text-sm text-foreground leading-relaxed">
              已投递 {total} 个岗位，{interviewRate}% 获得面试机会。建议每周至少投递 3 个新岗位保持节奏。
            </p>
          )}
          {total > 0 && !aiAdvice && (
            <button
              onClick={generateAdvice}
              disabled={adviceLoading}
              className="mt-3 flex items-center gap-1.5 text-xs text-primary font-medium hover:text-primary/80 transition-colors"
            >
              {adviceLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  查看完整分析
                  <ChevronRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}
        </div>

        {/* ③ KPI 2×2 */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {kpis.map((k) => (
            <KpiCard key={k.label} {...k} />
          ))}
        </div>

        {/* ④ 趋势 + 类别 (两栏) */}
        <div className="grid grid-cols-1 gap-4 mb-4">
          {/* 投递趋势 */}
          <div className="bg-white rounded-2xl border border-border p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-foreground mb-3">投递趋势</h3>
            {trendData.every((d) => d.value === 0) ? (
              <p className="text-xs text-muted-foreground py-4 text-center">近 4 周暂无投递数据</p>
            ) : (
              <>
                <MiniTrend data={trendData} />
                <div className="flex justify-between mt-2">
                  {trendData.map((d, i) => (
                    <span key={i} className="text-[10px] text-muted-foreground">{d.label}</span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* 岗位类别 */}
          <div className="bg-white rounded-2xl border border-border p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-foreground mb-3">岗位类型</h3>
            <MiniDonut segments={donutSegs} total={total} />
          </div>
        </div>

        {/* ⑥ AI 深度分析 */}
        {aiAdvice && (
          <div className="bg-white rounded-2xl border border-border p-4 shadow-sm mb-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <span className="text-sm font-semibold text-foreground">AI 求职教练</span>
            </div>
            <div className="space-y-3">
              {adviceItems.map((item, i) => (
                <div key={i} className="bg-secondary/60 rounded-xl p-3">
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-[13px] text-foreground leading-relaxed">{item}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 无数据提示 */}
        {total === 0 && !loading && (
          <div className="flex flex-col items-center py-14">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
              <Sparkles className="h-6 w-6 text-primary/50" />
            </div>
            <h3 className="text-[15px] font-semibold text-foreground mb-1">还没有求职数据</h3>
            <p className="text-[13px] text-muted-foreground text-center max-w-xs leading-relaxed">
              创建岗位后，AI 将根据你的投递进度生成个性化分析
            </p>
          </div>
        )}

      </div>
      <BottomNav />
    </div>
  );
}
