import type { InterviewReport, StarStorySuggestion, StarStory } from '../types';
import { v4 as uuid } from 'uuid';
import { addStarStory } from '../api';
import { useState } from 'react';

interface Props {
  report: InterviewReport;
}

export function ReportCard({ report }: Props) {
  const scoreColor = (s: number) =>
    s >= 8 ? '#16a34a' : s >= 6 ? '#d97706' : '#dc2626';

  return (
    <div className="report-card">
      <div className="report-overall">
        <span className="report-score" style={{ color: scoreColor(report.overallScore) }}>
          {report.overallScore}
        </span>
        <span className="report-score-label">/ 10</span>
        <p className="report-readiness">{report.nextRoundReadiness}</p>
      </div>

      <div className="report-dimensions">
        {report.dimensions.map((d) => (
          <div key={d.name} className="dimension-item">
            <div className="dimension-header">
              <span className="dimension-name">{d.name}</span>
              <span className="dimension-score" style={{ color: scoreColor(d.score) }}>
                {d.score}/10
              </span>
            </div>
            <div className="dimension-bar">
              <div
                className="dimension-fill"
                style={{ width: `${d.score * 10}%`, background: scoreColor(d.score) }}
              />
            </div>
            <p className="dimension-comment">{d.comment}</p>
          </div>
        ))}
      </div>

      <div className="report-sections">
        <ReportSection title="亮点" items={report.highlights} type="highlight" />
        <ReportSection title="改进建议" items={report.improvements} type="improvement" />
        <ReportSection title="高风险问题" items={report.riskyQuestions} type="risk" />
        <ReportSection title="薄弱点" items={report.weakPoints} type="weak" />
      </div>

      {report.suggestedStarStories?.length > 0 && (
        <SuggestedStarStories stories={report.suggestedStarStories} />
      )}
    </div>
  );
}

function SuggestedStarStories({ stories }: { stories: StarStorySuggestion[] }) {
  const [saved, setSaved] = useState<Set<number>>(new Set());

  async function handleSave(index: number, story: StarStorySuggestion) {
    const full: StarStory = {
      id: uuid(),
      title: story.title,
      situation: story.situation,
      task: story.task,
      action: story.action,
      result: story.result,
      tags: story.tags,
      createdAt: Date.now(),
    };
    await addStarStory(full);
    setSaved((prev) => new Set(prev).add(index));
  }

  return (
    <div className="report-section report-section-star">
      <h4>从你的回答中提取的 STAR 故事（点击保存到故事库）</h4>
      <div className="star-suggestions">
        {stories.map((s, i) => (
          <div key={i} className="star-suggestion-card">
            <div className="star-suggestion-header">
              <span className="star-suggestion-title">{s.title}</span>
              <div className="star-suggestion-tags">
                {s.tags.map((t) => <span key={t} className="tag sm">{t}</span>)}
              </div>
              <button
                className={`btn-sm ${saved.has(i) ? 'btn-saved' : 'btn-primary'}`}
                onClick={() => handleSave(i, s)}
                disabled={saved.has(i)}
              >
                {saved.has(i) ? '已保存' : '保存到故事库'}
              </button>
            </div>
            <div className="star-suggestion-detail">
              <p><strong>S</strong> {s.situation}</p>
              <p><strong>T</strong> {s.task}</p>
              <p><strong>A</strong> {s.action}</p>
              <p><strong>R</strong> {s.result}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReportSection({
  title,
  items,
  type,
}: {
  title: string;
  items: string[];
  type: string;
}) {
  if (!items.length) return null;
  return (
    <div className={`report-section report-section-${type}`}>
      <h4>{title}</h4>
      <ul>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
