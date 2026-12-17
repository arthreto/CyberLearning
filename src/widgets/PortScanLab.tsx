import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import './portscan.css';

type Kind = 'open' | 'closed' | 'filtered';
type ScanType = 'sS' | 'sT';
type Policy = 'drop' | 'icmp' | 'rst';

const TARGET = '10.0.0.5';
const SCANNER = '10.0.0.99';

const ports: { port: number; service: string; kind: Kind }[] = [
  { port: 21, service: 'ftp', kind: 'closed' },
  { port: 22, service: 'ssh', kind: 'open' },
  { port: 25, service: 'smtp', kind: 'closed' },
  { port: 53, service: 'domain', kind: 'open' },
  { port: 80, service: 'http', kind: 'open' },
  { port: 443, service: 'https', kind: 'open' },
  { port: 445, service: 'microsoft-ds', kind: 'filtered' },
  { port: 3389, service: 'ms-wbt-server', kind: 'filtered' },
  { port: 8080, service: 'http-proxy', kind: 'closed' },
];

interface Line {
  dir: 'out' | 'in' | 'wait' | 'res' | 'cmd';
  text: string;
  delay: number;
}

interface Result {
  port: number;
  service: string;
  state: Kind;
  reason: string;
}

interface Run {
  type: ScanType;
  policy: Policy;
  lines: Line[];
  results: Result[];
  simulatedMs: number;
}

const policyLabel: Record<Policy, string> = {
  drop: 'DROP',
  icmp: 'REJECT (ICMP)',
  rst: 'REJECT (TCP RST)',
};

function simulate(type: ScanType, policy: Policy): Run {
  const lines: Line[] = [];
  const results: Result[] = [];
  let ms = 0;
  const cmd = `${type === 'sS' ? 'sudo ' : ''}nmap -${type} -p ${ports.map((p) => p.port).join(',')} --reason ${TARGET}`;
  lines.push({ dir: 'cmd', text: `$ ${cmd}`, delay: 200 });
  const out = (text: string) => lines.push({ dir: 'out', text, delay: 140 });
  const inn = (text: string) => lines.push({ dir: 'in', text, delay: 200 });
  const wait = (text: string) => lines.push({ dir: 'wait', text, delay: 750 });
  const res = (r: Result) => {
    results.push(r);
    lines.push({ dir: 'res', text: `${r.port}/tcp : ${r.state} (${r.reason})`, delay: 160 });
  };

  for (const p of ports) {
    const dst = `${TARGET}:${p.port}`;
    out(`SYN      → ${dst}`);
    if (p.kind === 'open') {
      inn(`SYN/ACK  ← ${dst}`);
      if (type === 'sS') {
        out(`RST      → ${dst}   poignée de main abandonnée`);
      } else {
        out(`ACK      → ${dst}   connexion établie, visible par l'application`);
        out(`RST/ACK  → ${dst}   fermeture immédiate`);
      }
      ms += 2;
      res({ port: p.port, service: p.service, state: 'open', reason: 'syn-ack' });
    } else if (p.kind === 'closed') {
      inn(`RST/ACK  ← ${dst}   aucun service en écoute`);
      ms += 2;
      res({ port: p.port, service: p.service, state: 'closed', reason: 'reset' });
    } else if (policy === 'drop') {
      wait(`…        aucune réponse (délai dépassé)`);
      out(`SYN      → ${dst}   retransmission`);
      wait(`…        aucune réponse (délai dépassé)`);
      ms += 2000;
      res({ port: p.port, service: p.service, state: 'filtered', reason: 'no-response' });
    } else if (policy === 'icmp') {
      inn(`ICMP 3/3 ← ${TARGET}   port unreachable, émis par le pare-feu`);
      ms += 2;
      res({ port: p.port, service: p.service, state: 'filtered', reason: 'port-unreach' });
    } else {
      inn(`RST/ACK  ← ${dst}   forgé par le pare-feu`);
      ms += 2;
      res({ port: p.port, service: p.service, state: 'closed', reason: 'reset' });
    }
  }
  return { type, policy, lines, results, simulatedMs: ms };
}

const stateTag: Record<Kind, string> = { open: 'tag-good', closed: 'tag-info', filtered: 'tag-warn' };

export default function PortScanLab() {
  const [type, setType] = useState<ScanType>('sS');
  const [policy, setPolicy] = useState<Policy>('drop');
  const [run, setRun] = useState<Run | null>(null);
  const [shown, setShown] = useState(0);
  const consoleRef = useRef<HTMLPreElement>(null);

  const total = run?.lines.length ?? 0;
  const running = run !== null && shown < total;
  const done = run !== null && shown >= total;

  useEffect(() => {
    if (!run || shown >= run.lines.length) return;
    const t = window.setTimeout(() => setShown((s) => s + 1), run.lines[shown].delay);
    return () => window.clearTimeout(t);
  }, [run, shown]);

  useEffect(() => {
    const el = consoleRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown]);

  const launch = () => {
    setRun(simulate(type, policy));
    setShown(0);
  };

  const counts = run
    ? run.results.reduce<Record<Kind, number>>((acc, r) => ({ ...acc, [r.state]: acc[r.state] + 1 }), { open: 0, closed: 0, filtered: 0 })
    : null;

  return (
    <div className="lab ps">
      <div className="ps-topo">
        <div className="ps-node">
          <Icon name="terminal" size={18} />
          <span>
            <strong>Scanner</strong>
            <span className="mono">{SCANNER}</span>
          </span>
        </div>
        <div className={`ps-wire ${running ? 'live' : ''}`} aria-hidden="true">
          <span />
        </div>
        <div className="ps-node ps-fw">
          <Icon name="shield" size={18} />
          <span>
            <strong>Pare-feu</strong>
            <span className="mono">{policyLabel[policy]}</span>
          </span>
        </div>
        <div className={`ps-wire ${running ? 'live' : ''}`} aria-hidden="true">
          <span />
        </div>
        <div className="ps-node">
          <Icon name="target" size={18} />
          <span>
            <strong>Cible</strong>
            <span className="mono">{TARGET}</span>
          </span>
        </div>
      </div>

      <div className="lab-row ps-controls">
        <div className="field">
          Type de scan
          <div className="seg" role="group" aria-label="Type de scan">
            <button className={type === 'sS' ? 'active' : ''} onClick={() => setType('sS')} disabled={running}>
              SYN « -sS »
            </button>
            <button className={type === 'sT' ? 'active' : ''} onClick={() => setType('sT')} disabled={running}>
              Connect « -sT »
            </button>
          </div>
        </div>
        <div className="field">
          Politique du pare-feu sur 445 et 3389
          <div className="seg ps-seg-wrap" role="group" aria-label="Politique du pare-feu">
            {(Object.keys(policyLabel) as Policy[]).map((p) => (
              <button key={p} className={policy === p ? 'active' : ''} onClick={() => setPolicy(p)} disabled={running}>
                {policyLabel[p]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lab-row">
        <button className="btn btn-primary" onClick={launch} disabled={running}>
          <Icon name="play" size={15} /> Lancer le scan
        </button>
        {running && (
          <button className="btn" onClick={() => setShown(total)}>
            Afficher le résultat
          </button>
        )}
        <span className="muted small">Simulation locale : aucun paquet n'est émis.</span>
      </div>

      <pre className="console ps-console" ref={consoleRef} aria-live="off">
        {!run && <span className="muted">Choisissez les paramètres puis lancez le scan.</span>}
        {run?.lines.slice(0, shown).map((l, i) => (
          <span key={i} className={`ps-line ${l.dir}`}>
            {l.text}
            {'\n'}
          </span>
        ))}
        {running && <span className="ps-cursor">▍</span>}
      </pre>

      {done && run && counts && (
        <>
          <div className="console ps-report">
            <div>Nmap scan report for {TARGET}</div>
            <div className="muted">Host is up (0.0020s latency).</div>
          </div>
          <div className="table-wrap">
            <table className="ps-table">
              <thead>
                <tr>
                  <th>PORT</th>
                  <th>STATE</th>
                  <th>SERVICE</th>
                  <th>REASON</th>
                </tr>
              </thead>
              <tbody>
                {run.results.map((r) => (
                  <tr key={r.port}>
                    <td className="mono">{r.port}/tcp</td>
                    <td>
                      <span className={`tag ${stateTag[r.state]}`}>{r.state}</span>
                    </td>
                    <td className="mono">{r.service}</td>
                    <td className="mono muted">{r.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="lab-note">
            <strong>
              {counts.open} open, {counts.closed} closed, {counts.filtered} filtered
            </strong>{' '}
            en {(run.simulatedMs / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 3 })} s simulées.{' '}
            {run.policy === 'drop' &&
              'Avec DROP, chaque port filtré coûte deux délais d\'attente : c\'est ce qui rend les scans lents face à un pare-feu, sans rien révéler de ce qu\'il protège.'}
            {run.policy === 'icmp' &&
              'Avec REJECT en ICMP, le scan est rapide, mais le message « port unreachable » trahit la présence d\'un filtrage : nmap classe le port en filtered.'}
            {run.policy === 'rst' &&
              'Avec REJECT en TCP RST, le pare-feu imite une pile TCP sans service : 445 et 3389 apparaissent closed, indiscernables d\'un port réellement fermé.'}
          </p>
        </>
      )}

      <div className="ps-states">
        <div>
          <span className="tag tag-good">open</span>
          <p>Un service écoute : la cible répond SYN/ACK. C'est une surface d'attaque à inventorier et à justifier.</p>
        </div>
        <div>
          <span className="tag tag-info">closed</span>
          <p>Aucun service : la pile TCP répond RST. Le port est joignable, et l'hôte est donc actif.</p>
        </div>
        <div>
          <span className="tag tag-warn">filtered</span>
          <p>Pas de réponse ou erreur ICMP : un pare-feu bloque la sonde. Impossible de savoir si un service se trouve derrière.</p>
        </div>
      </div>

      <p className="lab-note">
        <strong>Pourquoi le scan SYN est dit « semi-ouvert » :</strong> le scanner envoie SYN, reçoit SYN/ACK puis répond RST au
        lieu d'ACK. La poignée de main n'est jamais terminée : l'application ne voit aucune connexion, ce qui rend le scan plus
        rapide et plus discret dans les journaux applicatifs (un IDS le détecte néanmoins). Forger ces paquets demande un accès
        raw socket, donc les droits administrateur. Le scan Connect passe par l'appel système <span className="mono">connect()</span>{' '}
        : aucun privilège requis, mais chaque connexion aboutie est journalisée par le service.
      </p>
      <p className="lab-note">
        <Icon name="alert" size={14} /> Ne scannez que des systèmes pour lesquels vous disposez d'une autorisation écrite : en
        France, un scan non autorisé peut relever des articles 323-1 et suivants du Code pénal.
      </p>
    </div>
  );
}
