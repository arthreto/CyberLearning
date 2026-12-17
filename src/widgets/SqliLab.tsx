import { useState } from 'react';
import { Icon } from '../components/Icon';

/**
 * Mini-interpréteur SQL (clause WHERE uniquement) pour montrer, sur une base fictive en mémoire,
 * comment une concaténation de chaînes change la logique de la requête.
 */

interface Row {
  id: number;
  login: string;
  password_hash: string;
  role: string;
}

const fakeHash = (s: string) => `h:${s}`;
const USERS: Row[] = [
  { id: 1, login: 'admin', password_hash: fakeHash('Xq9!vTz2#pL'), role: 'administrateur' },
  { id: 2, login: 'alice', password_hash: fakeHash('alice2024'), role: 'utilisateur' },
  { id: 3, login: 'bob', password_hash: fakeHash('Bob_75015'), role: 'utilisateur' },
];

type Tok = { t: 'str' | 'num' | 'id' | 'op' | 'kw' | 'lp' | 'rp' | 'end'; v: string };
type Val = string | number | boolean;

/** Retire un commentaire (-- ou #) et ce qui suit un « ; », hors chaînes. */
function stripTail(sql: string): { code: string; comment: boolean; stacked: boolean } {
  let inStr = false;
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i];
    if (c === "'") {
      if (inStr && sql[i + 1] === "'") {
        i++;
        continue;
      }
      inStr = !inStr;
    } else if (!inStr) {
      if (c === '#' || (c === '-' && sql[i + 1] === '-')) return { code: sql.slice(0, i), comment: true, stacked: false };
      if (c === ';') return { code: sql.slice(0, i), comment: false, stacked: true };
    }
  }
  return { code: sql, comment: false, stacked: false };
}

function tokenize(s: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
    } else if (c === "'") {
      let v = '';
      i++;
      for (;;) {
        if (i >= s.length) throw new Error("chaîne non terminée près de « ' »");
        if (s[i] === "'" && s[i + 1] === "'") {
          v += "'";
          i += 2;
        } else if (s[i] === "'") {
          i++;
          break;
        } else v += s[i++];
      }
      out.push({ t: 'str', v });
    } else if (/[0-9]/.test(c)) {
      let v = '';
      while (i < s.length && /[0-9]/.test(s[i])) v += s[i++];
      out.push({ t: 'num', v });
    } else if (/[a-zA-Z_]/.test(c)) {
      let v = '';
      while (i < s.length && /[a-zA-Z_0-9]/.test(s[i])) v += s[i++];
      const up = v.toUpperCase();
      out.push(['AND', 'OR', 'NOT'].includes(up) ? { t: 'kw', v: up } : { t: 'id', v });
    } else if (c === '(' || c === ')') {
      out.push({ t: c === '(' ? 'lp' : 'rp', v: c });
      i++;
    } else if (s.startsWith('<>', i) || s.startsWith('!=', i)) {
      out.push({ t: 'op', v: '<>' });
      i += 2;
    } else if (c === '=') {
      out.push({ t: 'op', v: '=' });
      i++;
    } else {
      throw new Error(`syntaxe incorrecte près de « ${s.slice(i, i + 12)} »`);
    }
  }
  out.push({ t: 'end', v: '' });
  return out;
}

function evaluate(cond: string, row: Row): boolean {
  const toks = tokenize(cond);
  let p = 0;
  const peek = () => toks[p];
  const eat = () => toks[p++];
  const truthy = (v: Val) => (typeof v === 'boolean' ? v : typeof v === 'number' ? v !== 0 : Number(v) !== 0 && !Number.isNaN(Number(v)));

  const primary = (): Val => {
    const t = eat();
    if (t.t === 'str') return t.v;
    if (t.t === 'num') return Number(t.v);
    if (t.t === 'lp') {
      const v = orE();
      if (eat().t !== 'rp') throw new Error('parenthèse fermante attendue');
      return v;
    }
    if (t.t === 'id') {
      if (peek().t === 'lp') {
        eat();
        const arg = orE();
        if (eat().t !== 'rp') throw new Error('parenthèse fermante attendue');
        if (t.v.toUpperCase() === 'SHA2') return fakeHash(String(arg));
        throw new Error(`fonction inconnue ${t.v}`);
      }
      if (t.v in row) return row[t.v as keyof Row];
      throw new Error(`colonne inconnue « ${t.v} »`);
    }
    throw new Error(`syntaxe incorrecte près de « ${t.v || 'fin de requête'} »`);
  };
  const cmp = (): Val => {
    const a = primary();
    if (peek().t === 'op') {
      const op = eat().v;
      const b = primary();
      const eq = typeof a === 'number' || typeof b === 'number' ? Number(a) === Number(b) : String(a) === String(b);
      return op === '=' ? eq : !eq;
    }
    return a;
  };
  const notE = (): Val => {
    if (peek().t === 'kw' && peek().v === 'NOT') {
      eat();
      return !truthy(notE());
    }
    return cmp();
  };
  const andE = (): Val => {
    let v = notE();
    while (peek().t === 'kw' && peek().v === 'AND') {
      eat();
      const r = notE();
      v = truthy(v) && truthy(r);
    }
    return v;
  };
  const orE = (): Val => {
    let v = andE();
    while (peek().t === 'kw' && peek().v === 'OR') {
      eat();
      const r = andE();
      v = truthy(v) || truthy(r);
    }
    return v;
  };
  const res = orE();
  if (peek().t !== 'end') throw new Error(`syntaxe incorrecte près de « ${peek().v} »`);
  return truthy(res);
}

const PAYLOADS = [
  { label: "admin' -- ", user: "admin' -- ", pass: 'nimporte' },
  { label: "' OR '1'='1' -- ", user: "' OR '1'='1' -- ", pass: 'x' },
  { label: "' OR 1=1 #", user: "x' OR 1=1 #", pass: 'x' },
  { label: "alice'", user: "alice'", pass: 'x' },
  { label: 'alice / alice2024', user: 'alice', pass: 'alice2024' },
];

interface Result {
  ok: boolean;
  user?: Row;
  rows?: number;
  error?: string;
  note?: string;
}

export default function SqliLab() {
  const [mode, setMode] = useState<'vuln' | 'safe'>('vuln');
  const [user, setUser] = useState("admin' -- ");
  const [pass, setPass] = useState('nimporte');
  const [res, setRes] = useState<Result | null>(null);

  const cond = `login = '${user}' AND password_hash = SHA2('${pass}')`;
  const fullVuln = `SELECT id, login, role FROM users\nWHERE ${cond};`;

  const submit = () => {
    if (mode === 'safe') {
      const rows = USERS.filter((r) => r.login === user && r.password_hash === fakeHash(pass));
      setRes(rows.length ? { ok: true, user: rows[0], rows: rows.length } : { ok: false, rows: 0 });
      return;
    }
    try {
      const { code, comment, stacked } = stripTail(cond);
      const rows = USERS.filter((r) => evaluate(code, r));
      setRes({
        ok: rows.length > 0,
        user: rows[0],
        rows: rows.length,
        note: comment
          ? 'Tout ce qui suit le commentaire a été ignoré par le SGBD, y compris la vérification du mot de passe.'
          : stacked
            ? 'Le « ; » termine la requête : sur certains SGBD, une seconde requête aurait été exécutée.'
            : undefined,
      });
    } catch (e) {
      setRes({ ok: false, error: e instanceof Error ? e.message : String(e) });
    }
  };

  return (
    <div className="lab">
      <div className="lab-row">
        <div className="seg">
          <button className={mode === 'vuln' ? 'active' : ''} onClick={() => { setMode('vuln'); setRes(null); }}>
            Concaténation (vulnérable)
          </button>
          <button className={mode === 'safe' ? 'active' : ''} onClick={() => { setMode('safe'); setRes(null); }}>
            Requête préparée
          </button>
        </div>
      </div>
      <div className="lab-grid2">
        <div className="lab" style={{ gap: '0.7rem' }}>
          <label className="field">
            Identifiant
            <input className="input" value={user} onChange={(e) => setUser(e.target.value)} spellCheck={false} />
          </label>
          <label className="field">
            Mot de passe
            <input className="input" value={pass} onChange={(e) => setPass(e.target.value)} spellCheck={false} />
          </label>
          <button className="btn btn-primary" onClick={submit}>
            <Icon name="lock" size={15} /> Se connecter
          </button>
          <div className="lab-row">
            <span className="muted small">Essayer :</span>
            {PAYLOADS.map((p) => (
              <button
                key={p.label}
                className="chip mono"
                onClick={() => {
                  setUser(p.user);
                  setPass(p.pass);
                  setRes(null);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          {mode === 'vuln' ? 'Requête envoyée à la base' : 'Requête et paramètres envoyés séparément'}
          {mode === 'vuln' ? (
            <pre className="console">{fullVuln}</pre>
          ) : (
            <pre className="console">
              {`SELECT id, login, role FROM users\nWHERE login = ? AND password_hash = SHA2(?);\n\n-- paramètres (toujours des données, jamais du code)\n1 → ${JSON.stringify(user)}\n2 → ${JSON.stringify(pass)}`}
            </pre>
          )}
          {res && (
            <div className={`lab-note`} style={{ borderColor: res.ok ? (mode === 'vuln' && res.user?.login !== 'alice' ? '#7f2a3a' : '#164433') : undefined }}>
              {res.error ? (
                <>
                  <span className="tag tag-warn">Erreur SQL</span> {res.error}
                  <div className="muted small" style={{ marginTop: '0.4rem' }}>
                    Afficher cette erreur à l'utilisateur confirme l'injection et renseigne l'attaquant sur la requête.
                  </div>
                </>
              ) : res.ok ? (
                <>
                  <span className={`tag ${mode === 'vuln' && res.user?.login !== user ? 'tag-bad' : 'tag-good'}`}>
                    Connecté en tant que {res.user?.login} ({res.user?.role})
                  </span>{' '}
                  {res.rows! > 1 && <span className="muted small">{res.rows} lignes renvoyées, l'application a pris la première.</span>}
                  {res.note && <div style={{ marginTop: '0.4rem' }}>{res.note}</div>}
                </>
              ) : (
                <>
                  <span className="tag tag-info">Identifiants invalides</span>{' '}
                  {mode === 'safe' && (
                    <span className="muted small">La saisie est comparée littéralement : les guillemets ne sont que des caractères.</span>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <p className="lab-note">
        La cause est la même dans tous les cas : la saisie est insérée dans le texte de la requête, donc le SGBD l'interprète
        comme du code. La requête préparée envoie la structure et les valeurs séparément ; aucune valeur ne peut modifier la
        logique. En complément : compte de base de données à moindre privilège, messages d'erreur génériques, et jamais de
        mot de passe comparé autrement qu'avec un hachage lent et salé côté application.
      </p>
    </div>
  );
}
