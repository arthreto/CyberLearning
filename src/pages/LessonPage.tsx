import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BlockView } from '../components/Blocks';
import { Icon } from '../components/Icon';
import { Quiz } from '../components/Quiz';
import { Rich } from '../components/Rich';
import { getModule, slugify } from '../content';
import {
  completeLesson,
  getProgress,
  lessonKey,
  saveScroll,
  uncompleteLesson,
  useProgress,
  visitLesson,
} from '../lib/progress';
import { NotFound } from './NotFound';

function scrollRatio() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

export function LessonPage() {
  const { moduleId = '', lessonId = '' } = useParams();
  const m = getModule(moduleId);
  const idx = m?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  const lesson = m && idx >= 0 ? m.lessons[idx] : undefined;
  const p = useProgress();
  const [read, setRead] = useState(0);
  const [resumed, setResumed] = useState<number | null>(null);
  const [activeH, setActiveH] = useState<string>('');
  const restoring = useRef(false);

  // Enregistre la visite et restaure la position de lecture.
  useEffect(() => {
    if (!m || !lesson) return;
    const saved = getProgress().lessons[lessonKey(m.id, lesson.id)];
    visitLesson(m.id, lesson.id);
    setResumed(null);
    if (saved?.scroll && saved.scroll > 0.05 && saved.scroll < 0.98) {
      restoring.current = true;
      const target = saved.scroll;
      // Laisse le temps aux labs chargés à la demande de prendre leur hauteur.
      const t = setTimeout(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: target * max });
        setResumed(target);
        restoring.current = false;
      }, 350);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [m, lesson]);

  // Suivi de la lecture.
  useEffect(() => {
    if (!m || !lesson) return;
    let timer: number | undefined;
    const onScroll = () => {
      const r = scrollRatio();
      setRead(r);
      if (restoring.current) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => saveScroll(m.id, lesson.id, r), 400);
      const hs = [...document.querySelectorAll<HTMLElement>('.lesson-body h2')];
      let cur = '';
      for (const h of hs) if (h.getBoundingClientRect().top < 140) cur = h.id;
      setActiveH(cur);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
  }, [m, lesson]);

  if (!m || !lesson) return <NotFound />;

  const lp = p.lessons[lessonKey(m.id, lesson.id)];
  const done = Boolean(lp?.completedAt);
  const prev = m.lessons[idx - 1];
  const next = m.lessons[idx + 1];
  const headings = lesson.blocks.filter((b) => b.type === 'h').map((b) => (b as { text: string }).text);

  return (
    <div className="lesson-layout" style={{ '--accent': m.accent } as CSSProperties}>
      <div className="read-bar" style={{ width: `${read * 100}%` }} />

      <aside className="lesson-nav">
        <Link to={`/module/${m.id}`} className="lesson-nav-module">
          <Icon name={m.icon} size={18} />
          <span>{m.title}</span>
        </Link>
        <ol>
          {m.lessons.map((l, i) => {
            const d = p.lessons[lessonKey(m.id, l.id)]?.completedAt;
            return (
              <li key={l.id}>
                <Link to={`/module/${m.id}/lecon/${l.id}`} className={`${l.id === lesson.id ? 'cur' : ''} ${d ? 'done' : ''}`}>
                  <span className="dot">{d ? <Icon name="check" size={12} /> : i + 1}</span>
                  <span>{l.title}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <Link to={`/module/${m.id}/examen`}>
              <span className="dot">
                <Icon name="flag" size={12} />
              </span>
              <span>Examen final</span>
            </Link>
          </li>
        </ol>
      </aside>

      <article className="lesson">
        <nav className="crumbs">
          <Link to="/modules">Modules</Link>
          <span>/</span>
          <Link to={`/module/${m.id}`}>{m.title}</Link>
          <span>/</span>
          <span>Leçon {idx + 1}</span>
        </nav>
        <header className="lesson-head">
          <span className="eyebrow">
            Leçon {idx + 1} sur {m.lessons.length} · {lesson.minutes} min
            {done && (
              <span className="done-tag">
                <Icon name="check" size={13} /> Terminée
              </span>
            )}
          </span>
          <h1>{lesson.title}</h1>
          <div className="objectives">
            <span className="objectives-title">Objectifs</span>
            <ul>
              {lesson.objectives.map((o) => (
                <li key={o}>
                  <Icon name="target" size={15} />
                  <Rich text={o} />
                </li>
              ))}
            </ul>
          </div>
        </header>

        {resumed !== null && (
          <div className="resume-toast">
            <Icon name="bookmark" size={15} /> Lecture reprise à {Math.round(resumed * 100)} %
            <button
              className="link"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setResumed(null);
              }}
            >
              Revenir au début
            </button>
            <button className="icon-btn" onClick={() => setResumed(null)} aria-label="Fermer">
              <Icon name="x" size={14} />
            </button>
          </div>
        )}

        <div className="lesson-body">
          {lesson.blocks.map((b, i) => (
            <BlockView key={`${lesson.id}-${i}`} block={b} qkey={`${m.id}/${lesson.id}/check/${i}`} />
          ))}
        </div>

        <section className="keypoints">
          <h2 id="a-retenir">À retenir</h2>
          <ul>
            {lesson.keyPoints.map((k) => (
              <li key={k}>
                <Icon name="check" size={16} />
                <span>
                  <Rich text={k} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lesson-quiz" id="quiz">
          <h2>Quiz de la leçon</h2>
          <p className="muted">Terminer le quiz valide la leçon. Les erreurs alimentent votre révision.</p>
          <Quiz
            key={lesson.id}
            title={lesson.title}
            items={lesson.quiz.map((q, i) => ({ key: `${m.id}/${lesson.id}/quiz/${i}`, question: q }))}
            onFinish={(score, total) => completeLesson(m.id, lesson.id, { score, total })}
            finishExtra={
              next ? (
                <Link to={`/module/${m.id}/lecon/${next.id}`} className="btn btn-primary">
                  Leçon suivante <Icon name="arrow-right" />
                </Link>
              ) : (
                <Link to={`/module/${m.id}/examen`} className="btn btn-primary">
                  Passer l'examen final <Icon name="arrow-right" />
                </Link>
              )
            }
          />
        </section>

        <footer className="lesson-foot">
          <button
            className={`btn ${done ? '' : 'btn-ghost'}`}
            onClick={() => (done ? uncompleteLesson(m.id, lesson.id) : completeLesson(m.id, lesson.id))}
          >
            <Icon name={done ? 'check' : 'flag'} size={16} />
            {done ? 'Leçon terminée' : 'Marquer comme terminée'}
          </button>
          <div className="lesson-pager">
            {prev ? (
              <Link to={`/module/${m.id}/lecon/${prev.id}`} className="pager">
                <span className="muted small">
                  <Icon name="arrow-left" size={13} /> Précédente
                </span>
                <span>{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={`/module/${m.id}/lecon/${next.id}`} className="pager pager-next">
                <span className="muted small">
                  Suivante <Icon name="arrow-right" size={13} />
                </span>
                <span>{next.title}</span>
              </Link>
            ) : (
              <Link to={`/module/${m.id}/examen`} className="pager pager-next">
                <span className="muted small">
                  Fin du module <Icon name="arrow-right" size={13} />
                </span>
                <span>Examen final</span>
              </Link>
            )}
          </div>
        </footer>
      </article>

      <aside className="toc">
        <span className="toc-title">Sur cette page</span>
        <ul>
          {headings.map((h) => (
            <li key={h}>
              <a
                href={`#${slugify(h)}`}
                className={activeH === slugify(h) ? 'cur' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(slugify(h))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                {h}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#quiz"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              Quiz
            </a>
          </li>
        </ul>
        <div className="toc-progress">
          <span>{Math.round(read * 100)} % lu</span>
        </div>
      </aside>
    </div>
  );
}
