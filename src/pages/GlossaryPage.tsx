import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Rich } from '../components/Rich';
import { glossary } from '../content';

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

const letterOf = (t: string) => {
  const c = norm(t).charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
};

export function GlossaryPage() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('t') ?? '');
  useEffect(() => setQ(params.get('t') ?? ''), [params]);

  const list = useMemo(() => {
    const n = norm(q);
    return glossary.filter((t) => !n || norm(t.term).includes(n) || norm(t.def).includes(n));
  }, [q]);

  const groups = useMemo(() => {
    const g = new Map<string, typeof list>();
    for (const t of list) {
      const l = letterOf(t.term);
      g.set(l, [...(g.get(l) ?? []), t]);
    }
    return [...g.entries()];
  }, [list]);

  return (
    <div className="page">
      <header className="page-head">
        <span className="eyebrow">Référence</span>
        <h1>Glossaire</h1>
        <p className="lead">
          {glossary.length} termes définis dans les leçons. Les termes anglais d'usage courant dans le métier sont conservés
          et expliqués en français.
        </p>
      </header>
      <div className="filters">
        <div className="search-field">
          <Icon name="search" size={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un terme…" />
        </div>
        <div className="letters">
          {groups.map(([l]) => (
            <a
              key={l}
              href={`#l-${l}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`l-${l}`)?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              {l}
            </a>
          ))}
        </div>
      </div>
      {groups.map(([l, items]) => (
        <section key={l} className="glossary-group">
          <h2 id={`l-${l}`}>{l}</h2>
          <dl className="glossary">
            {items.map((t) => (
              <div key={t.term} className="glossary-item">
                <dt>{t.term}</dt>
                <dd>
                  <Rich text={t.def} />
                  <Link to={`/module/${t.module.id}/lecon/${t.lesson.id}`} className="glossary-src">
                    {t.module.title} · {t.lesson.title}
                  </Link>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      {!list.length && <p className="muted">Aucun terme ne correspond.</p>}
    </div>
  );
}
