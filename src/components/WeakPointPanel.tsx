import { useEffect, useState } from 'react';
import { fetchWeakPoints } from '../api';
import type { WeakPoint } from '../types';

export function WeakPointPanel() {
  const [points, setPoints] = useState<WeakPoint[]>([]);

  useEffect(() => {
    fetchWeakPoints().then(setPoints);
  }, []);

  if (!points.length) {
    return (
      <div className="weak-panel empty">
        <p>完成面试并生成报告后，薄弱点会自动汇总到这里。</p>
      </div>
    );
  }

  return (
    <div className="weak-panel">
      <h3>薄弱点追踪</h3>
      <p className="weak-subtitle">跨 session 高频薄弱点，优先针对性练习</p>
      <div className="weak-list">
        {points.map((p) => (
          <div key={p.area} className="weak-item">
            <div className="weak-header">
              <span className="weak-area">{p.area}</span>
              <span className="weak-freq">出现 {p.frequency} 次</span>
            </div>
            <div className="weak-bar">
              <div
                className="weak-fill"
                style={{ width: `${Math.min(p.frequency * 20, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
