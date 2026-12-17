import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Quiz } from '../components/Quiz';
import { getModule } from '../content';
import { PASS_RATIO, recordExam, setLast, useProgress } from '../lib/progress';
import { moduleStats } from '../lib/stats';
import { NotFound } from './NotFound';

export function ExamPage() {
  const { moduleId = '' } = useParams();
  const m = getModule(moduleId);
  const p = useProgress();
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (m) setLast({ moduleId: m.id, kind: 'exam' });
  }, [m]);

  if (!m) return <NotFound />;
  const s = moduleStats(m, p);
  const exam = p.exams[m.id];

  return (
    <div className="page narrow" style={{ '--accent': m.accent } as CSSProperties}>
      <nav className="crumbs">
        <Link to="/modules">Modules</Link>
        <span>/</span>
        <Link to={`/module/${m.id}`}>{m.title}</Link>
        <span>/</span>
        <span>Examen</span>
      </nav>
      <header className="page-head">
        <span className="eyebrow">Examen final</span>
        <h1>{m.title}</h1>
        <p className="lead">
          {m.exam.length} questions de mise en situation, dans un ordre et avec des réponses mélangés à chaque tentative.
          La correction détaillée s'affiche à la fin. Seuil de validation : {Math.round(PASS_RATIO * 100)} %.
        </p>
        {exam && (
          <div className="row gap">
            <span className={`pill ${exam.passedAt ? 'pill-good' : ''}`}>
              <Icon name={exam.passedAt ? 'trophy' : 'flag'} size={14} /> Meilleur score {exam.best}/{exam.total}
            </span>
            <span className="pill">
              {exam.attempts} tentative{exam.attempts > 1 ? 's' : ''}
            </span>
          </div>
        )}
      </header>
      {!started ? (
        <div className="panel exam-start">
          {s.done < s.total && (
            <p className="callout-inline">
              <Icon name="info" size={16} /> Vous avez terminé {s.done} leçon{s.done > 1 ? 's' : ''} sur {s.total}.
              L'examen reste accessible, mais il porte sur tout le module.
            </p>
          )}
          <button className="btn btn-primary btn-lg" onClick={() => setStarted(true)}>
            <Icon name="play" size={16} /> {exam ? 'Repasser l\'examen' : 'Commencer l\'examen'}
          </button>
        </div>
      ) : (
        <Quiz
          items={m.exam.map((q, i) => ({ key: `${m.id}/exam/${i}`, question: q }))}
          shuffle
          exam
          passRatio={PASS_RATIO}
          onFinish={(score, total) => recordExam(m.id, score, total)}
          finishExtra={
            <Link to={`/module/${m.id}/fiche`} className="btn btn-primary">
              <Icon name="layers" size={16} /> Fiche de révision
            </Link>
          }
        />
      )}
    </div>
  );
}
