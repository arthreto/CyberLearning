import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Vuln } from '../content/types';
import { toggleBookmark, useProgress } from '../lib/progress';
import { CodeBlock } from './CodeBlock';
import { Icon } from './Icon';
import { Rich } from './Rich';

export const sevClass: Record<Vuln['severity'], string> = {
  Faible: 'sev-low',
  Moyenne: 'sev-med',
  Élevée: 'sev-high',
  Critique: 'sev-crit',
};

export function SeverityTag({ severity }: { severity: Vuln['severity'] }) {
  return <span className={`sev ${sevClass[severity]}`}>{severity}</span>;
}

interface Props {
  vuln: Vuln;
  defaultOpen?: boolean;
  source?: { moduleId: string; moduleTitle: string; lessonId: string; lessonTitle: string };
}

export function VulnCard({ vuln, defaultOpen = true, source }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const [tab, setTab] = useState<'bad' | 'good'>('bad');
  const { bookmarks } = useProgress();
  const saved = bookmarks.includes(vuln.id);

  return (
    <article className={`vuln ${open ? 'open' : ''}`} id={`vuln-${vuln.id}`}>
      <header className="vuln-head">
        <button className="vuln-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <span className="vuln-kicker">
            <Icon name="bug" size={14} /> Faille
          </span>
          <span className="vuln-name">{vuln.name}</span>
          <SeverityTag severity={vuln.severity} />
          <Icon name="chevron-down" className="vuln-chevron" />
        </button>
        <button
          className={`icon-btn ${saved ? 'active' : ''}`}
          onClick={() => toggleBookmark(vuln.id)}
          title={saved ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          aria-pressed={saved}
        >
          <Icon name="bookmark" size={16} />
        </button>
      </header>
      <p className="vuln-summary">
        <Rich text={vuln.summary} />
      </p>
      {open && (
        <div className="vuln-body">
          <div className="vuln-grid">
            <section>
              <h5>
                <Icon name="alert" size={15} /> Pourquoi c'est vulnérable
              </h5>
              <p>
                <Rich text={vuln.why} />
              </p>
            </section>
            <section>
              <h5>
                <Icon name="target" size={15} /> Exploitation
              </h5>
              <p>
                <Rich text={vuln.exploit} />
              </p>
            </section>
            <section>
              <h5>
                <Icon name="zap" size={15} /> Impact
              </h5>
              <p>
                <Rich text={vuln.impact} />
              </p>
            </section>
            {vuln.detect && (
              <section>
                <h5>
                  <Icon name="eye" size={15} /> Détection
                </h5>
                <p>
                  <Rich text={vuln.detect} />
                </p>
              </section>
            )}
          </div>
          <section className="vuln-fix">
            <h5>
              <Icon name="wrench" size={15} /> Correctifs
            </h5>
            <ol>
              {vuln.fixes.map((f, i) => (
                <li key={i}>
                  <Rich text={f} />
                </li>
              ))}
            </ol>
          </section>
          {vuln.example && (
            <section className="vuln-example">
              <div className="tabs">
                <button className={tab === 'bad' ? 'active bad' : ''} onClick={() => setTab('bad')}>
                  <Icon name="x" size={14} /> Code vulnérable
                </button>
                <button className={tab === 'good' ? 'active good' : ''} onClick={() => setTab('good')}>
                  <Icon name="check" size={14} /> Code corrigé
                </button>
              </div>
              <CodeBlock
                lang={vuln.example.lang}
                code={tab === 'bad' ? vuln.example.bad : vuln.example.good}
                tone={tab}
              />
            </section>
          )}
          {(vuln.refs?.length || source) && (
            <footer className="vuln-foot">
              {vuln.refs?.map((r) => (
                <span key={r} className="ref">
                  {r}
                </span>
              ))}
              {source && (
                <Link className="vuln-src" to={`/module/${source.moduleId}/lecon/${source.lessonId}`}>
                  {source.moduleTitle} · {source.lessonTitle} <Icon name="arrow-right" size={14} />
                </Link>
              )}
            </footer>
          )}
        </div>
      )}
    </article>
  );
}
