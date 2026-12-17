import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useProgress } from '../lib/progress';
import { globalStats } from '../lib/stats';
import { Icon, type AnyIcon } from './Icon';
import { SearchPalette } from './SearchPalette';

const nav: { to: string; label: string; icon: AnyIcon; end?: boolean }[] = [
  { to: '/', label: 'Accueil', icon: 'home', end: true },
  { to: '/modules', label: 'Modules', icon: 'grid' },
  { to: '/failles', label: 'Failles et correctifs', icon: 'bug' },
  { to: '/labs', label: 'Labs interactifs', icon: 'flask' },
  { to: '/revision', label: 'Révision', icon: 'repeat' },
  { to: '/glossaire', label: 'Glossaire', icon: 'book' },
  { to: '/progression', label: 'Progression', icon: 'chart' },
];

export function Layout({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const { pathname } = useLocation();
  const progress = useProgress();
  const stats = globalStats(progress);

  useEffect(() => setMenu(false), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearch((s) => !s);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className={`shell ${menu ? 'menu-open' : ''}`}>
      <aside className="sidebar">
        <NavLink to="/" className="brand">
          <span className="brand-mark">
            <Icon name="shield" size={20} />
          </span>
          <span className="brand-name">
            Cyber<span>Learning</span>
          </span>
        </NavLink>
        <button className="search-trigger" onClick={() => setSearch(true)}>
          <Icon name="search" size={16} />
          <span>Rechercher</span>
          <kbd>Ctrl K</kbd>
        </button>
        <nav className="nav">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="nav-link">
              <Icon name={n.icon} />
              <span>{n.label}</span>
              {n.to === '/revision' && stats.dueQuestions > 0 && <span className="nav-badge">{stats.dueQuestions}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="mini-progress">
            <div className="mini-progress-label">
              <span>Progression globale</span>
              <span>
                {stats.lessonsDone}/{stats.lessonsTotal}
              </span>
            </div>
            <div className="bar">
              <span style={{ width: `${stats.lessonsTotal ? (stats.lessonsDone / stats.lessonsTotal) * 100 : 0}%` }} />
            </div>
          </div>
        </div>
      </aside>
      <div className="backdrop" onClick={() => setMenu(false)} />
      <div className="main">
        <header className="topbar">
          <button className="icon-btn" onClick={() => setMenu(true)} aria-label="Ouvrir le menu">
            <Icon name="menu" />
          </button>
          <NavLink to="/" className="brand-small">
            Cyber<span>Learning</span>
          </NavLink>
          <button className="icon-btn" onClick={() => setSearch(true)} aria-label="Rechercher">
            <Icon name="search" />
          </button>
        </header>
        <main className="content">{children}</main>
      </div>
      {search && <SearchPalette onClose={() => setSearch(false)} />}
    </div>
  );
}
