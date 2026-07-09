// ========== 数据库类型定义 ==========

/** 用户 */
export interface User {
  id: string;
  nickname: string;
  created_at: string;
}

/** 岗位状态 */
export type JobStatus = "pending" | "passed" | "rejected" | "offer";

/** 流程阶段类型 */
export type StageType =
  | "apply"
  | "exam"
  | "interview1"
  | "interview2"
  | "interview3"
  | "offer";

/** 岗位 */
export interface Job {
  id: string;
  user_id: string;
  company: string;
  position: string;
  jd: string;
  status: JobStatus;
  current_stage: StageType;
  apply_date: string;
  created_at: string;
}

/** 流程阶段 */
export interface Stage {
  id: string;
  job_id: string;
  type: StageType;
  enabled: boolean;
  completed: boolean;
  completed_at: string | null;
}

/** 准备清单 */
export interface Checklist {
  id: string;
  job_id: string;
  title: string;
  completed: boolean;
}

/** 面试复盘 */
export interface Review {
  id: string;
  job_id: string;
  stage: StageType;
  question: string;
  answer: string;
  ai_summary: string;
  created_at: string;
}

// ========== 前端辅助类型 ==========

/** 岗位卡片展示数据（含当前阶段信息） */
export interface JobWithStages extends Job {
  stages: Stage[];
  checklists: Checklist[];
}

/** AI JD 解析结果 */
export interface JDAnalysis {
  summary: string;
  coreSkills: string[];
  keywords: string[];
  preparationItems: string[];
}

/** AI 面试复盘结果 */
export interface ReviewResult {
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  recommendedTopics: string[];
}

/** 统计数据 */
export interface Stats {
  total: number;
  interviewRate: number;
  offerRate: number;
  rejectRate: number;
  avgWaitDays: number;
}

/** 阶段中文映射 */
export const STAGE_LABELS: Record<StageType, string> = {
  apply: "已投递",
  exam: "笔试",
  interview1: "一面",
  interview2: "二面",
  interview3: "三面",
  offer: "Offer",
};

/** 状态中文映射 */
export const STATUS_LABELS: Record<JobStatus, string> = {
  pending: "进行中",
  passed: "已通过",
  rejected: "已拒绝",
  offer: "已获Offer",
};

/** 状态颜色映射（使用语义 Token） */
export const STATUS_COLORS: Record<JobStatus, string> = {
  pending: "bg-info-bg text-info border-info/30",
  passed: "bg-success-bg text-success border-success/30",
  rejected: "bg-destructive-bg text-destructive border-destructive/30",
  offer: "bg-warning-bg text-warning border-warning/30",
};

/** 阶段顺序 */
export const STAGE_ORDER: StageType[] = [
  "apply",
  "exam",
  "interview1",
  "interview2",
  "interview3",
  "offer",
];
