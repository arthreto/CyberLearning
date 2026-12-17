import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Quiz, type QuizItem } from '../components/Quiz';
import { modules, questionIndex, type QuestionRef } from '../content';
import { isDue, useProgress } from '../lib/progress';
import { moduleStats } from '../lib/stats';

const BOX_LABELS = ['À revoir', 'Récente', 'En progrès', 'Presque acquise', 'Maîtrisée'];

function toItem(r: QuestionRef): QuizItem {
  return {
    key: r.key,
    question: r.question,
    context: (
      <div className="q-context">
        <Icon name={r.module.icon} size={14} /> {r.module.title}
        {r.lesson ? ` · ${r.lesson.title}` : ' · Examen'}
      </div>
    ),
  };
}

function pick<T>(arr: T[], n: number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

export function ReviewPage() {
  const p = useProgress();
  const [session, setSession] = useState<{ items: QuizItem[]; label: string } | null>(null);
  const [selected, setSelected] = useState<string[]>([]);

  const tracked = Object.entries(p.questions).filter(([k]) => questionIndex.has(k));
  const due = tracked.filter(([, s]) => s.box < 4 && isDue(s));
  const boxes = [0, 1, 2, 3, 4].map((b) => tracked.filter(([, s]) => s.box === b).length);
  const startedModules = modules.filter((m) => moduleStats(m, p).started);

  const startDue = () => {
    const keys = [...due]
      .sort((a, b) => a[1].box - b[1].box || a[1].lastAt - b[1].lastAt)
      .slice(0, 15)
      .map(([k]) => k);
    setSession({ label: 'File de révision', items: keys.map((k) => toItem(questionIndex.get(k)!)) });
  };

  const startFree = () => {
    const ids = selected.length ? selected : startedModules.map((m) => m.id);
    const pool = [...questionIndex.values()].filter((r) => ids.includes(r.module.id));
    setSession({ label: 'Entraînement libre', items: pick(pool, 12).map(toItem) });
  };

  if (session) {
    return (
      <div className="page narrow">
        <header className="page-head">
          <span className="eyebrow">Révision</span>
          <h1>{session.label}</h1>
        </header>
        <Quiz
          items={session.items}
          shuffle
          finishExtra={
            <button className="btn btn-primary" onClick={() => setSession(null)}>
              Retour à la révision
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <span className="eyebrow">Mémorisation</span>
        <h1>Révision</h1>
        <p className="lead">
          Chaque erreur entre dans une file de révision espacée. Une question juste remonte d'une boîte et revient plus
          tard ; une erreur la renvoie au début. Après quatre bonnes réponses successives, elle est maîtrisée.
        </p>
      </header>

      <div className="review-grid">
        <section className="panel">
          <span className="eyebrow">
            <Icon name="repeat" size={14} /> File de révision
          </span>
          <h2 className="panel-num">{due.length}</h2>
          <p className="muted">question{due.length > 1 ? 's' : ''} à revoir maintenant</p>
          <div className="boxes">
            {boxes.map((n, i) => (
              <div key={i} className={`box box-${i}`}>
                <strong>{n}</strong>
                <span>{BOX_LABELS[i]}</span>
              </div>
            ))}
          </div>
          <button className="btn btn-primary btn-lg" disabled={!due.length} onClick={startDue}>
            <Icon name="play" size={16} /> Lancer la révision
          </button>
          {!tracked.length && (
            <p className="muted small">Faites quelques quiz : les questions manquées apparaîtront ici.</p>
          )}
        </section>

        <section className="panel">
          <span className="eyebrow">
            <Icon name="zap" size={14} /> Entraînement libre
          </span>
          <h3>12 questions tirées au hasard</h3>
          <p className="muted">
            Parmi les quiz et examens des modules choisis
            {selected.length ? '' : startedModules.length ? ' (par défaut : modules commencés)' : ''}.
          </p>
          <div className="chips wrap">
            {modules.map((m) => (
              <button
                key={m.id}
                className={`chip ${selected.includes(m.id) ? 'active' : ''}`}
                onClick={() =>
                  setSelected((s) => (s.includes(m.id) ? s.filter((x) => x !== m.id) : [...s, m.id]))
                }
              >
                {m.title}
              </button>
            ))}
          </div>
          <button
            className="btn btn-primary btn-lg"
            disabled={!selected.length && !startedModules.length}
            onClick={startFree}
          >
            <Icon name="play" size={16} /> Commencer
          </button>
          {!selected.length && !startedModules.length && (
            <p className="muted small">
              Choisissez au moins un module ou <Link to="/modules">commencez un cours</Link>.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

