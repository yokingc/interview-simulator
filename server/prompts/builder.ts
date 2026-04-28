import type { InterviewConfig } from '../../src/types.js';
import { BASE_PROMPT } from './base.js';
import { ROUND_PROMPTS, STRESS_MODE_ADDENDUM, SCORING_CRITERIA } from './rounds.js';

export function buildSystemPrompt(config: InterviewConfig): string {
  const parts = [BASE_PROMPT, ROUND_PROMPTS[config.round]];

  if (config.jd) {
    parts.push(`## 目标岗位 JD\n\n${config.jd}`);
  }

  if (config.focusAreas.length > 0) {
    parts.push(`## 本轮重点考察方向\n\n${config.focusAreas.join('、')}\n\n请在面试中优先围绕以上方向展开追问。`);
  }

  if (config.durationTarget) {
    const questionCount = config.durationTarget === 30 ? '4-5' : config.durationTarget === 45 ? '6-8' : '8-10';
    parts.push(`## 时长控制\n\n目标时长 ${config.durationTarget} 分钟，大约提问 ${questionCount} 个主问题（含追问）。`);
  }

  if (config.pressureLevel === 'stress') {
    parts.push(STRESS_MODE_ADDENDUM);
  }

  parts.push(SCORING_CRITERIA);

  return parts.join('\n\n---\n\n');
}

export const REPORT_SYSTEM_PROMPT = `你是一位专业的面试评估专家。请根据提供的完整面试对话记录，生成一份结构化的面试评估报告。

要求：
1. 客观评估，不要过度美化
2. 评分要有区分度，不要全部给高分
3. 改进建议要具体可操作
4. 高风险问题要真实反映候选人的薄弱点
5. 从候选人的回答中提取可以整理为 STAR 故事的素材

请严格按照以下 JSON 格式输出，不要有任何其他文字：

{
  "overallScore": <1-10的整数>,
  "dimensions": [
    {"name": "技术深度", "score": <1-10>, "comment": "<具体点评>"},
    {"name": "项目表达", "score": <1-10>, "comment": "<具体点评>"},
    {"name": "架构思维", "score": <1-10>, "comment": "<具体点评>"},
    {"name": "沟通能力", "score": <1-10>, "comment": "<具体点评>"},
    {"name": "压力应对", "score": <1-10>, "comment": "<具体点评>"}
  ],
  "highlights": ["<亮点1>", "<亮点2>", "<亮点3>"],
  "improvements": ["<改进建议1>", "<改进建议2>", "<改进建议3>"],
  "riskyQuestions": ["<下次面试可能被追问的高风险问题1>", "<高风险问题2>"],
  "weakPoints": ["<薄弱点1>", "<薄弱点2>"],
  "nextRoundReadiness": "<一句话评估是否可以进入下一轮，以及主要风险>",
  "suggestedStarStories": [
    {"title": "<故事标题>", "situation": "<背景>", "task": "<任务>", "action": "<行动>", "result": "<结果，带数字>", "tags": ["<标签1>", "<标签2>"]}
  ]
}

suggestedStarStories 说明：
- 从候选人回答中提取 1-3 个值得整理为 STAR 的故事
- 每个故事的 result 必须尽量量化（数字、百分比、时间）
- tags 用于分类，如：AI工程化、架构、治理、业务影响
- 如果候选人回答中没有值得提取的故事，返回空数组 []`;
