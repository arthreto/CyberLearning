import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { VulnCard } from '../components/VulnCard';
import { modules, vulns } from '../content';
import type { Severity } from '../content/types';
import { useProgress } from '../lib/progress';

const severities: Severity[] = ['Critique', 'Élevée', 'Moyenne', 'Faible'];
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export function VulnsPage() {
  const [params, setParams] = useSearchParams();
  const focus = params.get('f');
  const modFilter = params.get('m');
  const [q, setQ] = useState('');
  const [sev, setSev] = useState<Severity | null>(null);
  const [onlySaved, setOnlySaved] = useState(false);
  const { bookmarks } = useProgress();

  const list = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return vulns.filter(({ vuln, module }) => {
      if (focus) return vuln.id === focus;
      if (modFilter && module.id !== modFilter) return false;
      if (sev && vuln.severity !== sev) return false;
      if (onlySaved && !bookmarks.includes(vuln.id)) return false;
      if (!words.length) return true;
      const hay = norm(`${vuln.name} ${vuln.summary} ${vuln.why} ${vuln.refs?.join(' ') ?? ''} ${module.title}`);
      return words.every((w) => hay.includes(w));
    });
  }, [q, sev, onlySaved, bookmarks, focus, modFilter]);

  useEffect(() => {
    if (focus) window.scrollTo(0, 0);
  }, [focus]);

  const setModule = (id: string | null) => {
    const next = new URLSearchParams();
    if (id) next.set('m', id);
    setParams(next);
  };

  return (
    <div className="page">
      <header className="page-head">
        <span className="eyebrow">Catalogue</span>
        <h1>Failles et correctifs</h1>
        <p className="lead">
          Les {vulns.length} failles étudiées sur le site. Pour chacune : la cause profonde, l'exploitation, l'impact, la
          détection et les correctifs, du plus important au moins important.
        </p>
      </header>

      {focus ? (
        <button className="btn" onClick={() => setParams(new URLSearchParams())}>
          <Icon name="arrow-left" size={16} /> Toutes les failles
        </button>
      ) : (
        <div className="filters">
          <div className="search-field">
            <Icon name="search" size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer : CWE-89, relais, Kerberos…" />
          </div>
          <div className="chips">
            {severities.map((s) => (
              <button key={s} className={`chip ${sev === s ? 'active' : ''}`} onClick={() => setSev(sev === s ? null : s)}>
                {s}
              </button>
            ))}
            <button className={`chip ${onlySaved ? 'active' : ''}`} onClick={() => setOnlySaved(!onlySaved)}>
              <Icon name="bookmark" size={13} /> Favoris ({bookmarks.length})
            </button>
          </div>
          <div className="chips">
            <select className="select" value={modFilter ?? ''} onChange={(e) => setModule(e.target.value || null)}>
              <option value="">Tous les modules</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
            <span className="muted small">{list.length} fiche{list.length > 1 ? 's' : ''}</span>
          </div>
        </div>
      )}

      <div className="vuln-list">
        {list.map(({ vuln, module, lesson }) => (
          <VulnCard
            key={vuln.id}
            vuln={vuln}
            defaultOpen={Boolean(focus)}
            source={{ moduleId: module.id, moduleTitle: module.title, lessonId: lesson.id, lessonTitle: lesson.title }}
          />
        ))}
        {!list.length && <p className="muted">Aucune faille ne correspond.</p>}
      </div>
    </div>
  );
}
