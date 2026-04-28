import { useEffect, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { fetchStarBank, addStarStory, deleteStarStory } from '../api';
import type { StarStory } from '../types';

export function StarBank() {
  const [stories, setStories] = useState<StarStory[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: '', situation: '', task: '', action: '', result: '', tags: '' });
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    fetchStarBank().then(setStories);
  }, []);

  async function handleAdd() {
    const story: StarStory = {
      id: uuid(),
      title: form.title,
      situation: form.situation,
      task: form.task,
      action: form.action,
      result: form.result,
      tags: form.tags.split(/[,，]/).map((t) => t.trim()).filter(Boolean),
      createdAt: Date.now(),
    };
    await addStarStory(story);
    setStories((prev) => [story, ...prev]);
    setAdding(false);
    setForm({ title: '', situation: '', task: '', action: '', result: '', tags: '' });
  }

  async function handleDelete(id: string) {
    await deleteStarStory(id);
    setStories((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <div className="star-bank">
      <div className="star-header">
        <h3>STAR 故事库</h3>
        <button className="btn-primary btn-sm" onClick={() => setAdding(true)}>+ 添加故事</button>
      </div>

      {adding && (
        <div className="star-form">
          <input placeholder="故事标题" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea placeholder="Situation — 背景" value={form.situation} onChange={(e) => setForm({ ...form, situation: e.target.value })} rows={2} />
          <textarea placeholder="Task — 任务" value={form.task} onChange={(e) => setForm({ ...form, task: e.target.value })} rows={2} />
          <textarea placeholder="Action — 行动" value={form.action} onChange={(e) => setForm({ ...form, action: e.target.value })} rows={3} />
          <textarea placeholder="Result — 结果（带数字）" value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })} rows={2} />
          <input placeholder="标签（逗号分隔）" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <div className="star-form-actions">
            <button className="btn-secondary btn-sm" onClick={() => setAdding(false)}>取消</button>
            <button className="btn-primary btn-sm" onClick={handleAdd} disabled={!form.title}>保存</button>
          </div>
        </div>
      )}

      {!stories.length && !adding && (
        <p className="empty-hint">还没有故事，点击"添加故事"开始沉淀你的 STAR 素材。</p>
      )}

      <div className="star-list">
        {stories.map((s) => (
          <div key={s.id} className="star-card">
            <div className="star-card-header" onClick={() => setExpanded(expanded === s.id ? null : s.id)}>
              <span className="star-title">{s.title}</span>
              <div className="star-tags">
                {s.tags.map((t) => <span key={t} className="tag">{t}</span>)}
              </div>
              <button className="btn-icon danger" onClick={(e) => { e.stopPropagation(); handleDelete(s.id); }}>✕</button>
            </div>
            {expanded === s.id && (
              <div className="star-detail">
                <p><strong>S</strong> {s.situation}</p>
                <p><strong>T</strong> {s.task}</p>
                <p><strong>A</strong> {s.action}</p>
                <p><strong>R</strong> {s.result}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
