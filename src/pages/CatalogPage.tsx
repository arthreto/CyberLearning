import { useState } from 'react';
import { ModuleCard } from '../components/ModuleCard';
import { categories, modules } from '../content';
import type { Category, Level } from '../content/types';

const levels: Level[] = ['Débutant', 'Intermédiaire', 'Avancé'];

export function CatalogPage() {
  const [cat, setCat] = useState<Category | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const list = modules.filter((m) => (!cat || m.category === cat) && (!level || m.level === level));
  const usedCats = categories.filter((c) => modules.some((m) => m.category === c));

  return (
    <div className="page">
      <header className="page-head">
        <span className="eyebrow">Catalogue</span>
        <h1>Modules</h1>
        <p className="lead">
          Suivez le parcours dans l'ordre ou allez directement au thème qui vous intéresse. Les prérequis sont indiqués
          sur chaque module.
        </p>
      </header>
      <div className="filters">
        <div className="chips">
          <button className={`chip ${!cat ? 'active' : ''}`} onClick={() => setCat(null)}>
            Tous les thèmes
          </button>
          {usedCats.map((c) => (
            <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(cat === c ? null : c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="chips">
          {levels.map((l) => (
            <button
              key={l}
              className={`chip ${level === l ? 'active' : ''}`}
              onClick={() => setLevel(level === l ? null : l)}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="module-grid">
        {list.map((m) => (
          <ModuleCard key={m.id} module={m} />
        ))}
      </div>
      {!list.length && <p className="muted">Aucun module pour ces filtres.</p>}
    </div>
  );
}
