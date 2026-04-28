# 面试模拟器 (Interview Simulator)

一款基于 AI 的前端面试模拟训练工具，通过大语言模型扮演资深面试官，帮助候选人进行高仿真的面试练习、实时评分与能力复盘。

## 项目背景

面试准备中最难解决的问题不是"知识不够"，而是"不知道自己的回答在面试官耳中是什么水平"。本项目通过精心设计的 prompt 体系，让 AI 以真实面试官的标准来追问、施压、评分，帮助候选人在安全环境中反复打磨回答质量。

## 核心功能

### 1. 多轮次面试模拟

支持 4 种面试轮次，每轮有独立的考察目标和追问策略：

| 轮次 | 考察重点 |
|------|---------|
| **前端一面** | 基础扎实度 + 项目真实性（JS 基础、React、TS、工程化） |
| **前端二面** | 架构能力 + 技术深度 + 工程判断力（系统设计、trade-off） |
| **主管面** | 影响力、判断力、成长潜力（资源协调、风险识别、定级评估） |
| **HR 面** | 文化契合度、职业规划、稳定性（离职动机、自我认知） |

### 2. 灵活的面试配置

- **目标岗位 JD**：粘贴 JD，面试官会结合岗位要求提问
- **重点考察方向**：可选 AI 工程化、H5 化、工程治理、架构设计、监控埋点、性能优化等 9 个方向
- **时长控制**：30 / 45 / 60 分钟，自动调整提问数量
- **压力模式**：开启后面试官会加大追问力度，质疑数据真实性

### 3. 实时流式对话

- 基于 SSE (Server-Sent Events) 的流式输出，面试官回答逐字显示
- 每次回答后自动给出四维评分：`准确性 / 深度 / 表达 / 面试感`
- 支持"点评上条"功能，对单条回答进行深度剖析
- 面试计时器，切换标签页自动暂停

### 4. 结构化面试报告

面试结束后，AI 自动生成评估报告，包含：

- **综合评分** (1-10)
- **五维评分**：技术深度、项目表达、架构思维、沟通能力、压力应对
- **亮点与改进建议**
- **高风险问题**：下次面试可能被追问的薄弱点
- **下一轮准备度评估**
- **STAR 故事建议**：从对话中提取可整理的 STAR 素材

### 5. 薄弱点追踪

- 自动从每次面试报告中提取薄弱点
- 跨 session 聚合统计出现频率
- 帮助定位最需要补强的方向

### 6. STAR 故事库

- 收集面试中产生的 STAR (Situation-Task-Action-Result) 故事素材
- 支持标签分类管理
- 逐步积累形成个人面试素材库

## 技术架构

```
┌──────────────────────────────────────────────┐
│                   前端 (Vite + React)          │
│  React 19 + TypeScript + Zustand + Router    │
│  页面：Home / Session / Report / Detail      │
│  组件：ChatWindow / ReportCard / SessionConfig│
│        WeakPointPanel / StarBank             │
├──────────────────────────────────────────────┤
│                   后端 (Express)              │
│  /api/chat    → 流式对话 (SSE)               │
│  /api/report  → 面试报告生成                  │
│  /api/sessions → 数据持久化 (JSON 文件)       │
├──────────────────────────────────────────────┤
│               AI Provider (可切换)            │
│  primary：Claude claude-sonnet-4-6             │
│  fallback：小米 mimo-v2.5-pro                 │
│  统一使用 Anthropic SDK 兼容格式              │
└──────────────────────────────────────────────┘
```

### 技术栈

| 层级 | 技术选型 |
|------|---------|
| 前端框架 | React 19 + TypeScript |
| 状态管理 | Zustand |
| 路由 | React Router v7 |
| 构建工具 | Vite 8 |
| 后端 | Express 5 + Node.js |
| AI SDK | @anthropic-ai/sdk |
| 数据持久化 | JSON 文件 (data/ 目录) |

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并填写 API 配置：

```env
# 主要 Provider
PRIMARY_API_KEY=your_api_key
PRIMARY_BASE_URL=your_base_url
PRIMARY_MODEL=claude-sonnet-4-6

# 备用 Provider（可选）
FALLBACK_API_KEY=your_fallback_key
FALLBACK_BASE_URL=your_fallback_url
FALLBACK_MODEL=mimo-v2.5-pro

# 激活的 Provider：primary 或 fallback
ACTIVE_PROVIDER=primary
```

### 3. 启动开发环境

```bash
npm run dev
```

该命令会同时启动：
- 前端开发服务器：`http://localhost:5173`
- 后端 API 服务器：`http://localhost:3001`

## 项目结构

```
interview-simulator/
├── src/                    # 前端源码
│   ├── pages/              # 页面组件
│   │   ├── Home.tsx        # 首页（面试记录/薄弱点/STAR故事库）
│   │   ├── Session.tsx     # 面试对话页
│   │   ├── Report.tsx      # 面试报告页
│   │   └── SessionDetail.tsx
│   ├── components/         # 通用组件
│   │   ├── ChatWindow.tsx  # 对话窗口
│   │   ├── ReportCard.tsx  # 报告卡片
│   │   ├── SessionConfig.tsx # 面试配置弹窗
│   │   ├── WeakPointPanel.tsx # 薄弱点面板
│   │   └── StarBank.tsx    # STAR 故事库
│   ├── store.ts            # Zustand 状态管理
│   ├── api.ts              # API 请求层
│   └── types.ts            # TypeScript 类型定义
├── server/                 # 后端源码
│   ├── index.ts            # Express 入口
│   ├── provider.ts         # AI Provider 配置与切换
│   ├── prompts/            # Prompt 工程
│   │   ├── base.ts         # 基础 prompt（候选人背景 + 面试官行为准则）
│   │   ├── rounds.ts       # 各轮次 prompt + 压力模式 + 评分标准
│   │   └── builder.ts      # Prompt 组装器 + 报告 prompt
│   └── routes/             # API 路由
│       ├── chat.ts         # 流式对话
│       ├── report.ts       # 报告生成
│       └── data.ts         # 数据持久化
├── data/                   # 数据存储
│   ├── sessions.json       # 面试记录
│   └── weakpoints.json     # 薄弱点统计
└── package.json
```

## 使用流程

```
新建面试 → 选择轮次/方向/时长 → 与 AI 面试官对话
    ↓                              ↓
  压力模式可选                每条回答实时评分
    ↓                              ↓
结束面试 → 生成结构化报告 → 提取薄弱点 + STAR 故事
    ↓                              ↓
薄弱点跨 session 追踪          故事库逐步积累
```
