import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { v4 as uuid } from 'uuid';
import { streamChat, generateReport, saveSession, mergeWeakPoints } from '../api';
import { useStore } from '../store';
import { ChatWindow } from '../components/ChatWindow';
import type { InterviewMessage } from '../types';
import { ROUND_LABELS } from '../types';

export function Session() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const store = useStore();
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [elapsed, setElapsed] = useState(() => {
    const s = useStore.getState().activeSession;
    return s?.accumulatedSeconds ?? 0;
  });
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedRef = useRef(0);
  const startedRef = useRef(false);

  // Init ref from store
  useEffect(() => {
    const s = useStore.getState().activeSession;
    elapsedRef.current = s?.accumulatedSeconds ?? 0;
    setElapsed(elapsedRef.current);
  }, []);

  function saveElapsed() {
    const s = useStore.getState().activeSession;
    if (s) {
      const updated = { ...s, accumulatedSeconds: elapsedRef.current };
      useStore.getState().setActiveSession(updated);
      saveSession(updated);
    }
  }

  useEffect(() => {
    const session = useStore.getState().activeSession;
    if (!session || session.id !== id) {
      navigate('/');
      return;
    }

    // Start timer: increment ref, sync to state for UI
    timerRef.current = setInterval(() => {
      elapsedRef.current += 1;
      setElapsed(elapsedRef.current);
    }, 1000);

    // Pause on tab hidden, resume on visible
    function handleVisibility() {
      if (document.hidden) {
        if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
        saveElapsed();
      } else {
        if (!timerRef.current) {
          timerRef.current = setInterval(() => {
            elapsedRef.current += 1;
            setElapsed(elapsedRef.current);
          }, 1000);
        }
      }
    }
    document.addEventListener('visibilitychange', handleVisibility);

    // Auto-start interview
    if (session.messages.length === 0 && !startedRef.current) {
      startedRef.current = true;
      kickoffInterview();
    }

    // Save on unmount
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (timerRef.current) clearInterval(timerRef.current);
      saveElapsed();
    };
  }, []);

  async function kickoffInterview() {
    const session = useStore.getState().activeSession;
    if (!session) return;
    const openingMsg: InterviewMessage = {
      id: uuid(),
      role: 'user',
      content: '[SYSTEM] 请开始面试，先做开场白，然后提第一个问题。',
      timestamp: Date.now(),
    };
    await sendMessages(session, [openingMsg], true);
  }

  async function sendMessages(
    sessionSnapshot: typeof store.activeSession,
    msgs: InterviewMessage[],
    isOpening = false,
  ) {
    if (!sessionSnapshot) return;
    setIsStreaming(true);
    setError(null);

    const allMessages = isOpening ? msgs : [...sessionSnapshot.messages, ...msgs];

    // Append user messages (skip for opening since it's a system message)
    if (!isOpening) {
      for (const m of msgs) store.appendMessage(m);
    }

    // Append empty assistant message to show typing indicator
    const assistantMsg: InterviewMessage = {
      id: uuid(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };
    store.appendMessage(assistantMsg);

    try {
      let hasContent = false;
      for await (const chunk of streamChat(allMessages, sessionSnapshot.config)) {
        store.updateLastAssistantMessage(chunk);
        hasContent = true;
      }
      if (!hasContent) {
        setError('面试官未返回内容，请检查网络或 API 配置后重试。');
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.error('Streaming error:', msg);
      setError(`请求失败：${msg}`);
      // Remove the empty assistant message on error
      store.removeLastMessage();
    } finally {
      store.finalizeLastAssistantMessage();
      setIsStreaming(false);
      // Persist to server
      const latest = useStore.getState().activeSession;
      if (latest) await saveSession(latest);
    }
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput('');
    const session = useStore.getState().activeSession;
    if (!session) return;
    const msg: InterviewMessage = { id: uuid(), role: 'user', content: text, timestamp: Date.now() };
    await sendMessages(session, [msg]);
  }

  async function handleReviewLast() {
    const session = useStore.getState().activeSession;
    if (!session) return;
    const msg: InterviewMessage = {
      id: uuid(),
      role: 'user',
      content: '[REVIEW_MODE] 请只点评我刚才这段回答，不要问新问题。指出扣分点、更优答法，以及如果继续追问会问什么。',
      timestamp: Date.now(),
    };
    await sendMessages(session, [msg]);
  }

  async function handleRetryLast() {
    const session = useStore.getState().activeSession;
    if (!session || session.messages.length < 2) return;
    // Remove the last assistant message and re-send the last user message
    const msgs = session.messages;
    const lastUserMsg = [...msgs].reverse().find((m) => m.role === 'user');
    if (!lastUserMsg) return;
    store.removeLastMessage();
    await sendMessages(session, [lastUserMsg]);
  }

  async function handleEnd(withReport: boolean) {
    const session = useStore.getState().activeSession;
    if (!session) return;

    if (withReport) {
      if (!confirm('确认结束面试并生成报告？')) return;
    } else {
      if (!confirm('确认结束面试？（不生成报告，仅保存对话记录）')) return;
    }

    if (timerRef.current) clearInterval(timerRef.current);

    // Save final elapsed
    const finalSession = { ...session, accumulatedSeconds: elapsedRef.current };
    store.setActiveSession(finalSession);
    await saveSession(finalSession);

    if (withReport) {
      store.setGeneratingReport(true);
      try {
        const latest = useStore.getState().activeSession;
        if (!latest) return;
        const report = await generateReport(latest.messages);
        store.setReport(report);
        const completed = { ...finalSession, status: 'completed' as const, completedAt: Date.now(), report };
        await saveSession(completed);
        if (report.weakPoints.length) {
          await mergeWeakPoints(report.weakPoints, session.id);
        }
        navigate(`/report/${session.id}`);
      } catch (e) {
        setError(`报告生成失败：${e instanceof Error ? e.message : String(e)}`);
      } finally {
        store.setGeneratingReport(false);
      }
    } else {
      // End without report: save as completed with no report
      const completed = {
        ...finalSession,
        status: 'completed' as const,
        completedAt: Date.now(),
        report: null,
      };
      await saveSession(completed);
      navigate('/');
    }
  }

  function formatTime(s: number) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  if (!store.activeSession) return null;

  const displayMessages = store.activeSession.messages.filter(
    (m) => !m.content.startsWith('[SYSTEM]') && !m.content.startsWith('[REVIEW_MODE]')
  );

  return (
    <div className="page-session">
      <header className="session-header">
        <button className="btn-icon" onClick={() => navigate('/')}>←</button>
        <div className="session-info">
          <span className="round-badge">{ROUND_LABELS[store.activeSession.config.round]}</span>
          <span className="timer">{formatTime(elapsed)}</span>
        </div>
        <div className="session-actions">
          <button
            className="btn-secondary btn-sm"
            onClick={handleReviewLast}
            disabled={isStreaming || displayMessages.length < 2}
          >
            点评上条
          </button>
          <button
            className="btn-danger btn-sm"
            onClick={() => handleEnd(false)}
            disabled={isStreaming || store.isGeneratingReport}
          >
            结束面试
          </button>
          <button
            className="btn-danger btn-sm"
            onClick={() => handleEnd(true)}
            disabled={isStreaming || store.isGeneratingReport}
          >
            {store.isGeneratingReport ? '生成报告中...' : '结束并生成报告'}
          </button>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <div className="error-actions">
            <button className="btn-sm btn-secondary" onClick={handleRetryLast} disabled={isStreaming}>
              重试
            </button>
            <button className="btn-sm btn-icon" onClick={() => setError(null)}>✕</button>
          </div>
        </div>
      )}

      <ChatWindow messages={displayMessages} isStreaming={isStreaming} />

      <div className="input-area">
        <textarea
          ref={inputRef}
          className="chat-input"
          placeholder="输入你的回答..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          rows={3}
          disabled={isStreaming}
        />
        <button
          className="btn-primary send-btn"
          onClick={handleSend}
          disabled={!input.trim() || isStreaming}
        >
          发送
        </button>
      </div>
    </div>
  );
}
