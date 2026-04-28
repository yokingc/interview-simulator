import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store';
import { generateReport, saveSession, mergeWeakPoints } from '../api';
import type { InterviewSession } from '../types';
import { ROUND_LABELS } from '../types';

export function SessionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const store = useStore();
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load session from store or from the sessions list
  const session = store.activeSession?.id === id
    ? store.activeSession
    : store.sessions.find((s) => s.id === id) ?? null;

  useEffect(() => {
    if (!session) {
      navigate('/');
    }
  }, [session, navigate]);

  if (!session) return null;

  const userMessages = session.messages.filter(
    (m) => m.role === 'user' && !m.content.startsWith('[SYSTEM]') && !m.content.startsWith('[REVIEW_MODE]')
  );
  const duration = session.accumulatedSeconds
    ? Math.round(session.accumulatedSeconds / 60)
    : session.completedAt && session.createdAt
      ? Math.round((session.completedAt - session.createdAt) / 60000)
      : null;

  async function handleGenerateReport() {
    if (generating) return;
    setGenerating(true);
    setError(null);
    try {
      const report = await generateReport(session!.messages);
      const completed: InterviewSession = {
        ...session!,
        report,
        status: 'completed',
        completedAt: session!.completedAt ?? Date.now(),
      };
      store.setActiveSession(completed);
      await saveSession(completed);
      if (report.weakPoints.length) {
        await mergeWeakPoints(report.weakPoints, session!.id);
      }
      navigate(`/report/${session!.id}`);
    } catch (e) {
      setError(`报告生成失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="page-session-detail">
      <header className="detail-header">
        <button className="btn-icon" onClick={() => navigate('/')}>←</button>
        <div>
          <h2>面试记录</h2>
          <p className="detail-meta">
            {ROUND_LABELS[session.config.round]} ·{' '}
            {new Date(session.createdAt).toLocaleString('zh-CN')}
            {duration && ` · ${duration} 分钟`}
            {` · ${userMessages.length} 条回答`}
          </p>
        </div>
      </header>

      {session.config.focusAreas.length > 0 && (
        <div className="detail-section">
          <span className="detail-label">考察方向</span>
          <div className="tag-group">
            {session.config.focusAreas.map((a) => <span key={a} className="tag sm">{a}</span>)}
          </div>
        </div>
      )}

      {session.config.jd && (
        <div className="detail-section">
          <span className="detail-label">目标 JD</span>
          <p className="detail-jd">{session.config.jd.slice(0, 200)}{session.config.jd.length > 200 ? '...' : ''}</p>
        </div>
      )}

      <div className="detail-transcript">
        {session.messages
          .filter((m) => !m.content.startsWith('[SYSTEM]') && !m.content.startsWith('[REVIEW_MODE]'))
          .map((m) => (
            <div key={m.id} className={`detail-msg detail-msg-${m.role}`}>
              <div className="detail-msg-role">{m.role === 'user' ? '你' : '面试官'}</div>
              <div className="detail-msg-content">{m.content}</div>
            </div>
          ))}
      </div>

      {error && <div className="error-banner"><span>{error}</span></div>}

      <div className="detail-actions">
        <button className="btn-secondary" onClick={() => navigate('/')}>返回首页</button>
        {!session.report && (
          <button
            className="btn-primary"
            onClick={handleGenerateReport}
            disabled={generating}
          >
            {generating ? '生成报告中...' : '补生成面试报告'}
          </button>
        )}
        <button
          className="btn-secondary"
          onClick={() => {
            const text = session!.messages
              .filter((m) => !m.content.startsWith('['))
              .map((m) => `【${m.role === 'user' ? '你' : '面试官'}】\n${m.content}`)
              .join('\n\n');
            navigator.clipboard.writeText(text);
            alert('对话记录已复制到剪贴板');
          }}
        >
          复制对话
        </button>
      </div>
    </div>
  );
}
