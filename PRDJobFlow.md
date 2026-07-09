PRD：JobFlow（MVP v1.0）

---
JobFlow 产品需求文档（PRD）
一、项目简介
产品名称
JobFlow
产品定位
JobFlow 是一款 AI 求职流程管理工具。
它帮助用户管理每一个岗位从投递到 Offer 的完整流程，并利用 AI 自动解析岗位 JD、生成准备计划、记录每轮面试复盘，让 AI 成为用户整个求职过程中的 Coach，而不仅仅是一个记录工具。
MVP 不追求覆盖所有求职场景，而是完成 "一个岗位 → 一个 Offer" 的完整闭环。

---
二、产品目标
解决求职过程中最常见的问题：
- 投递很多岗位，容易忘记进度
- 每家公司流程不同，不容易管理
- JD 很长，不知道重点准备什么
- 每轮面试结束没有及时总结
- 不知道下一步应该准备什么
目标：
帮助用户持续推进每一个岗位，而不是简单记录。

---
三、MVP范围
本版本仅实现以下能力：
✅ 昵称注册
✅ 创建岗位
✅ AI解析JD
✅ 自动生成准备Checklist
✅ Pipeline流程管理
✅ 更新流程状态
✅ AI面试复盘
✅ 数据统计Dashboard
不做：
- PDF解析
- OCR
- 文件上传
- 简历管理
- 邮件同步
- 自动投递
- 多端同步
- 分享功能
- 社区功能

---
四、技术栈
Frontend
- Next.js 15
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
Backend
Supabase
包含：
- PostgreSQL
- Supabase 只负责数据库存储。MVP 阶段不做邮箱登录，也不做真实账号系统。用户首次进入时输入昵称，系统在 users 表中创建一个本地用户记录，并将 user_id 存入 localStorage。
- Row Level Security
AI
OpenRouter API
默认模型：
Claude Sonnet / GPT-4.1
部署：
Vercel
要求：
整个项目采用响应式设计。
优先适配手机。

---
五、数据库设计
User
id

nickname

created_at

---
Job
id

user_id

company

position

jd

status

current_stage

apply_date

created_at
status
pending

passed

rejected

offer

---
Stage
每一个岗位拥有一个流程。
id

job_id

type

enabled

completed

completed_at
type
apply

exam

interview1

interview2

interview3

offer
enabled 表示：
有些公司没有笔试
有些没有三面
允许关闭。

---
Checklist
id

job_id

title

completed
AI自动生成。

---
Review
id

job_id

stage

question

answer

ai_summary

created_at
保存每一次面试复盘。

---
六、页面设计

---
页面1：首页（Pipeline）
默认首页。
顶部：
JobFlow
下面显示统计：
投递

面试中

Offer

拒绝
下面为岗位列表。
每一个岗位是一张卡片。
例如：
腾讯

前端开发

当前阶段：

二面

────────────

✓ 投递

✓ 笔试

✓ 一面

● 二面

○ 三面

○ Offer
卡片底部显示：
AI建议：

准备React性能优化
右下角：
Floating Button
+
点击进入创建岗位。

---
页面2：创建岗位
输入：
公司
岗位
JD
投递日期
按钮：
AI解析JD
点击后：
调用AI。
自动生成：
岗位重点：
React

TypeScript

性能优化

算法
自动生成：
Checklist：
□ React

□ TS

□ 算法

□ 项目介绍
保存岗位。

---
页面3：岗位详情
顶部：
公司
岗位
当前状态
例如：
腾讯

前端开发

二面
下面：
Pipeline
采用纵向Timeline。
例如：
✓ 已投递

↓

✓ 笔试

↓

✓ 一面

↓

● 二面

↓

○ 三面

↓

○ Offer
点击任意阶段。
可以：
完成
恢复
跳过
关闭
例如：
三面不存在。
直接关闭。

---
下面：
Checklist
例如：
☐ React

☑ 算法

☐ 项目介绍
支持点击完成。
下面：
AI岗位分析。
例如：
岗位重点：

React

TS

性能优化

CI/CD

---
页面4：AI面试复盘
选择：
当前阶段。
例如：
二面
输入：
今天问了什么？

我的回答如何？

我觉得哪里不会？
点击：
生成AI复盘
AI返回：
表现：

⭐⭐⭐⭐

优势：

项目经验表达不错

不足：

缓存回答不够深入

建议：

准备Redis

准备高并发

推荐知识：

缓存穿透

缓存雪崩
保存。

---
页面5：统计Dashboard
展示：
总投递

面试率

Offer率

拒绝率

平均等待天数
下面：
AI分析。
例如：
你最近Java岗位通过率明显高于前端岗位。

建议继续重点投递Java岗位。

Redis相关问题出现频率较高。

建议优先准备缓存专题。

---
七、AI功能
仅保留三个AI能力。

---
AI功能一：JD解析
输入：
岗位JD。
输出：
岗位简介

核心技能

高频关键词

需要准备内容

---
AI功能二：Checklist生成
根据JD生成：
□ 技术准备

□ 项目准备

□ 八股准备

□ 行为面试准备
用户可以修改。

---
AI功能三：面试复盘
输入：
用户描述。
输出：
总结

优势

不足

建议

推荐准备方向
保存到数据库。

---
八、UI风格
整体风格参考：
- Linear
- Notion
- Apple Human Interface
要求：
- 大留白
- 圆角卡片
- 浅灰背景
- 紫色作为品牌色
- 不使用复杂渐变
- 卡片阴影轻微
- 动效简洁
- 手机优先
关键词：
- 温暖
- 干净
- 卡片式
- 不要太科技感
- 不要太复杂

---
九、MVP完成标准（Acceptance Criteria）
用户首次进入应用后，可以：
1. 输入昵称完成注册。
2. 创建一个新的岗位。
3. 粘贴岗位 JD，AI 自动解析并生成准备清单。
4. 查看岗位详情和完整 Pipeline。
5. 更新当前面试阶段，支持开启/关闭笔试、二面、三面等流程节点。
6. 勾选和管理准备 Checklist。
7. 在每轮面试结束后填写内容并生成 AI 复盘。
8. 在首页查看所有岗位进度，在统计页查看整体求职数据和 AI 建议。
9. 所有数据持久化保存到 Supabase。
10. 页面支持移动端访问，并可部署到 Vercel。

---
给 Claude Code 的开发要求（非常重要）

请严格按照以下要求实现：

1. 先扫描当前项目结构和已有代码，不要立即修改代码。
2. 先输出：
  - 当前项目技术栈判断
  - 实现计划
  - 需要新增/修改的文件列表
  - 可能的风险点
3. 等我确认后，再开始编码。
4. 每次只完成一个阶段，不要一次性大范围重构。
5. 不要随意删除现有依赖、组件、配置文件或 Supabase 配置。
6. 使用 Next.js App Router + TypeScript。
7. 使用 Tailwind CSS + shadcn/ui 构建 UI。
8. 使用 Supabase 作为数据库和认证服务，仅支持昵称匿名登录，无邮箱注册。
9. 使用 OpenRouter API 调用大模型，实现 JD 解析、Checklist 生成和面试复盘。
10. 所有页面采用响应式设计，优先保证移动端体验，同时兼容桌面端。
11. 代码遵循组件化设计，每个页面拆分为独立组件，例如 JobCard、Timeline、Checklist、ReviewCard、StatsCard。
12. 使用 Server Actions 或 Route Handlers 处理后端逻辑。
13. 保持代码结构清晰、易维护，确保 MVP 可以直接部署到 Vercel。