/**
 * AI API 调用封装（通义千问 / DashScope）
 *
 * 使用阿里云 DashScope 的 OpenAI 兼容接口
 * 文档：https://help.aliyun.com/zh/model-studio/openai-compatibility-api
 */

const BASE_URL =
  "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions";

// 通义千问模型：qwen-plus 性价比最高，qwen-max 能力最强
// 可按需替换为 qwen-turbo / qwen-plus / qwen-max
const DEFAULT_MODEL = "qwen-plus";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
  response_format?: { type: "json_object" };
}

interface ChatResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

function getApiKey(): string {
  return process.env.DASHSCOPE_API_KEY || "";
}

async function callAI(
  messages: ChatMessage[],
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
  }
): Promise<string> {
  const apiKey = getApiKey();

  if (!apiKey || apiKey === "your_api_key_here") {
    throw new Error("未配置 DASHSCOPE_API_KEY，请在 .env.local 中填入你的通义千问 API Key");
  }

  const body: ChatRequest = {
    model: options?.model || DEFAULT_MODEL,
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 2000,
  };

  if (options?.jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const response = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI API 调用失败 (${response.status}): ${errorText}`);
  }

  const data: ChatResponse = await response.json();
  return data.choices[0]?.message?.content || "";
}

/** 解析 JSON 响应（处理 markdown 代码块包裹） */
function parseJSON<T>(text: string): T {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.slice(0, -3);
  }
  return JSON.parse(cleaned.trim()) as T;
}

// ========== 三个 AI 功能接口 ==========

/** AI 功能一：JD 解析 */
export async function analyzeJD(jd: string): Promise<{
  summary: string;
  coreSkills: string[];
  keywords: string[];
  preparationItems: string[];
}> {
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `你是一位资深的职业面试教练。用户会给你一段岗位 JD，请你：
1. 用一句话总结这个岗位的核心要求
2. 提取 5-8 个核心技术技能
3. 提取 5-10 个高频关键词（包括技术栈和软技能）
4. 列出 5-8 个需要重点准备的内容方向

请以 JSON 格式返回，结构如下：
{
  "summary": "一句话岗位总结",
  "coreSkills": ["技能1", "技能2"],
  "keywords": ["关键词1", "关键词2"],
  "preparationItems": ["准备方向1", "准备方向2"]
}`,
    },
    {
      role: "user",
      content: jd,
    },
  ];

  const result = await callAI(messages, {
    temperature: 0.3,
    jsonMode: true,
  });

  return parseJSON(result);
}

/** AI 功能二：Checklist 生成 */
export async function generateChecklist(
  jd: string,
  analysis: string
): Promise<string[]> {
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `你是一位求职准备教练。根据岗位 JD 和分析结果，生成一份面试准备清单。
清单应覆盖以下方面：
- 技术准备（算法、框架、语言特性等）
- 项目准备（项目经验梳理、STAR 案例等）
- 八股准备（计算机基础、设计模式等）
- 行为面试准备（常见行为问题）

返回格式为 JSON 数组，每项为字符串：
["准备项1", "准备项2"]
请生成 8-15 个具体的准备项。`,
    },
    {
      role: "user",
      content: `JD：${jd}\n\n分析：${analysis}`,
    },
  ];

  const result = await callAI(messages, {
    temperature: 0.5,
    jsonMode: true,
  });

  return parseJSON<string[]>(result);
}

/** AI 功能三：面试复盘 */
export async function reviewInterview(
  stage: string,
  questions: string,
  answers: string,
  selfAssessment: string
): Promise<{
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  recommendedTopics: string[];
}> {
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `你是一位面试教练。用户刚完成了一轮面试，请你帮他复盘。
根据用户提供的信息：
1. 给出综合评分（1-5星，用整数）
2. 列出 2-4 个表现好的地方
3. 列出 2-4 个不足之处
4. 给出 3-5 条具体改进建议
5. 推荐 3-5 个后续准备的知识点

返回格式为 JSON：
{
  "score": 4,
  "strengths": ["优势1", "优势2"],
  "weaknesses": ["不足1", "不足2"],
  "suggestions": ["建议1", "建议2"],
  "recommendedTopics": ["知识点1", "知识点2"]
}`,
    },
    {
      role: "user",
      content: `面试阶段：${stage}
面试问题：${questions}
我的回答：${answers}
自我评估：${selfAssessment}`,
    },
  ];

  const result = await callAI(messages, {
    temperature: 0.5,
    jsonMode: true,
  });

  return parseJSON(result);
}

/** AI 功能（Dashboard）：整体求职分析 */
export async function analyzeJobSearch(
  statsSummary: string
): Promise<string> {
  const messages: ChatMessage[] = [
    {
      role: "system",
      content:
        "你是一位求职顾问。根据用户的求职数据，提供简洁的分析和建议。2-4 句话即可，直接、有用、温暖。",
    },
    {
      role: "user",
      content: `我的求职数据：${statsSummary}\n请给我分析建议。`,
    },
  ];

  return callAI(messages, { temperature: 0.7, maxTokens: 500 });
}

/** AI 功能（Dashboard）：深度求职分析，含行业和准备进度 */
export interface JobSummary {
  company: string;
  position: string;
  status: string;
  currentStage: string;
  applyDate: string;
  checklistDone: number;
  checklistTotal: number;
  interviewsCompleted: number;
}

export async function analyzeJobSearchDeep(
  jobs: JobSummary[],
  stats: {
    total: number;
    pending: number;
    offer: number;
    rejected: number;
    interviewRate: number;
    offerRate: number;
    rejectRate: number;
    avgWaitDays: number;
  }
): Promise<string> {
  // 按行业/岗位类型分组
  const industryGroups: Record<string, JobSummary[]> = {};
  for (const j of jobs) {
    const key = inferIndustry(j.company, j.position);
    if (!industryGroups[key]) industryGroups[key] = [];
    industryGroups[key].push(j);
  }

  const jobLines = jobs.map((j) => {
    const checklistPct = j.checklistTotal > 0
      ? Math.round((j.checklistDone / j.checklistTotal) * 100)
      : 0;
    const stageLabel = STAGE_LABELS[j.currentStage as keyof typeof STAGE_LABELS] || j.currentStage;
    return `- ${j.company} | ${j.position} | 状态:${j.status} | 当前:${stageLabel} | 准备清单:${j.checklistDone}/${j.checklistTotal} (${checklistPct}%) | 已完成${j.interviewsCompleted}轮面试 | 投递于${j.applyDate}`;
  }).join("\n");

  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `你是一位资深求职教练，擅长根据具体岗位和行业给出针对性建议。

用户会提供：
1. 每个岗位的详细信息（公司、岗位、当前阶段、准备清单完成度、面试轮数）
2. 整体统计数据

请从以下维度分析，给出 3-5 条具体可执行的建议：
- **行业/岗位针对性**：根据公司类型和岗位名称推断目标行业，给出该行业特有的准备方向
- **准备清单差距**：哪些岗位的准备清单完成度低？优先补什么？
- **阶段卡点**：哪些岗位在某个阶段停留过久？可能的原因和突破方法
- **面试转化**：投递→面试→Offer 的转化率，哪里断了？
- **时间管理**：平均等待天数是否正常？是否需要调整投递策略

要求：
- 每条建议要具体到某个岗位或某类岗位
- 语气温暖但直击要害，像一位懂行的朋友
- 用中文输出，每条约 2-3 句话
- 格式：用数字序号 "1. " "2. " 开头，每条独立成段`,
    },
    {
      role: "user",
      content: `【整体数据】
投递 ${stats.total} 个岗位 | 面试率 ${stats.interviewRate}% | Offer率 ${stats.offerRate}% | 拒绝率 ${stats.rejectRate}% | 平均等待 ${stats.avgWaitDays} 天

【各岗位详情】
${jobLines}

请给分析建议。`,
    },
  ];

  return callAI(messages, { temperature: 0.6, maxTokens: 800 });
}

/** 根据公司名和岗位名推断行业标签 */
function inferIndustry(company: string, position: string): string {
  const text = `${company} ${position}`.toLowerCase();

  if (/字节|腾讯|阿里|美团|百度|京东|拼多多|快手|网易|滴滴|小红书|bilibili|抖音|微信/.test(text)) return "互联网大厂";
  if (/华为|小米|oppo|vivo|荣耀|三星|苹果|英伟达|高通|intel|amd/.test(text)) return "硬件/芯片";
  if (/银行|证券|基金|保险|金融|支付|蚂蚁|微众/.test(text)) return "金融科技";
  if (/汽车|新能源|蔚来|小鹏|理想|比亚迪|特斯拉|宁德/.test(text)) return "新能源/汽车";
  if (/外企|google|microsoft|amazon|apple|meta|airbnb|stripe/.test(text)) return "外企";
  if (/前端|后端|全栈|算法|数据|ai|ml|测试|运维|devops|安全|架构/.test(text)) return "技术研发";
  if (/产品|运营|市场|设计|销售|hr|人力/.test(text)) return "非技术岗";

  return "通用";
}

const STAGE_LABELS: Record<string, string> = {
  apply: "已投递",
  exam: "笔试",
  interview1: "一面",
  interview2: "二面",
  interview3: "三面",
  offer: "Offer",
};
