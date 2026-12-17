import { useMemo, useState } from 'react';

type Tab = 'cesar' | 'vigenere' | 'xor';

const A = 'A'.charCodeAt(0);
const clean = (s: string) =>
  s
    .toUpperCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

function shift(text: string, k: number) {
  return clean(text).replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - A + k + 26 * 10) % 26) + A));
}

function vigenere(text: string, key: string, dir: 1 | -1) {
  const k = clean(key).replace(/[^A-Z]/g, '');
  if (!k) return clean(text);
  let j = 0;
  return clean(text).replace(/[A-Z]/g, (c) => {
    const s = k.charCodeAt(j++ % k.length) - A;
    return String.fromCharCode(((c.charCodeAt(0) - A + dir * s + 26) % 26) + A);
  });
}

/** Fréquences des lettres en français (en %). */
const FR = [7.6, 0.9, 3.3, 3.7, 14.7, 1.1, 0.9, 0.7, 7.5, 0.6, 0.1, 5.5, 3.0, 7.1, 5.8, 2.5, 1.4, 6.7, 7.9, 7.2, 6.3, 1.8, 0.1, 0.4, 0.3, 0.1];

function chi2(text: string) {
  const counts = new Array(26).fill(0);
  let n = 0;
  for (const c of text) {
    const i = c.charCodeAt(0) - A;
    if (i >= 0 && i < 26) {
      counts[i]++;
      n++;
    }
  }
  if (!n) return Infinity;
  return counts.reduce((s, c, i) => {
    const e = (FR[i] / 100) * n;
    return s + ((c - e) * (c - e)) / e;
  }, 0);
}

const toHex = (bytes: number[]) => bytes.map((b) => b.toString(16).padStart(2, '0')).join(' ');
const xorBytes = (a: number[], key: number[]) => a.map((b, i) => b ^ key[i % key.length]);
const enc = (s: string) => [...new TextEncoder().encode(s)];

export default function CipherLab() {
  const [tab, setTab] = useState<Tab>('cesar');
  const [plain, setPlain] = useState('Rendez-vous demain à la passerelle, apportez la clé de diagnostic.');
  const [k, setK] = useState(3);
  const [vkey, setVkey] = useState('CAN');
  const [xkey, setXkey] = useState('K3Y');
  const [plain2, setPlain2] = useState('Ordre de virement : 2500 euros.');

  const caesar = shift(plain, k);
  const brute = useMemo(
    () =>
      Array.from({ length: 25 }, (_, i) => {
        const cand = shift(caesar, -(i + 1));
        return { shift: i + 1, text: cand, score: chi2(cand) };
      }).sort((a, b) => a.score - b.score),
    [caesar],
  );
  const vig = vigenere(plain, vkey, 1);

  const c1 = xorBytes(enc(plain), enc(xkey || ' '));
  const c2 = xorBytes(enc(plain2), enc(xkey || ' '));
  const leak = c1.slice(0, Math.min(c1.length, c2.length)).map((b, i) => b ^ c2[i]);

  return (
    <div className="lab">
      <div className="lab-row">
        <div className="seg">
          <button className={tab === 'cesar' ? 'active' : ''} onClick={() => setTab('cesar')}>
            César
          </button>
          <button className={tab === 'vigenere' ? 'active' : ''} onClick={() => setTab('vigenere')}>
            Vigenère
          </button>
          <button className={tab === 'xor' ? 'active' : ''} onClick={() => setTab('xor')}>
            XOR et réutilisation de clé
          </button>
        </div>
      </div>
      <label className="field">
        Texte clair
        <textarea className="textarea" value={plain} onChange={(e) => setPlain(e.target.value)} />
      </label>

      {tab === 'cesar' && (
        <>
          <label className="field">
            Décalage : {k}
            <input type="range" min={1} max={25} value={k} onChange={(e) => setK(Number(e.target.value))} />
          </label>
          <div className="field">
            Texte chiffré
            <pre className="console">{caesar}</pre>
          </div>
          <h4>Cassage : 25 clés possibles seulement</h4>
          <p className="muted small" style={{ margin: 0 }}>
            Chaque décalage est essayé, puis classé selon la proximité avec les fréquences des lettres en français (test du
            χ²).
          </p>
          <div className="table-wrap" style={{ maxHeight: 220, overflowY: 'auto' }}>
            <table>
              <tbody>
                {brute.slice(0, 8).map((b, i) => (
                  <tr key={b.shift}>
                    <td className="mono">{b.shift}</td>
                    <td className="mono">{b.text.slice(0, 70)}</td>
                    <td>{i === 0 && <span className="tag tag-good">meilleur candidat</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'vigenere' && (
        <>
          <label className="field">
            Clé
            <input className="input" value={vkey} onChange={(e) => setVkey(e.target.value)} />
          </label>
          <div className="field">
            Texte chiffré
            <pre className="console">{vig}</pre>
          </div>
          <div className="field">
            Déchiffrement avec la clé
            <pre className="console">{vigenere(vig, vkey, -1)}</pre>
          </div>
          <p className="lab-note">
            Vigenère applique un décalage différent selon la position, ce qui aplatit les fréquences. Mais la clé se
            répète : la méthode de Kasiski et l'indice de coïncidence retrouvent sa longueur, puis chaque colonne se casse
            comme un César. Un chiffrement moderne (AES-GCM, ChaCha20-Poly1305) ne présente pas de structure exploitable de
            ce type.
          </p>
        </>
      )}

      {tab === 'xor' && (
        <>
          <div className="lab-grid2">
            <label className="field">
              Clé XOR (répétée)
              <input className="input" value={xkey} onChange={(e) => setXkey(e.target.value)} />
            </label>
            <label className="field">
              Second message chiffré avec la même clé
              <input className="input" value={plain2} onChange={(e) => setPlain2(e.target.value)} />
            </label>
          </div>
          <div className="field">
            C1 = M1 ⊕ K
            <pre className="console">{toHex(c1)}</pre>
          </div>
          <div className="field">
            C2 = M2 ⊕ K
            <pre className="console">{toHex(c2)}</pre>
          </div>
          <div className="field">
            C1 ⊕ C2 = M1 ⊕ M2 : la clé a disparu
            <pre className="console">{toHex(leak)}</pre>
          </div>
          <p className="lab-note">
            Si l'attaquant connaît ou devine une partie de M1 (un en-tête, une formule de politesse), il obtient directement
            la partie correspondante de M2. C'est la faille de la réutilisation d'un flux de clé : elle touche aussi les
            chiffrements modernes en mode flot (CTR, GCM) lorsque le nonce est réutilisé. Le masque jetable n'est sûr que si
            la clé est aléatoire, aussi longue que le message et utilisée une seule fois.
          </p>
        </>
      )}
    </div>
  );
}
