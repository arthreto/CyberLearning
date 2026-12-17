import { Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { getModule } from '../content';
import type { WidgetId } from '../content/types';
import { WidgetFrame, widgetMeta, widgets } from '../widgets';

export function LabsPage() {
  const { widgetId } = useParams();
  const id = widgetId as WidgetId | undefined;

  if (id && widgets[id]) {
    const W = widgets[id];
    const meta = widgetMeta[id];
    const mod = getModule(meta.module);
    return (
      <div className="page">
        <nav className="crumbs">
          <Link to="/labs">Labs</Link>
          <span>/</span>
          <span>{meta.title}</span>
        </nav>
        <header className="page-head">
          <span className="eyebrow">Lab interactif</span>
          <h1>{meta.title}</h1>
          <p className="lead">{meta.description}</p>
          {mod && (
            <Link to={`/module/${mod.id}`} className="link">
              Cours associé : {mod.title} <Icon name="arrow-right" size={14} />
            </Link>
          )}
        </header>
        <WidgetFrame id={id}>
          <Suspense fallback={<div className="widget-loading">Chargement…</div>}>
            <W />
          </Suspense>
        </WidgetFrame>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <span className="eyebrow">Pratique</span>
        <h1>Labs interactifs</h1>
        <p className="lead">
          Des simulations qui s'exécutent entièrement dans votre navigateur, sans rien envoyer : manipulez, cassez, puis
          appliquez le correctif.
        </p>
      </header>
      <div className="labs-grid">
        {(Object.keys(widgetMeta) as WidgetId[]).map((k) => {
          const w = widgetMeta[k];
          const mod = getModule(w.module);
          return (
            <Link key={k} to={`/labs/${k}`} className="lab-card">
              <span className="lab-icon">
                <Icon name={w.icon} size={22} />
              </span>
              <h3>{w.title}</h3>
              <p>{w.description}</p>
              {mod && <span className="muted small">{mod.title}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
