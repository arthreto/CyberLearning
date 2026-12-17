import { useMemo, useState } from 'react';

/**
 * Estimation pédagogique. Les vitesses sont des ordres de grandeur pour une carte graphique
 * récente haut de gamme (référence : benchmarks hashcat publics) ; un attaquant peut en aligner plusieurs.
 */
const RATES: { algo: string; rate: number; note: string }[] = [
  { algo: 'MD5 (non salé)', rate: 1.6e11, note: 'Hachage rapide, inadapté aux mots de passe' },
  { algo: 'SHA-256', rate: 2.2e10, note: 'Rapide par conception' },
  { algo: 'bcrypt (coût 12)', rate: 1.8e3, note: 'Lent et salé' },
  { algo: 'Argon2id (64 Mio, t=3)', rate: 1e2, note: 'Lent et coûteux en mémoire' },
  { algo: 'En ligne, 10 essais/min', rate: 10 / 60, note: 'Limitation de débit côté serveur' },
];

const COMMON = [
  'password', 'motdepasse', 'azerty', 'qwerty', '123456', 'admin', 'soleil', 'bonjour', 'doudou', 'loulou',
  'chouchou', 'marseille', 'paris', 'football', 'iloveyou', 'jetaime', 'princesse', 'dragon', 'welcome', 'letmein',
];
const SEQUENCES = ['azertyuiop', 'qwertyuiop', 'qsdfghjklm', 'wxcvbn', 'abcdefghijklmnopqrstuvwxyz', '0123456789'];

function fmtDuration(sec: number) {
  if (!isFinite(sec) || sec > 3.15e16) return 'plus d\'un milliard d\'années';
  if (sec < 1) return 'instantané';
  const units: [number, string, string][] = [
    [3.15e7, 'an', 'ans'],
    [86400, 'jour', 'jours'],
    [3600, 'heure', 'heures'],
    [60, 'minute', 'minutes'],
    [1, 'seconde', 'secondes'],
  ];
  for (const [s, one, many] of units) {
    if (sec >= s) {
      const v = sec / s;
      const n = v >= 100 ? Math.round(v).toLocaleString('fr-FR') : v.toFixed(v < 10 ? 1 : 0).replace('.', ',');
      return `${n} ${v < 2 ? one : many}`;
    }
  }
  return 'instantané';
}

function analyse(pw: string) {
  const sets = [
    { re: /[a-z]/, n: 26, label: 'minuscules' },
    { re: /[A-Z]/, n: 26, label: 'majuscules' },
    { re: /[0-9]/, n: 10, label: 'chiffres' },
    { re: /[^a-zA-Z0-9]/, n: 33, label: 'symboles' },
  ];
  const used = sets.filter((s) => s.re.test(pw));
  const pool = used.reduce((n, s) => n + s.n, 0) || 1;
  const naive = pw.length * Math.log2(pool);
  const issues: string[] = [];
  let penalty = 0;
  const low = pw.toLowerCase();
  const leet = low.replace(/@/g, 'a').replace(/0/g, 'o').replace(/3/g, 'e').replace(/1/g, 'i').replace(/\$/g, 's');
  const word = COMMON.find((w) => leet.includes(w));
  if (word) {
    issues.push(`Contient un mot de passe très courant (« ${word} »), testé en premier par les dictionnaires.`);
    penalty += word.length * Math.log2(pool) - Math.log2(COMMON.length * 50);
  }
  for (const seq of SEQUENCES) {
    for (let i = 0; i + 4 <= seq.length; i++) {
      if (low.includes(seq.slice(i, i + 4))) {
        issues.push('Contient une suite de clavier ou alphabétique.');
        penalty += 3 * Math.log2(pool);
        i = seq.length;
      }
    }
    if (issues.some((x) => x.includes('suite'))) break;
  }
  if (/(.)\1{2,}/.test(pw)) {
    issues.push('Contient un caractère répété au moins trois fois.');
    penalty += 2 * Math.log2(pool);
  }
  if (/(19|20)\d{2}/.test(pw)) {
    issues.push('Contient une année : les attaquants testent les dates en priorité.');
    penalty += 4 * Math.log2(10) - Math.log2(120);
  }
  if (/^[A-Z][a-z]+\d+[^a-zA-Z0-9]?$/.test(pw)) {
    issues.push('Structure classique « Majuscule + mot + chiffres + symbole », couverte par les règles de mutation.');
    penalty += 8;
  }
  const bits = Math.max(0, naive - Math.max(0, penalty));
  return { pool, naive, bits, issues, used: used.map((u) => u.label) };
}

export default function PasswordLab() {
  const [pw, setPw] = useState('Soleil2024!');
  const [show, setShow] = useState(true);
  const a = useMemo(() => analyse(pw), [pw]);
  const guesses = Math.pow(2, a.bits) / 2;
  const color = a.bits < 40 ? 'var(--bad)' : a.bits < 60 ? 'var(--warn)' : a.bits < 80 ? '#a3e635' : 'var(--good)';
  const verdict = a.bits < 40 ? 'Très faible' : a.bits < 60 ? 'Faible' : a.bits < 80 ? 'Correct' : 'Robuste';

  return (
    <div className="lab">
      <div className="lab-row">
        <label className="field" style={{ flex: 1 }}>
          Mot de passe à évaluer (rien n'est envoyé : le calcul est local)
          <input
            className="input"
            type={show ? 'text' : 'password'}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <label className="toggle">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Afficher
        </label>
      </div>
      <div>
        <div className="lab-row" style={{ justifyContent: 'space-between', marginBottom: '0.4rem' }}>
          <strong style={{ color }}>{pw ? verdict : '—'}</strong>
          <span className="muted small">
            {a.bits.toFixed(0)} bits estimés · {pw.length} caractères · alphabet de {a.pool} symboles
            {a.used.length ? ` (${a.used.join(', ')})` : ''}
          </span>
        </div>
        <div className="meter">
          <span style={{ width: `${Math.min(100, (a.bits / 100) * 100)}%`, background: color }} />
        </div>
      </div>
      {a.issues.length > 0 && (
        <ul className="lab-note" style={{ paddingLeft: '1.8rem' }}>
          {a.issues.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Stockage côté serveur / scénario</th>
              <th>Essais par seconde</th>
              <th>Temps moyen pour le trouver</th>
            </tr>
          </thead>
          <tbody>
            {RATES.map((r) => (
              <tr key={r.algo}>
                <td>
                  <strong>{r.algo}</strong>
                  <div className="muted small">{r.note}</div>
                </td>
                <td className="mono">{r.rate >= 1 ? r.rate.toExponential(1).replace('.', ',').replace('e+', ' × 10^') : '0,17'}</td>
                <td>{pw ? fmtDuration(guesses / r.rate) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="lab-note">
        L'entropie « naïve » ({a.naive.toFixed(0)} bits) suppose des caractères tirés au hasard. Un humain ne choisit pas au
        hasard : les attaquants testent d'abord dictionnaires, mots de passe fuités et règles de mutation. Une phrase de
        passe de 4 à 5 mots aléatoires, ou un mot de passe généré par un gestionnaire, résiste bien mieux. Côté serveur,
        seul un algorithme lent et salé (Argon2id, scrypt, bcrypt) rend le cassage hors ligne coûteux.
      </p>
    </div>
  );
}
