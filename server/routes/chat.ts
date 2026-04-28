import { Router } from 'express';
import { buildSystemPrompt } from '../prompts/builder.js';
import { getActiveProvider, createClient } from '../provider.js';
import type { InterviewConfig, InterviewMessage } from '../../src/types.js';

export const chatRouter = Router();

chatRouter.post('/', async (req, res) => {
  const { messages, config }: { messages: InterviewMessage[]; config: InterviewConfig } = req.body;

  const provider = getActiveProvider();
  const client = createClient(provider);
  const systemPrompt = buildSystemPrompt(config);
  const apiMessages = messages.map((m) => ({ role: m.role, content: m.content }));

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const stream = client.messages.stream({
      model: provider.model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: apiMessages,
    });

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        res.write(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: String(err) })}\n\n`);
    res.end();
  }
});
