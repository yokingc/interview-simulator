import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { ReportCard } from '../components/ReportCard';
import { ROUND_LABELS } from '../types';

export function Report() {
  const navigate = useNavigate();
  const { activeSession } = useStore();

  if (!activeSession?.report) {
    navigate('/');
    return null;
  }

  const { report, config, createdAt, completedAt, messages, accumulatedSeconds } = activeSession;
  const duration = accumulatedSeconds
    ? Math.round(accumulatedSeconds / 60)
    : completedAt && createdAt
      ? Math.round((completedAt - createdAt) / 60000)
      : null;

  return (
    <div className="page-report">
      <header className="report-header">
        <button className="btn-icon" onClick={() => navigate('/')}>←</button>
        <div>
          <h2>面试报告</h2>
          <p className="report-meta">
            {ROUND_LABELS[config.round]} · {new Date(createdAt).toLocaleDateString('zh-CN')}
            {duration && ` · ${duration} 分钟`}
            {` · ${messages.filter((m) => m.role === 'user' && !m.content.startsWith('[') ).length} 条回答`}
          </p>
        </div>
      </header>

      <div className="report-body">
        <ReportCard report={report} />

        {config.focusAreas.length > 0 && (
          <div className="report-focus">
            <h4>本轮考察方向</h4>
            <div className="tag-group">
              {config.focusAreas.map((a) => <span key={a} className="tag">{a}</span>)}
            </div>
          </div>
        )}

        <div className="report-actions">
          <button className="btn-secondary" onClick={() => navigate('/')}>返回首页</button>
          <button
            className="btn-primary"
            onClick={() => {
              const text = [
                `面试报告 — ${ROUND_LABELS[config.round]}`,
                `综合评分：${report.overallScore}/10`,
                '',
                '维度评分：',
                ...report.dimensions.map((d) => `  ${d.name}：${d.score}/10 — ${d.comment}`),
                '',
                '亮点：',
                ...report.highlights.map((h) => `  · ${h}`),
                '',
                '改进建议：',
                ...report.improvements.map((i) => `  · ${i}`),
                '',
                '高风险问题：',
                ...report.riskyQuestions.map((q) => `  · ${q}`),
                '',
                `下一轮准备度：${report.nextRoundReadiness}`,
              ].join('\n');
              navigator.clipboard.writeText(text);
              alert('报告已复制到剪贴板');
            }}
          >
            复制报告
          </button>
        </div>
      </div>
    </div>
  );
}
