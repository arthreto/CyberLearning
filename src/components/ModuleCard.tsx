import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { Module } from '../content/types';
import { useProgress } from '../lib/progress';
import { moduleStats } from '../lib/stats';
import { Icon } from './Icon';

export function Ring({ ratio, size = 44, stroke = 4, color }: { ratio: number; size?: number; stroke?: number; color?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="ring" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="ring-bg" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        strokeWidth={stroke}
        className="ring-fg"
        style={{ stroke: color }}
        strokeDasharray={c}
        strokeDashoffset={c * (1 - ratio)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

export function ModuleCard({ module: m }: { module: Module }) {
  const p = useProgress();
  const s = moduleStats(m, p);
  const minutes = m.lessons.reduce((n, l) => n + l.minutes, 0);
  return (
    <Link to={`/module/${m.id}`} className="module-card" style={{ '--accent': m.accent } as CSSProperties}>
      <div className="module-card-top">
        <span className="module-icon">
          <Icon name={m.icon} size={22} />
        </span>
        <div className="module-ring">
          <Ring ratio={s.ratio} color={m.accent} />
          {s.completed ? <Icon name="trophy" size={16} /> : <span>{Math.round(s.ratio * 100)}%</span>}
        </div>
      </div>
      <h3>{m.title}</h3>
      <p>{m.tagline}</p>
      <div className="module-meta">
        <span className={`level level-${m.level.slice(0, 3).toLowerCase()}`}>{m.level}</span>
        <span>
          <Icon name="book" size={14} /> {m.lessons.length} leçons
        </span>
        <span>
          <Icon name="clock" size={14} /> {Math.round(minutes / 5) * 5} min
        </span>
      </div>
    </Link>
  );
}
