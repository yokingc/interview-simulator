import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuid } from 'uuid';
import { fetchSessions, deleteSession, saveSession } from '../api';
import { useStore } from '../store';
import { SessionConfig } from '../components/SessionConfig';
import { WeakPointPanel } from '../components/WeakPointPanel';
import { StarBank } from '../components/StarBank';
import type { InterviewConfig, InterviewSession } from '../types';
import { ROUND_LABELS } from '../types';

type Tab = 'history' | 'weakpoints' | 'starbank';

export function Home() {
  const navigate = useNavigate();
  const { setSessions, setActiveSession } = useStore();
  const [sessions, setLocalSessions] = useState<InterviewSession[]>([]);
  const [showConfig, setShowConfig] = useState(false);
  const [tab, setTab] = useState<Tab>('history');
  const [search, setSearch] = useState('');
  const [filterRound, setFilterRound] = useState('');

  useEffect(() => {
    fetchSessions().then((data) => {
      setLocalSessions(data);
      setSessions(data);
    });
  }, [setSessions]);

  async function handleStart(config: InterviewConfig) {
    const session: InterviewSession = {
      id: uuid(),
      config,
      messages: [],
      report: null,
      status: 'active',
      createdAt: Date.now(),
      completedAt: null,
      accumulatedSeconds: 0,
    };
    await saveSession(session);
    setActiveSession(session);
    setShowConfig(false);
    navigate(`/session/${session.id}`);
  }

  async function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm('确认删除这条面试记录？')) return;
    await deleteSession(id);
    setLocalSessions((prev) => prev.filter((s) => s.id !== id));
  }

  function handleOpen(session: InterviewSession) {
    setActiveSession(session);
    if (session.status === 'active') {
      navigate(`/session/${session.id}`);
    } else if (session.report) {
      navigate(`/report/${session.id}`);
    } else {
      navigate(`/detail/${session.id}`);
    }
  }

  const filtered = sessions.filter((s) => {
    const matchRound = !filterRound || s.config.round === filterRound;
    const matchSearch =
      !search ||
      ROUND_LABELS[s.config.round].includes(search) ||
      s.config.focusAreas.some((a) => a.includes(search));
    return matchRound && matchSearch;
  });

  return (
    <div className="page-home">
      <header className="home-header">
        <h1>面试模拟器</h1>
        <button className="btn-primary" onClick={() => setShowConfig(true)}>+ 新建面试</button>
      </header>

      <div className="tab-bar">
        {(['history', 'weakpoints', 'starbank'] as Tab[]).map((t) => (
          <button
            key={t}
            className={`tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {{ history: '面试记录', weakpoints: '薄弱点', starbank: 'STAR 故事库' }[t]}
          </button>
        ))}
      </div>

      {tab === 'history' && (
        <div className="history-panel">
          <div className="filter-bar">
            <input
              className="search-input"
              placeholder="搜索..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="filter-select"
              value={filterRound}
              onChange={(e) => setFilterRound(e.target.value)}
            >
              <option value="">全部轮次</option>
              <option value="fe-round-1">前端一面</option>
              <option value="fe-round-2">前端二面</option>
              <option value="manager-round">主管面</option>
              <option value="hr-round">HR 面</option>
            </select>
          </div>

          {!filtered.length && (
            <div className="empty-state">
              <p>还没有面试记录，点击"新建面试"开始第一轮模拟。</p>
            </div>
          )}

          <div className="session-list">
            {filtered.map((s) => (
              <div key={s.id} className="session-item" onClick={() => handleOpen(s)}>
                <div className="session-main">
                  <span className={`round-badge round-${s.config.round}`}>
                    {ROUND_LABELS[s.config.round]}
                  </span>
                  <span className={`status-badge ${s.status}`}>
                    {s.status === 'completed' ? '已完成' : '进行中'}
                  </span>
                  {s.report && (
                    <span className="score-badge">{s.report.overallScore}/10</span>
                  )}
                </div>
                <div className="session-meta">
                  <span>{new Date(s.createdAt).toLocaleString('zh-CN')}</span>
                  {s.config.focusAreas.length > 0 && (
                    <span className="focus-tags">
                      {s.config.focusAreas.slice(0, 3).map((a) => (
                        <span key={a} className="tag sm">{a}</span>
                      ))}
                    </span>
                  )}
                </div>
                <button
                  className="btn-icon danger session-delete"
                  onClick={(e) => handleDelete(s.id, e)}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'weakpoints' && <WeakPointPanel />}
      {tab === 'starbank' && <StarBank />}

      {showConfig && (
        <SessionConfig onStart={handleStart} onClose={() => setShowConfig(false)} />
      )}
    </div>
  );
}
