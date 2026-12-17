import type { CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Rich } from '../components/Rich';
import { SeverityTag } from '../components/VulnCard';
import { getModule } from '../content';
import type { Block } from '../content/types';
import { NotFound } from './NotFound';

/** Fiche de révision : l'essentiel d'un module sur une page, imprimable. */
export function SheetPage() {
  const { moduleId = '' } = useParams();
  const m = getModule(moduleId);
  if (!m) return <NotFound />;

  return (
    <div className="page sheet" style={{ '--accent': m.accent } as CSSProperties}>
      <nav className="crumbs no-print">
        <Link to="/modules">Modules</Link>
        <span>/</span>
        <Link to={`/module/${m.id}`}>{m.title}</Link>
        <span>/</span>
        <span>Fiche de révision</span>
      </nav>
      <header className="page-head">
        <span className="eyebrow">Fiche de révision</span>
        <h1>{m.title}</h1>
        <p className="lead">L'essentiel de chaque leçon et, pour chaque faille, sa cause et son correctif prioritaire.</p>
        <div className="row gap no-print">
          <button className="btn" onClick={() => window.print()}>
            <Icon name="download" size={16} /> Imprimer ou enregistrer en PDF
          </button>
          <Link to={`/module/${m.id}/examen`} className="btn btn-primary">
            <Icon name="flag" size={16} /> S'entraîner à l'examen
          </Link>
        </div>
      </header>

      {m.lessons.map((l, i) => {
        const vulns = l.blocks.filter((b): b is Extract<Block, { type: 'vuln' }> => b.type === 'vuln').map((b) => b.vuln);
        return (
          <section key={l.id} className="sheet-lesson">
            <h2>
              <span className="sheet-num">{i + 1}</span>
              <Link to={`/module/${m.id}/lecon/${l.id}`}>{l.title}</Link>
            </h2>
            <ul className="sheet-points">
              {l.keyPoints.map((k) => (
                <li key={k}>
                  <Rich text={k} />
                </li>
              ))}
            </ul>
            {vulns.length > 0 && (
              <div className="table-wrap">
                <table className="sheet-table">
                  <thead>
                    <tr>
                      <th>Faille</th>
                      <th>Cause</th>
                      <th>Correctif prioritaire</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vulns.map((v) => (
                      <tr key={v.id}>
                        <td>
                          <strong>{v.name}</strong>
                          <div>
                            <SeverityTag severity={v.severity} />
                          </div>
                        </td>
                        <td>
                          <Rich text={v.why} />
                        </td>
                        <td>
                          <Rich text={v.fixes[0]} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
