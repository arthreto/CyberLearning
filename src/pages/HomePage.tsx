import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { ModuleCard, Ring } from '../components/ModuleCard';
import { SeverityTag } from '../components/VulnCard';
import { getLesson, getModule, modules, totalLessons, totalMinutes, vulns } from '../content';
import { lessonKey, streak, useProgress } from '../lib/progress';
import { globalStats, moduleStats, relTime } from '../lib/stats';
import { Rich } from '../components/Rich';

function ResumeCard() {
  const p = useProgress();
  const last = p.last;
  const m = last && getModule(last.moduleId);
  if (!last || !m) return null;
  const s = moduleStats(m, p);
  let lesson = last.lessonId ? getLesson(m.id, last.lessonId) : undefined;
  let kicker = 'Reprendre là où vous en étiez';
  let kind = last.kind;
  // Leçon terminée : on propose directement la suite du module.
  if (lesson && p.lessons[lessonKey(m.id, lesson.id)]?.completedAt) {
    const i = m.lessons.indexOf(lesson);
    const next = m.lessons.slice(i + 1).find((l) => !p.lessons[lessonKey(m.id, l.id)]?.completedAt);
    if (next) {
      lesson = next;
      kicker = 'Leçon suivante';
    } else if (!s.examPassed) {
      lesson = undefined;
      kind = 'exam';
      kicker = 'Toutes les leçons sont terminées';
    }
  }
  const lp = lesson ? p.lessons[lessonKey(m.id, lesson.id)] : undefined;
  const to = kind === 'exam' ? `/module/${m.id}/examen` : lesson ? `/module/${m.id}/lecon/${lesson.id}` : `/module/${m.id}`;
  const where = kind === 'exam' ? 'Examen final' : lesson ? lesson.title : 'Présentation du module';
  return (
    <section className="resume" style={{ '--accent': m.accent } as CSSProperties}>
      <div className="resume-ring">
        <Ring ratio={s.ratio} size={72} stroke={6} color={m.accent} />
        <Icon name={m.icon} size={26} />
      </div>
      <div className="resume-text">
        <span className="eyebrow">
          {kicker} · {relTime(last.at)}
        </span>
        <h2>{where}</h2>
        <p className="muted">
          {m.title} · {s.done}/{s.total} leçons terminées
          {lp?.scroll && lp.scroll > 0.05 && !lp.completedAt ? ` · lu à ${Math.round(lp.scroll * 100)} %` : ''}
        </p>
      </div>
      <Link to={to} className="btn btn-primary btn-lg">
        <Icon name="play" size={16} /> Reprendre
      </Link>
    </section>
  );
}

function dailyVuln() {
  if (!vulns.length) return undefined;
  const d = new Date();
  const n = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate();
  return vulns[(n * 7919) % vulns.length];
}

export function HomePage() {
  const p = useProgress();
  const g = globalStats(p);
  const daily = dailyVuln();
  const started = Boolean(p.last);
  const nextModule =
    modules.find((m) => {
      const s = moduleStats(m, p);
      return s.started && !s.completed;
    }) ?? modules.find((m) => !moduleStats(m, p).completed);
  const auto = getModule('automobile');

  return (
    <div className="page home">
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">Formation complète en cybersécurité</span>
          <h1>
            Comprendre les attaques.
            <br />
            <span className="grad">Maîtriser les défenses.</span>
          </h1>
          <p className="lead">
            {modules.length} modules, {totalLessons} leçons et plus de {Math.floor(totalMinutes / 60)} heures de contenu :
            des fondamentaux au véhicule connecté. Chaque faille est expliquée jusqu'à son correctif.
          </p>
          {!started && (
            <div className="row gap">
              <Link to={`/module/${modules[0]?.id ?? ''}`} className="btn btn-primary btn-lg">
                Commencer par les fondamentaux <Icon name="arrow-right" />
              </Link>
              <Link to="/modules" className="btn btn-lg">
                Voir les modules
              </Link>
            </div>
          )}
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-grid" />
          <div className="hero-orb" />
          <pre className="hero-term">{`$ candump can0
can0  0C4   [8]  1F 40 00 00 00 00 00 00
can0  2A0   [4]  00 3C 00 00
can0  7DF   [8]  02 01 0D 00 00 00 00 00
# aucune authentification de l'émetteur
# → SecOC : MAC + compteur de fraîcheur`}</pre>
        </div>
      </section>

      <ResumeCard />

      <section className="stats">
        <div className="stat">
          <span className="stat-num">
            {g.lessonsDone}
            <small>/{g.lessonsTotal}</small>
          </span>
          <span className="stat-label">Leçons terminées</span>
        </div>
        <div className="stat">
          <span className="stat-num">
            {g.examsPassed}
            <small>/{modules.length}</small>
          </span>
          <span className="stat-label">Examens réussis</span>
        </div>
        <Link to="/revision" className="stat stat-link">
          <span className="stat-num">{g.dueQuestions}</span>
          <span className="stat-label">Questions à réviser</span>
        </Link>
        <div className="stat">
          <span className="stat-num">{streak(p.activeDays)}</span>
          <span className="stat-label">Jours consécutifs</span>
        </div>
      </section>

      <div className="home-split">
        {daily && (
          <section className="panel daily">
            <span className="eyebrow">
              <Icon name="bug" size={14} /> Faille du jour
            </span>
            <h3>{daily.vuln.name}</h3>
            <SeverityTag severity={daily.vuln.severity} />
            <p>
              <Rich text={daily.vuln.summary} />
            </p>
            <p className="muted small">
              <strong>Correctif principal : </strong>
              <Rich text={daily.vuln.fixes[0]} />
            </p>
            <Link to={`/failles?f=${daily.vuln.id}`} className="link">
              Voir la fiche complète <Icon name="arrow-right" size={14} />
            </Link>
          </section>
        )}
        {auto && (
          <Link to="/labs/vehicle3d" className="panel feature" style={{ '--accent': auto.accent } as CSSProperties}>
            <span className="eyebrow">
              <Icon name="car" size={14} /> Lab 3D
            </span>
            <h3>Le véhicule connecté, surface par surface</h3>
            <p className="muted">
              Clé mains libres, bus CAN, télématique, OBD-II, recharge, capteurs ADAS : faites pivoter le véhicule et
              ouvrez chaque point d'entrée.
            </p>
            <span className="link">
              Explorer en 3D <Icon name="arrow-right" size={14} />
            </span>
          </Link>
        )}
      </div>

      {nextModule && started && (
        <section>
          <div className="section-head">
            <h2>Suite recommandée</h2>
          </div>
          <div className="module-grid one">
            <ModuleCard module={nextModule} />
          </div>
        </section>
      )}

      <section>
        <div className="section-head">
          <h2>Le parcours</h2>
          <Link to="/modules" className="link">
            Tous les modules <Icon name="arrow-right" size={14} />
          </Link>
        </div>
        <div className="module-grid">
          {modules.map((m) => (
            <ModuleCard key={m.id} module={m} />
          ))}
        </div>
      </section>
    </div>
  );
}
