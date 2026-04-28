import { Router } from 'express';
import { REPORT_SYSTEM_PROMPT } from '../prompts/builder.js';
import { getActiveProvider, createClient } from '../provider.js';
import type { InterviewMessage, InterviewReport } from '../../src/types.js';

export const reportRouter = Router();

reportRouter.post('/', async (req, res) => {
  const { messages }: { messages: InterviewMessage[] } = req.body;

  const provider = getActiveProvider();
  const client = createClient(provider);
  const transcript = messages
    .map((m) => `【${m.role === 'user' ? '候选人' : '面试官'}】\n${m.content}`)
    .join('\n\n');

  try {
    const response = await client.messages.create({
      model: provider.model,
      max_tokens: 4096,
      system: REPORT_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: `以下是完整面试对话记录：\n\n${transcript}` }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      res.status(500).json({ error: 'Failed to parse report JSON' });
      return;
    }

    const report: InterviewReport = JSON.parse(jsonMatch[0]);
    // Ensure suggestedStarStories always exists
    if (!report.suggestedStarStories) report.suggestedStarStories = [];
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});
