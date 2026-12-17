import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import './jwt.css';

const SECRET = 'secret-demo-123';
const enc = new TextEncoder();
const dec = new TextDecoder();

function toB64url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(part: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]*$/.test(part)) return null;
  try {
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

const jsonPart = (o: unknown) => toB64url(enc.encode(JSON.stringify(o)));

function decodeJson(part: string): Record<string, unknown> | null {
  const bytes = fromB64url(part);
  if (!bytes) return null;
  try {
    const v: unknown = JSON.parse(dec.decode(bytes));
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function hmac(secret: string, data: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

/** Comparaison à temps constant : parcourt toujours tous les octets. */
function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

interface Step {
  ok: boolean;
  text: string;
}

interface Verdict {
  ok: boolean;
  reason: string;
  steps: Step[];
  claims?: Record<string, unknown>;
}

function vulnerableServer(token: string): Verdict {
  const parts = token.split('.');
  const steps: Step[] = [];
  if (parts.length !== 3) return { ok: false, reason: 'Jeton mal formé.', steps: [{ ok: false, text: 'Trois parties attendues.' }] };
  const header = decodeJson(parts[0]);
  const claims = decodeJson(parts[1]);
  if (!header || !claims) return { ok: false, reason: 'En-tête ou payload illisible.', steps: [{ ok: false, text: 'Décodage Base64url / JSON impossible.' }] };
  steps.push({ ok: true, text: 'Payload décodé.' });
  if (String(header.alg).toLowerCase() === 'none') {
    steps.push({ ok: false, text: 'alg « none » honoré : aucune signature exigée.' });
    return { ok: true, reason: 'L\'en-tête choisi par le client a désactivé la vérification.', steps, claims };
  }
  steps.push({ ok: false, text: 'Signature ignorée : decode() au lieu de verify().' });
  steps.push({ ok: false, text: 'exp non contrôlé.' });
  return { ok: true, reason: 'Le serveur fait confiance au contenu sans vérifier la signature.', steps, claims };
}

async function fixedServer(token: string): Promise<Verdict> {
  const parts = token.split('.');
  const steps: Step[] = [];
  const reject = (reason: string): Verdict => {
    steps.push({ ok: false, text: reason });
    return { ok: false, reason, steps };
  };
  if (parts.length !== 3) return reject('Jeton mal formé : trois parties attendues.');
  const header = decodeJson(parts[0]);
  if (!header) return reject('En-tête illisible.');
  if (header.alg !== 'HS256') return reject(`alg « ${String(header.alg)} » refusé : seul HS256 figure dans la liste blanche du serveur.`);
  steps.push({ ok: true, text: 'Algorithme imposé par le serveur : HS256.' });
  const given = fromB64url(parts[2]);
  const expected = await hmac(SECRET, `${parts[0]}.${parts[1]}`);
  if (!given || !constantTimeEqual(given, expected)) return reject('Signature invalide : contenu modifié ou clé différente.');
  steps.push({ ok: true, text: 'Signature HMAC valide (comparaison à temps constant).' });
  const claims = decodeJson(parts[1]);
  if (!claims) return reject('Payload illisible.');
  if (typeof claims.exp !== 'number') return reject('Claim exp absent ou invalide.');
  if (claims.exp * 1000 < Date.now()) return reject('Jeton expiré (exp dépassé).');
  steps.push({ ok: true, text: 'exp valide.' });
  return { ok: true, reason: 'Jeton authentique et en cours de validité.', steps, claims };
}

function Token({ value }: { value: string }) {
  const [h, p, s] = value.split('.');
  return (
    <code className="jwt-token">
      <span className="jh">{h}</span>.<span className="jp">{p}</span>.<span className="js">{s ?? ''}</span>
    </code>
  );
}

type Mode = 'keep' | 'resign' | 'none';

const wordlist = ['123456', 'password', 'secret', 'azerty', 'changeme', 'jwt-secret', 'admin', 'secret123', 'supersecret', 'secret-demo', 'secret-demo-1', 'secret-demo-123'];

interface Original {
  token: string;
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
}

export default function JwtLab() {
  const [orig, setOrig] = useState<Original | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [payloadText, setPayloadText] = useState('');
  const [mode, setMode] = useState<Mode>('keep');
  const [guess, setGuess] = useState('');
  const [forged, setForged] = useState<string | null>(null);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [results, setResults] = useState<{ vuln: Verdict; fixed: Verdict } | null>(null);
  const [crack, setCrack] = useState<{ tried: string[]; found: string | null; running: boolean } | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    if (!globalThis.crypto?.subtle) {
      setError('WebCrypto n\'est pas disponible (contexte non sécurisé) : ouvrez le site en HTTPS ou sur localhost.');
      return;
    }
    const iat = Math.floor(Date.now() / 1000);
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload = { sub: '1042', name: 'Alice', role: 'user', iat, exp: iat + 3600 };
    const signingInput = `${jsonPart(header)}.${jsonPart(payload)}`;
    hmac(SECRET, signingInput)
      .then((sig) => {
        if (!alive.current) return;
        setOrig({ token: `${signingInput}.${toB64url(sig)}`, header, payload });
        setPayloadText(JSON.stringify(payload, null, 2));
      })
      .catch(() => setError('Échec de la génération du jeton.'));
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (!orig) return;
    let cancelled = false;
    setResults(null);
    let payload: Record<string, unknown>;
    try {
      const v: unknown = JSON.parse(payloadText);
      if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('objet attendu');
      payload = v as Record<string, unknown>;
      setJsonError(null);
    } catch {
      setJsonError('JSON invalide : le payload doit être un objet, par exemple { "role": "admin" }.');
      setForged(null);
      return;
    }
    const origSig = orig.token.split('.')[2];
    if (mode === 'none') {
      setForged(`${jsonPart({ alg: 'none', typ: 'JWT' })}.${jsonPart(payload)}.`);
    } else if (mode === 'keep') {
      setForged(`${jsonPart(orig.header)}.${jsonPart(payload)}.${origSig}`);
    } else if (!guess) {
      setForged(null);
    } else {
      const input = `${jsonPart(orig.header)}.${jsonPart(payload)}`;
      hmac(guess, input)
        .then((sig) => {
          if (!cancelled) setForged(`${input}.${toB64url(sig)}`);
        })
        .catch(() => {
          if (!cancelled) setForged(null);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [orig, payloadText, mode, guess]);

  const patch = (changes: Record<string, unknown>) => {
    try {
      const v = JSON.parse(payloadText) as Record<string, unknown>;
      setPayloadText(JSON.stringify({ ...v, ...changes }, null, 2));
    } catch {
      setJsonError('Corrigez d\'abord le JSON.');
    }
  };

  const send = async () => {
    if (!forged) return;
    const fixed = await fixedServer(forged);
    if (alive.current) setResults({ vuln: vulnerableServer(forged), fixed });
  };

  const runDictionary = async () => {
    if (!orig) return;
    const [h, p, s] = orig.token.split('.');
    const target = fromB64url(s);
    if (!target) return;
    const tried: string[] = [];
    setCrack({ tried: [], found: null, running: true });
    for (const w of wordlist) {
      await new Promise((r) => setTimeout(r, 110));
      if (!alive.current) return;
      tried.push(w);
      const sig = await hmac(w, `${h}.${p}`);
      if (constantTimeEqual(sig, target)) {
        setCrack({ tried: [...tried], found: w, running: false });
        setGuess(w);
        return;
      }
      setCrack({ tried: [...tried], found: null, running: true });
    }
    setCrack({ tried: [...tried], found: null, running: false });
  };

  if (error) return <p className="lab-note">{error}</p>;
  if (!orig) return <p className="muted small">Génération du jeton…</p>;

  const [oh, op] = orig.token.split('.');

  return (
    <div className="lab jwt">
      <section className="jwt-block">
        <div className="jwt-block-head">
          <h4>1. Jeton émis à la connexion d'Alice</h4>
          <span className="muted small">HS256, signé avec un secret connu du seul serveur</span>
        </div>
        <Token value={orig.token} />
        <div className="lab-grid2">
          <div className="field">
            <span>
              <span className="jwt-dot jh" /> Header (décodé)
            </span>
            <pre className="console">{JSON.stringify(decodeJson(oh), null, 2)}</pre>
          </div>
          <div className="field">
            <span>
              <span className="jwt-dot jp" /> Payload (décodé)
            </span>
            <pre className="console">{JSON.stringify(decodeJson(op), null, 2)}</pre>
          </div>
        </div>
        <p className="muted small jwt-legend">
          <span className="jwt-dot jh" /> header · <span className="jwt-dot jp" /> payload · <span className="jwt-dot js" /> signature
          = HMAC-SHA256(header.payload, secret). Le décodage ne demande aucune clé.
        </p>
      </section>

      <section className="jwt-block">
        <div className="jwt-block-head">
          <h4>2. Forger un jeton</h4>
        </div>
        <div className="lab-row">
          <button className="btn" onClick={() => patch({ role: 'admin' })}>
            role → admin
          </button>
          <button className="btn" onClick={() => patch({ sub: '1', name: 'Admin' })}>
            sub → 1
          </button>
          <button className="btn" onClick={() => patch({ exp: Math.floor(Date.now() / 1000) - 60 })}>
            exp → expiré
          </button>
          <button className="btn btn-ghost" onClick={() => setPayloadText(JSON.stringify(orig.payload, null, 2))}>
            <Icon name="reset" size={14} /> Payload d'origine
          </button>
        </div>
        <label className="field">
          Payload (JSON modifiable)
          <textarea className="textarea jwt-editor" value={payloadText} onChange={(e) => setPayloadText(e.target.value)} spellCheck={false} />
        </label>
        {jsonError && <p className="jwt-err small">{jsonError}</p>}

        <div className="field">
          Signature du jeton forgé
          <div className="seg jwt-seg" role="group" aria-label="Signature">
            <button className={mode === 'keep' ? 'active' : ''} onClick={() => setMode('keep')}>
              Conserver l'ancienne
            </button>
            <button className={mode === 'resign' ? 'active' : ''} onClick={() => setMode('resign')}>
              Re-signer avec un secret
            </button>
            <button className={mode === 'none' ? 'active' : ''} onClick={() => setMode('none')}>
              alg : none
            </button>
          </div>
        </div>

        {mode === 'keep' && (
          <p className="lab-note">La signature d'origine est recopiée telle quelle : elle ne correspond plus au payload modifié.</p>
        )}
        {mode === 'none' && (
          <p className="lab-note">
            L'en-tête devient <span className="mono">{'{"alg":"none"}'}</span> et la signature est vide : le jeton se déclare
            lui-même « non signé ».
          </p>
        )}
        {mode === 'resign' && (
          <div className="jwt-resign">
            <div className="lab-row">
              <label className="field jwt-guess">
                Secret supposé
                <input className="input" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="ex. secret" spellCheck={false} />
              </label>
              <button className="btn" onClick={runDictionary} disabled={crack?.running}>
                <Icon name="zap" size={14} /> Attaque par dictionnaire
              </button>
            </div>
            {!guess && <p className="muted small jwt-hint">Saisissez un secret pour calculer une nouvelle signature HMAC.</p>}
            {crack && (
              <pre className="console jwt-crack">
                {crack.tried.map((w) => (
                  <span key={w} className={w === crack.found ? 'hit' : ''}>
                    {w === crack.found ? '[+] ' : '[-] '}
                    {w}
                    {'\n'}
                  </span>
                ))}
                {!crack.running &&
                  (crack.found
                    ? `Secret trouvé après ${crack.tried.length} essais, hors ligne, sans interroger le serveur.`
                    : 'Secret absent de la liste.')}
              </pre>
            )}
          </div>
        )}

        {forged && (
          <div className="field">
            Jeton forgé
            <Token value={forged} />
          </div>
        )}
        <div className="lab-row">
          <button className="btn btn-primary" onClick={send} disabled={!forged}>
            <Icon name="upload" size={15} /> Envoyer aux deux serveurs
          </button>
        </div>
      </section>

      {results && (
        <div className="lab-grid2">
          <ServerCard title="Serveur vulnérable" code="claims = jwt.decode(token)" v={results.vuln} />
          <ServerCard title="Serveur corrigé" code={"jwt.verify(token, SECRET, {\n  algorithms: ['HS256'] })"} v={results.fixed} />
        </div>
      )}
      {results?.fixed.ok && mode === 'resign' && (
        <p className="lab-note">
          <Icon name="alert" size={14} /> Même le serveur corrigé accepte ce jeton forgé : il est signé avec le vrai secret,
          retrouvé hors ligne. La vérification de signature ne protège que si la clé est robuste.
        </p>
      )}

      <div className="jwt-notes">
        <h4>
          <Icon name="bulb" size={16} /> À retenir
        </h4>
        <ul>
          <li>
            <strong>Signé, pas chiffré.</strong> Header et payload sont du simple Base64url : n'importe qui les lit. N'y placez
            aucune donnée sensible ; le chiffrement relève de JWE.
          </li>
          <li>
            <strong>Un secret faible se casse hors ligne.</strong> Un seul jeton capturé suffit pour tester des milliards de
            candidats par seconde sur GPU, sans jamais interroger le serveur ni déclencher d'alerte.
          </li>
          <li>
            <strong>Comparaison à temps constant.</strong> Une comparaison qui s'arrête au premier octet différent laisse
            deviner, par le temps de réponse, combien d'octets sont corrects.
          </li>
          <li>
            <strong>Bonnes pratiques :</strong> liste blanche d'algorithmes fixée côté serveur, jamais lue dans le jeton ;
            secret aléatoire d'au moins 256 bits, ou signature asymétrique (RS256, ES256, EdDSA) quand plusieurs services
            vérifient ; contrôle de exp, iss et aud ; durée de vie courte avec un jeton de rafraîchissement révocable ;
            bibliothèque maintenue et appel à verify(), jamais à decode() seul.
          </li>
        </ul>
      </div>
    </div>
  );
}

function ServerCard({ title, code, v }: { title: string; code: string; v: Verdict }) {
  const role = v.claims?.role;
  return (
    <div className={`jwt-server ${v.ok ? 'ok' : 'ko'}`}>
      <div className="jwt-server-head">
        <strong>{title}</strong>
        <span className={`tag ${v.ok ? 'tag-good' : 'tag-bad'}`}>
          <Icon name={v.ok ? 'check' : 'x'} size={12} /> {v.ok ? 'Accepté' : 'Refusé'}
        </span>
      </div>
      <pre className="console jwt-code">{code}</pre>
      <ul className="jwt-steps">
        {v.steps.map((s, i) => (
          <li key={i} className={s.ok ? 'ok' : 'ko'}>
            <Icon name={s.ok ? 'check' : 'x'} size={13} /> {s.text}
          </li>
        ))}
      </ul>
      {v.ok && <p className="small">{v.reason}</p>}
      {v.ok && v.claims && (
        <p className="jwt-session small">
          Session ouverte : <strong>{String(v.claims.name ?? '?')}</strong> (sub {String(v.claims.sub ?? '?')}), rôle{' '}
          <span className={`tag ${role === 'admin' ? 'tag-bad' : 'tag-info'}`}>{String(role ?? '?')}</span>
        </p>
      )}
    </div>
  );
}
