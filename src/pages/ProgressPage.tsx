import { useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Ring } from '../components/ModuleCard';
import { getLesson, getModule, modules } from '../content';
import { exportProgress, importProgress, resetProgress, streak, useProgress } from '../lib/progress';
import { globalStats, moduleStats, relTime } from '../lib/stats';

export function ProgressPage() {
  const p = useProgress();
  const g = globalStats(p);
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const recent = Object.entries(p.lessons)
    .sort((a, b) => b[1].visitedAt - a[1].visitedAt)
    .slice(0, 8)
    .map(([k, v]) => {
      const [mid, lid] = k.split('/');
      return { m: getModule(mid), l: getLesson(mid, lid), v };
    })
    .filter((r) => r.m && r.l);

  const download = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cyberlearning-progression-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const upload = async (f: File) => {
    try {
      importProgress(await f.text());
      setMsg('Progression importée.');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Import impossible.');
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <span className="eyebrow">Tableau de bord</span>
        <h1>Progression</h1>
        <p className="lead">
          Votre progression est enregistrée dans ce navigateur. Exportez-la pour la sauvegarder ou la reprendre sur un
          autre appareil.
        </p>
      </header>

      <section className="stats">
        <div className="stat">
          <span className="stat-num">
            {g.lessonsDone}
            <small>/{g.lessonsTotal}</small>
          </span>
          <span className="stat-label">Leçons terminées</span>
        </div>
        <div className="stat">
          <span className="stat-num">{g.modulesCompleted}</span>
          <span className="stat-label">Modules validés</span>
        </div>
        <div className="stat">
          <span className="stat-num">{g.toReview}</span>
          <span className="stat-label">Questions en révision</span>
        </div>
        <div className="stat">
          <span className="stat-num">{p.activeDays.length}</span>
          <span className="stat-label">Jours d'activité ({streak(p.activeDays)} consécutifs)</span>
        </div>
      </section>

      <section>
        <h2 className="section-title">Par module</h2>
        <div className="progress-table">
          {modules.map((m) => {
            const s = moduleStats(m, p);
            const exam = p.exams[m.id];
            return (
              <Link key={m.id} to={`/module/${m.id}`} className="progress-row" style={{ '--accent': m.accent } as CSSProperties}>
                <span className="progress-ring">
                  <Ring ratio={s.ratio} size={36} stroke={4} color={m.accent} />
                  <Icon name={m.icon} size={14} />
                </span>
                <span className="progress-name">{m.title}</span>
                <span className="progress-bar">
                  <span className="bar">
                    <span style={{ width: `${s.ratio * 100}%`, background: m.accent }} />
                  </span>
                  <span className="muted small">
                    {s.done}/{s.total}
                  </span>
                </span>
                <span className={`pill ${exam?.passedAt ? 'pill-good' : ''}`}>
                  {exam ? `Examen ${exam.best}/${exam.total}` : 'Examen non passé'}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {recent.length > 0 && (
        <section>
          <h2 className="section-title">Historique récent</h2>
          <ul className="history">
            {recent.map(({ m, l, v }) => (
              <li key={`${m!.id}/${l!.id}`}>
                <Link to={`/module/${m!.id}/lecon/${l!.id}`}>
                  <Icon name={v.completedAt ? 'check' : 'book'} size={15} />
                  <span>{l!.title}</span>
                  <span className="muted small">{m!.title}</span>
                  <span className="muted small">{relTime(v.visitedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="panel data-panel">
        <h2 className="section-title">Sauvegarde</h2>
        <div className="row gap wrap">
          <button className="btn" onClick={download}>
            <Icon name="download" size={16} /> Exporter (JSON)
          </button>
          <button className="btn" onClick={() => file.current?.click()}>
            <Icon name="upload" size={16} /> Importer
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
          {!confirmReset ? (
            <button className="btn btn-danger" onClick={() => setConfirmReset(true)}>
              <Icon name="trash" size={16} /> Réinitialiser
            </button>
          ) : (
            <span className="row gap">
              <span className="muted small">Toute la progression sera effacée.</span>
              <button
                className="btn btn-danger"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setMsg('Progression réinitialisée.');
                }}
              >
                Confirmer
              </button>
              <button className="btn" onClick={() => setConfirmReset(false)}>
                Annuler
              </button>
            </span>
          )}
        </div>
        {msg && <p className="muted small">{msg}</p>}
      </section>
    </div>
  );
}
