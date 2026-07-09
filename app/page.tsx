"use client";

import { useState, useEffect, useCallback } from "react";
import NicknameForm from "@/components/NicknameForm";
import JobCard from "@/components/JobCard";
import BottomNav from "@/components/BottomNav";
import { Sparkles, Plus, LogOut } from "lucide-react";
import Link from "next/link";
import type { Job, Stage } from "@/lib/types";

type JobWithStages = Job & {
  stages: Stage[];
  checklistTotal?: number;
  checklistDone?: number;
};

export default function Home() {
  const [userId, setUserId] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [jobs, setJobs] = useState<JobWithStages[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("jobflow_user_id");
    if (stored) setUserId(stored);
    setChecking(false);
  }, []);

  const loadJobs = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/jobs?userId=${userId}`);
      const data = await res.json();
      if (res.ok) setJobs(data.jobs || []);
    } catch (err) {
      console.error("加载岗位失败:", err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  async function handleDelete(jobId: string) {
    const prevJobs = jobs;
    setJobs((j) => j.filter((job) => job.id !== jobId));
    try {
      const res = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
      if (!res.ok) setJobs(prevJobs);
    } catch {
      setJobs(prevJobs);
    }
  }

  const stats = {
    total: jobs.length,
    interviewing: jobs.filter((j) => j.status === "pending").length,
    offer: jobs.filter((j) => j.status === "offer").length,
    rejected: jobs.filter((j) => j.status === "rejected").length,
  };

  const filteredJobs = filter
    ? jobs.filter((j) => {
        if (filter === "interviewing") return j.status === "pending";
        if (filter === "offer") return j.status === "offer";
        if (filter === "rejected") return j.status === "rejected";
        return true;
      })
    : jobs;

  function toggleFilter(key: string) {
    setFilter((prev) => (prev === key ? null : key));
  }

  // 生成 AI 建议
  const aiSuggestion = (() => {
    if (jobs.length === 0) return null;
    const pendingJob = jobs.find((j) => j.status === "pending");
    if (pendingJob) {
      const stages = pendingJob.stages || [];
      const completedStages = stages.filter((s) => s.completed);
      if (completedStages.length >= 2) {
        const daysSinceApply = pendingJob.apply_date
          ? Math.floor(
              (Date.now() - new Date(pendingJob.apply_date).getTime()) /
                (1000 * 60 * 60 * 24)
            )
          : 0;
        if (daysSinceApply > 3) {
          return `AI 建议：${pendingJob.company} 已停留在一面阶段 ${daysSinceApply} 天，建议准备二面并主动跟进。`;
        }
      }
      const checklistPct =
        (pendingJob.checklistTotal ?? 0) > 0
          ? Math.round(
              ((pendingJob.checklistDone ?? 0) /
                (pendingJob.checklistTotal ?? 1)) *
                100
            )
          : 0;
      if (checklistPct < 50 && (pendingJob.checklistTotal ?? 0) > 0) {
        return `AI 建议：${pendingJob.company} 准备清单仅完成 ${checklistPct}%，建议优先补充准备内容。`;
      }
    }
    const offerCount = stats.offer;
    if (offerCount > 0) {
      return `恭喜获得 ${offerCount} 个 Offer！记得及时确认意向并礼貌拒绝其他岗位。`;
    }
    if (stats.total > 0) {
      return `已投递 ${stats.total} 个岗位，建议每周至少投递 3 个新岗位保持节奏。`;
    }
    return null;
  })();

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!userId) {
    return <NicknameForm onSuccess={(id) => setUserId(id)} />;
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="max-w-lg mx-auto px-4">

        {/* Header — 紧凑 */}
        <header className="pt-6 pb-5 flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              JobFlow
            </h1>
            <p className="text-[13px] text-muted-foreground mt-0.5">
              今天该推进哪一个岗位？
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem("jobflow_user_id");
              setUserId(null);
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground/60 hover:text-muted-foreground hover:bg-secondary transition-colors"
            aria-label="退出登录"
          >
            <LogOut className="h-[18px] w-[18px]" />
          </button>
        </header>

        {/* Summary Card */}
        <div className="bg-white rounded-2xl border border-border p-4 shadow-sm mb-5">
          <div className="flex items-center gap-1.5 mb-3">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-[13px] font-semibold text-foreground">本周进展</span>
          </div>
          <div className="flex items-center gap-2 text-[13px] text-muted-foreground mb-2">
            <button
              onClick={() => toggleFilter("total")}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                filter === null ? "bg-primary/10 text-primary font-medium" : "hover:bg-secondary"
              }`}
            >
              投递 {stats.total}
            </button>
            <span className="text-border">|</span>
            <button
              onClick={() => toggleFilter("interviewing")}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                filter === "interviewing" ? "bg-primary/10 text-primary font-medium" : "hover:bg-secondary"
              }`}
            >
              面试中 {stats.interviewing}
            </button>
            <span className="text-border">|</span>
            <button
              onClick={() => toggleFilter("offer")}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                filter === "offer" ? "bg-primary/10 text-primary font-medium" : "hover:bg-secondary"
              }`}
            >
              Offer {stats.offer}
            </button>
            <span className="text-border">|</span>
            <button
              onClick={() => toggleFilter("rejected")}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                filter === "rejected" ? "bg-primary/10 text-primary font-medium" : "hover:bg-secondary"
              }`}
            >
              拒绝 {stats.rejected}
            </button>
          </div>
          {aiSuggestion && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              {aiSuggestion}
            </p>
          )}
        </div>

        {/* 我的岗位 header */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15px] font-semibold text-foreground">
            我的岗位
            {filter && (
              <button
                onClick={() => setFilter(null)}
                className="ml-2 text-xs text-primary font-normal hover:underline"
              >
                清除筛选
              </button>
            )}
          </h2>
          <Link
            href="/create"
            className="flex items-center gap-1 text-[13px] text-primary font-medium hover:text-primary/80 transition-colors"
          >
            <Plus className="h-4 w-4" />
            新增岗位
          </Link>
        </div>

        {/* 岗位列表 */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="flex flex-col items-center py-14">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
              <Sparkles className="h-6 w-6 text-primary/50" />
            </div>
            <h3 className="text-[15px] font-semibold text-foreground mb-1">
              {filter ? "没有匹配的岗位" : "开始你的求职之旅"}
            </h3>
            <p className="text-[13px] text-muted-foreground text-center max-w-xs leading-relaxed">
              {filter
                ? "点击清除筛选或创建新岗位"
                : "创建第一个岗位，让 AI 帮你解析 JD、制定准备计划"}
            </p>
            <Link
              href="/create"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
            >
              <Plus className="h-4 w-4" />
              创建岗位
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} onDelete={handleDelete} />
            ))}
          </div>
        )}

      </div>

      <BottomNav />
    </div>
  );
}
