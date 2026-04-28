import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { InterviewSession, WeakPoint, StarStory } from '../../src/types.js';

export const dataRouter = Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../../data');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJson<T>(file: string, fallback: T): T {
  const p = path.join(DATA_DIR, file);
  if (!fs.existsSync(p)) return fallback;
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

function writeJson(file: string, data: unknown) {
  ensureDataDir();
  fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2));
}

// Sessions
dataRouter.get('/', (_req, res) => {
  res.json(readJson<InterviewSession[]>('sessions.json', []));
});

dataRouter.post('/', (req, res) => {
  const sessions = readJson<InterviewSession[]>('sessions.json', []);
  const session: InterviewSession = req.body;
  const idx = sessions.findIndex((s) => s.id === session.id);
  if (idx >= 0) sessions[idx] = session;
  else sessions.unshift(session);
  writeJson('sessions.json', sessions);
  res.json({ ok: true });
});

dataRouter.delete('/:id', (req, res) => {
  const sessions = readJson<InterviewSession[]>('sessions.json', []);
  writeJson('sessions.json', sessions.filter((s) => s.id !== req.params.id));
  res.json({ ok: true });
});

// Weak points
dataRouter.get('/weakpoints', (_req, res) => {
  res.json(readJson<WeakPoint[]>('weakpoints.json', []));
});

dataRouter.post('/weakpoints/merge', (req, res) => {
  const incoming: string[] = req.body.weakPoints;
  const sessionId: string = req.body.sessionId;
  const existing = readJson<WeakPoint[]>('weakpoints.json', []);

  for (const area of incoming) {
    const found = existing.find((w) => w.area === area);
    if (found) {
      found.frequency += 1;
      found.lastSeen = Date.now();
      if (!found.sessionIds.includes(sessionId)) found.sessionIds.push(sessionId);
    } else {
      existing.push({ area, frequency: 1, lastSeen: Date.now(), sessionIds: [sessionId] });
    }
  }

  existing.sort((a, b) => b.frequency - a.frequency);
  writeJson('weakpoints.json', existing);
  res.json({ ok: true });
});

// Star bank
dataRouter.get('/starbank', (_req, res) => {
  res.json(readJson<StarStory[]>('starbank.json', []));
});

dataRouter.post('/starbank', (req, res) => {
  const stories = readJson<StarStory[]>('starbank.json', []);
  stories.unshift(req.body);
  writeJson('starbank.json', stories);
  res.json({ ok: true });
});

dataRouter.delete('/starbank/:id', (req, res) => {
  const stories = readJson<StarStory[]>('starbank.json', []);
  writeJson('starbank.json', stories.filter((s) => s.id !== req.params.id));
  res.json({ ok: true });
});
