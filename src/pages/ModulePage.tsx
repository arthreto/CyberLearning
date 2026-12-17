import type { CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Ring } from '../components/ModuleCard';
import { sevClass } from '../components/VulnCard';
import { getModule, vulns } from '../content';
import { lessonKey, PASS_RATIO, useProgress } from '../lib/progress';
import { moduleStats } from '../lib/stats';
import { NotFound } from './NotFound';

export function ModulePage() {
  const { moduleId = '' } = useParams();
  const m = getModule(moduleId);
  const p = useProgress();
  if (!m) return <NotFound />;
  const s = moduleStats(m, p);
  const exam = p.exams[m.id];
  const minutes = m.lessons.reduce((n, l) => n + l.minutes, 0);
  const modVulns = vulns.filter((v) => v.module.id === m.id);
  const allDone = s.done === s.total;

  return (
    <div className="page" style={{ '--accent': m.accent } as CSSProperties}>
      <nav className="crumbs">
        <Link to="/modules">Modules</Link>
        <span>/</span>
        <span>{m.title}</span>
      </nav>
      <header className="module-hero">
        <span className="module-hero-icon">
          <Icon name={m.icon} size={34} />
        </span>
        <div className="module-hero-text">
          <span className="eyebrow">
            {m.category} · {m.level}
          </span>
          <h1>{m.title}</h1>
          <p className="lead">{m.description}</p>
          <div className="module-meta big">
            <span>
              <Icon name="book" size={15} /> {m.lessons.length} leçons
            </span>
            <span>
              <Icon name="clock" size={15} /> {Math.round(minutes / 5) * 5} min
            </span>
            <span>
              <Icon name="bug" size={15} /> {modVulns.length} fiches failles
            </span>
            <span>
              <Icon name="flag" size={15} /> Examen : {m.exam.length} questions
            </span>
          </div>
          {m.prerequisites?.length ? (
            <p className="muted small">
              Prérequis :{' '}
              {m.prerequisites.map((id, i) => {
                const pm = getModule(id);
                return (
                  <span key={id}>
                    {i > 0 && ', '}
                    {pm ? <Link to={`/module/${id}`}>{pm.title}</Link> : id}
                  </span>
                );
              })}
            </p>
          ) : null}
          <div className="row gap">
            <Link to={`/module/${m.id}/lecon/${s.nextLessonId}`} className="btn btn-primary btn-lg">
              <Icon name="play" size={16} />
              {!s.started ? 'Commencer' : allDone ? 'Relire le module' : 'Continuer'}
            </Link>
            <Link to={`/module/${m.id}/fiche`} className="btn btn-lg">
              <Icon name="layers" size={16} /> Fiche de révision
            </Link>
          </div>
        </div>
        <div className="module-hero-ring">
          <Ring ratio={s.ratio} size={120} stroke={8} color={m.accent} />
          <div>
            <strong>{Math.round(s.ratio * 100)}%</strong>
            <span>
              {s.done}/{s.total} leçons
            </span>
          </div>
        </div>
      </header>

      <section>
        <h2 className="section-title">Programme</h2>
        <ol className="lesson-list">
          {m.lessons.map((l, i) => {
            const lp = p.lessons[lessonKey(m.id, l.id)];
            const done = Boolean(lp?.completedAt);
            return (
              <li key={l.id}>
                <Link to={`/module/${m.id}/lecon/${l.id}`} className={`lesson-row ${done ? 'done' : ''}`}>
                  <span className="lesson-num">{done ? <Icon name="check" size={16} /> : i + 1}</span>
                  <span className="lesson-main">
                    <span className="lesson-title">{l.title}</span>
                    <span className="lesson-obj">{l.objectives.join(' · ')}</span>
                  </span>
                  <span className="lesson-side">
                    {lp?.quizTotal !== undefined && (
                      <span className="pill">
                        Quiz {lp.quizBest}/{lp.quizTotal}
                      </span>
                    )}
                    {!done && lp?.scroll && lp.scroll > 0.05 ? (
                      <span className="pill pill-accent">En cours</span>
                    ) : null}
                    <span className="muted small">{l.minutes} min</span>
                  </span>
                </Link>
              </li>
            );
          })}
          <li>
            <Link to={`/module/${m.id}/examen`} className={`lesson-row exam-row ${exam?.passedAt ? 'done' : ''}`}>
              <span className="lesson-num">
                <Icon name={exam?.passedAt ? 'trophy' : 'flag'} size={16} />
              </span>
              <span className="lesson-main">
                <span className="lesson-title">Examen final</span>
                <span className="lesson-obj">
                  {m.exam.length} questions de mise en situation · {Math.round(PASS_RATIO * 100)} % pour valider le module
                </span>
              </span>
              <span className="lesson-side">
                {exam ? (
                  <span className={`pill ${exam.passedAt ? 'pill-good' : ''}`}>
                    Meilleur score {exam.best}/{exam.total}
                  </span>
                ) : (
                  <span className="muted small">{allDone ? 'Disponible' : 'Conseillé après les leçons'}</span>
                )}
              </span>
            </Link>
          </li>
        </ol>
      </section>

      {modVulns.length > 0 && (
        <section>
          <div className="section-head">
            <h2 className="section-title">Failles étudiées dans ce module</h2>
            <Link to={`/failles?m=${m.id}`} className="link">
              Toutes les fiches <Icon name="arrow-right" size={14} />
            </Link>
          </div>
          <div className="vuln-chips">
            {modVulns.map((v) => (
              <Link key={v.vuln.id} to={`/failles?f=${v.vuln.id}`} className={`vuln-chip ${sevClass[v.vuln.severity]}`}>
                <Icon name="bug" size={14} />
                {v.vuln.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
