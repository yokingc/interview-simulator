import { useState } from 'react';
import type { InterviewConfig, RoundType } from '../types';
import { FOCUS_AREA_OPTIONS } from '../types';

interface Props {
  onStart: (config: InterviewConfig) => void;
  onClose: () => void;
}

const ROUND_OPTIONS: { value: RoundType; label: string; desc: string }[] = [
  { value: 'fe-round-1', label: '前端一面', desc: '基础 + 项目深挖，约 30-45 分钟' },
  { value: 'fe-round-2', label: '前端二面', desc: '架构 + 深度，约 45-60 分钟' },
  { value: 'manager-round', label: '主管面', desc: '影响力 + 判断力，约 30-45 分钟' },
  { value: 'hr-round', label: 'HR 面', desc: '文化契合 + 职业规划，约 20-30 分钟' },
];

export function SessionConfig({ onStart, onClose }: Props) {
  const [round, setRound] = useState<RoundType>('fe-round-1');
  const [jd, setJd] = useState('');
  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [duration, setDuration] = useState<30 | 45 | 60>(45);
  const [pressure, setPressure] = useState<'normal' | 'stress'>('normal');

  function toggleFocus(area: string) {
    setFocusAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  }

  function handleStart() {
    onStart({ round, jd, focusAreas, durationTarget: duration, pressureLevel: pressure });
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>新建模拟面试</h2>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <section>
            <label className="section-label">面试轮次</label>
            <div className="round-grid">
              {ROUND_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  className={`round-card ${round === opt.value ? 'active' : ''}`}
                  onClick={() => setRound(opt.value)}
                >
                  <span className="round-name">{opt.label}</span>
                  <span className="round-desc">{opt.desc}</span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <label className="section-label">目标岗位 JD（可选）</label>
            <textarea
              className="jd-input"
              placeholder="粘贴 JD 内容，面试官会据此调整问题方向..."
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              rows={4}
            />
          </section>

          <section>
            <label className="section-label">重点考察方向（可多选）</label>
            <div className="tag-group">
              {FOCUS_AREA_OPTIONS.map((area) => (
                <button
                  key={area}
                  className={`tag ${focusAreas.includes(area) ? 'active' : ''}`}
                  onClick={() => toggleFocus(area)}
                >
                  {area}
                </button>
              ))}
            </div>
          </section>

          <div className="config-row">
            <section>
              <label className="section-label">预计时长</label>
              <div className="btn-group">
                {([30, 45, 60] as const).map((d) => (
                  <button
                    key={d}
                    className={`btn-option ${duration === d ? 'active' : ''}`}
                    onClick={() => setDuration(d)}
                  >
                    {d} 分钟
                  </button>
                ))}
              </div>
            </section>

            <section>
              <label className="section-label">压力模式</label>
              <div className="btn-group">
                <button
                  className={`btn-option ${pressure === 'normal' ? 'active' : ''}`}
                  onClick={() => setPressure('normal')}
                >
                  正常
                </button>
                <button
                  className={`btn-option stress ${pressure === 'stress' ? 'active' : ''}`}
                  onClick={() => setPressure('stress')}
                >
                  压力
                </button>
              </div>
            </section>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>取消</button>
          <button className="btn-primary" onClick={handleStart}>开始面试</button>
        </div>
      </div>
    </div>
  );
}
