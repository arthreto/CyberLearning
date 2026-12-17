import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { blockText, glossary, modules, vulns } from '../content';
import { widgetMeta } from '../widgets';
import { Icon, type AnyIcon } from './Icon';
import { plain } from './Rich';

interface Entry {
  kind: 'Module' | 'Leçon' | 'Faille' | 'Terme' | 'Lab';
  title: string;
  sub: string;
  to: string;
  icon: AnyIcon;
  hay: string;
  titleHay: string;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

let cache: Entry[] | null = null;
function index(): Entry[] {
  if (cache) return cache;
  const out: Entry[] = [];
  for (const m of modules) {
    out.push({
      kind: 'Module',
      title: m.title,
      sub: m.tagline,
      to: `/module/${m.id}`,
      icon: m.icon,
      hay: norm(`${m.title} ${m.tagline} ${m.description}`),
      titleHay: norm(m.title),
    });
    for (const l of m.lessons) {
      out.push({
        kind: 'Leçon',
        title: l.title,
        sub: m.title,
        to: `/module/${m.id}/lecon/${l.id}`,
        icon: 'book',
        hay: norm(`${l.title} ${plain(l.blocks.map(blockText).join(' '))}`),
        titleHay: norm(l.title),
      });
    }
  }
  for (const v of vulns) {
    out.push({
      kind: 'Faille',
      title: v.vuln.name,
      sub: `${v.module.title} · ${v.vuln.severity}`,
      to: `/failles?f=${v.vuln.id}`,
      icon: 'bug',
      hay: norm(`${v.vuln.name} ${v.vuln.summary} ${v.vuln.refs?.join(' ') ?? ''}`),
      titleHay: norm(v.vuln.name),
    });
  }
  for (const t of glossary) {
    out.push({
      kind: 'Terme',
      title: t.term,
      sub: plain(t.def),
      to: `/glossaire?t=${encodeURIComponent(t.term)}`,
      icon: 'book',
      hay: norm(`${t.term} ${t.def}`),
      titleHay: norm(t.term),
    });
  }
  for (const [id, w] of Object.entries(widgetMeta)) {
    out.push({
      kind: 'Lab',
      title: w.title,
      sub: w.description,
      to: `/labs/${id}`,
      icon: 'flask',
      hay: norm(`${w.title} ${w.description}`),
      titleHay: norm(w.title),
    });
  }
  cache = out;
  return out;
}

export function SearchPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => input.current?.focus(), []);

  const results = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return index()
      .filter((e) => words.every((w) => e.hay.includes(w)))
      .map((e) => ({ e, score: (words.every((w) => e.titleHay.includes(w)) ? 10 : 0) + (e.kind === 'Module' ? 2 : 0) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 30)
      .map((r) => r.e);
  }, [q]);

  useEffect(() => setSel(0), [q]);

  const go = (e: Entry) => {
    navigate(e.to);
    onClose();
  };

  return (
    <div className="palette-backdrop" onMouseDown={onClose}>
      <div className="palette" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-label="Recherche">
        <div className="palette-input">
          <Icon name="search" />
          <input
            ref={input}
            value={q}
            placeholder="Rechercher une leçon, une faille, un terme…"
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSel((s) => Math.min(s + 1, results.length - 1));
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSel((s) => Math.max(s - 1, 0));
              }
              if (e.key === 'Enter' && results[sel]) go(results[sel]);
            }}
          />
          <kbd>Échap</kbd>
        </div>
        <ul className="palette-results">
          {q && !results.length && <li className="palette-empty">Aucun résultat.</li>}
          {!q && <li className="palette-empty">Exemples : CAN, Kerberoasting, XSS, ransomware, SecOC…</li>}
          {results.map((r, i) => (
            <li key={r.kind + r.to + r.title}>
              <button className={i === sel ? 'sel' : ''} onMouseEnter={() => setSel(i)} onClick={() => go(r)}>
                <Icon name={r.icon} />
                <span className="palette-main">
                  <span className="palette-title">{r.title}</span>
                  <span className="palette-sub">{r.sub}</span>
                </span>
                <span className="palette-kind">{r.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
