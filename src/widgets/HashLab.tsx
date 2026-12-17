import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';

async function digest(algo: 'SHA-1' | 'SHA-256' | 'SHA-512', text: string) {
  const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function bitDiff(a: string, b: string) {
  let n = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i += 2) {
    let x = parseInt(a.slice(i, i + 2), 16) ^ parseInt(b.slice(i, i + 2), 16);
    while (x) {
      n += x & 1;
      x >>= 1;
    }
  }
  return n;
}

const randomSalt = () => [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('');

export default function HashLab() {
  const [text, setText] = useState('Bonjour le monde');
  const [algo, setAlgo] = useState<'SHA-1' | 'SHA-256' | 'SHA-512'>('SHA-256');
  const [h1, setH1] = useState('');
  const [h2, setH2] = useState('');
  const [salts, setSalts] = useState<[string, string]>(['', '']);
  const [salted, setSalted] = useState<[string, string]>(['', '']);

  // Variante : dernier caractère modifié d'un seul bit
  const variant = text ? text.slice(0, -1) + String.fromCharCode(text.charCodeAt(text.length - 1) ^ 1) : '';

  useEffect(() => {
    let alive = true;
    Promise.all([digest(algo, text), digest(algo, variant)]).then(([a, b]) => {
      if (alive) {
        setH1(a);
        setH2(b);
      }
    });
    return () => {
      alive = false;
    };
  }, [text, variant, algo]);

  useEffect(() => {
    if (!salts[0]) return;
    let alive = true;
    Promise.all([digest('SHA-256', salts[0] + 'azerty123'), digest('SHA-256', salts[1] + 'azerty123')]).then((r) => {
      if (alive) setSalted([r[0], r[1]]);
    });
    return () => {
      alive = false;
    };
  }, [salts]);

  const diff = bitDiff(h1, h2);
  const total = h1.length * 4;

  return (
    <div className="lab">
      <div className="lab-row">
        <label className="field" style={{ flex: 1 }}>
          Texte
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <div className="seg">
          {(['SHA-1', 'SHA-256', 'SHA-512'] as const).map((a) => (
            <button key={a} className={a === algo ? 'active' : ''} onClick={() => setAlgo(a)}>
              {a}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        Empreinte {algo} ({total} bits)
        <pre className="console">{h1}</pre>
      </div>
      {algo === 'SHA-1' && (
        <p className="lab-note">
          <strong>SHA-1 est obsolète :</strong> une collision réelle a été produite en 2017 (SHAttered). Il ne doit plus
          servir aux signatures ni aux certificats.
        </p>
      )}

      <h4>Effet avalanche</h4>
      <p className="muted small" style={{ margin: 0 }}>
        Le dernier caractère est modifié d'un seul bit : « {variant} ».
      </p>
      <pre className="console">
        {h2.split('').map((c, i) => (
          <span key={i} style={{ color: c !== h1[i] ? '#fb7185' : undefined }}>
            {c}
          </span>
        ))}
      </pre>
      <div className="lab-row">
        <span className="tag tag-info">
          {diff} bits sur {total} ont changé ({total ? Math.round((diff / total) * 100) : 0} %)
        </span>
        <span className="muted small">Une bonne fonction de hachage en change environ la moitié.</span>
      </div>

      <h4>Le rôle du sel</h4>
      <div className="lab-row">
        <button className="btn" onClick={() => setSalts([randomSalt(), randomSalt()])}>
          <Icon name="reset" size={14} /> Deux utilisateurs choisissent « azerty123 »
        </button>
      </div>
      {salts[0] && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>Sel aléatoire</th>
                <th>SHA-256(sel + mot de passe)</th>
              </tr>
            </thead>
            <tbody>
              {(['alice', 'bob'] as const).map((u, i) => (
                <tr key={u}>
                  <td>{u}</td>
                  <td className="mono">{salts[i]}</td>
                  <td className="mono" style={{ wordBreak: 'break-all' }}>
                    {salted[i]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="lab-note">
        Sans sel, deux mots de passe identiques donnent la même empreinte : une table précalculée (rainbow table) les casse
        tous d'un coup. Le sel rend chaque empreinte unique, mais SHA-256 reste beaucoup trop rapide pour stocker des mots
        de passe : utilisez Argon2id, scrypt ou bcrypt, qui intègrent le sel et un coût réglable.
      </p>
    </div>
  );
}
