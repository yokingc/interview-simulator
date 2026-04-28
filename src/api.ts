import type { InterviewConfig, InterviewMessage, InterviewReport, InterviewSession, WeakPoint, StarStory } from './types';

export async function fetchSessions(): Promise<InterviewSession[]> {
  const res = await fetch('/api/sessions');
  return res.json();
}

export async function saveSession(session: InterviewSession): Promise<void> {
  await fetch('/api/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(session),
  });
}

export async function deleteSession(id: string): Promise<void> {
  await fetch(`/api/sessions/${id}`, { method: 'DELETE' });
}

export async function generateReport(messages: InterviewMessage[]): Promise<InterviewReport> {
  const res = await fetch('/api/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  });
  return res.json();
}

export async function fetchWeakPoints(): Promise<WeakPoint[]> {
  const res = await fetch('/api/sessions/weakpoints');
  return res.json();
}

export async function mergeWeakPoints(weakPoints: string[], sessionId: string): Promise<void> {
  await fetch('/api/sessions/weakpoints/merge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ weakPoints, sessionId }),
  });
}

export async function fetchStarBank(): Promise<StarStory[]> {
  const res = await fetch('/api/sessions/starbank');
  return res.json();
}

export async function addStarStory(story: StarStory): Promise<void> {
  await fetch('/api/sessions/starbank', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(story),
  });
}

export async function deleteStarStory(id: string): Promise<void> {
  await fetch(`/api/sessions/starbank/${id}`, { method: 'DELETE' });
}

export async function* streamChat(
  messages: InterviewMessage[],
  config: InterviewConfig
): AsyncGenerator<string> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, config }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`API 错误 (${res.status}): ${errText}`);
  }

  if (!res.body) {
    throw new Error('No response body');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') return;
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) throw new Error(parsed.error);
          if (parsed.text) yield parsed.text;
        } catch (e) {
          if (e instanceof Error && e.message.startsWith('API')) throw e;
          // ignore malformed chunks
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
