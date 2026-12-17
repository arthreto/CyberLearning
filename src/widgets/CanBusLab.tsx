import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import './canbus.css';

/**
 * Simulation pédagogique d'un bus CAN.
 * Le « MAC » SecOC est simulé (FNV-1a tronqué) : il illustre le principe, pas un algorithme réel.
 */

interface Frame {
  t: number;
  id: number;
  data: number[];
  src: 'ecu' | 'attacker';
  note: string;
  verdict?: 'ok' | 'rejected' | 'lost';
  reason?: string;
  fv?: number;
  mac?: number;
}

const KEY = 0x5ec0c;
const hex = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, '0');

function fnvMac(id: number, data: number[], fv: number) {
  let h = 0x811c9dc5 ^ KEY;
  for (const b of [id >> 8, id & 0xff, ...data, fv & 0xff]) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h & 0xffffff; // MAC tronqué à 24 bits, comme souvent sur CAN classique
}

const ID_SPEED = 0x0c4;
const ID_RPM = 0x1a0;
const ID_DOORS = 0x2a0;
const ID_LIGHTS = 0x3b5;

const describe = (id: number, d: number[]) => {
  switch (id) {
    case ID_SPEED:
      return `Vitesse ${Math.round(((d[0] << 8) | d[1]) / 100)} km/h`;
    case ID_RPM:
      return `Régime ${(d[0] << 8) | d[1]} tr/min`;
    case ID_DOORS:
      return d[0] === 0 ? 'Commande : déverrouiller' : 'Commande : verrouiller';
    case ID_LIGHTS:
      return d[0] ? 'Feux allumés' : 'Feux éteints';
    case 0x000:
      return 'Identifiant le plus prioritaire';
    default:
      return 'Identifiant inconnu';
  }
};

export default function CanBusLab() {
  const [log, setLog] = useState<Frame[]>([]);
  const [secoc, setSecoc] = useState(false);
  const [ids, setIds] = useState(true);
  const [locked, setLocked] = useState(true);
  const [speed, setSpeed] = useState(0);
  const [flood, setFlood] = useState(false);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [customId, setCustomId] = useState('2A0');
  const [customData, setCustomData] = useState('00');
  const fv = useRef(17); // compteur de fraîcheur côté émetteurs légitimes
  const lastFvSeen = useRef(16);
  const captured = useRef<Frame | null>(null);
  const doorTimes = useRef<number[]>([]);
  const t0 = useRef(performance.now());
  const secocRef = useRef(secoc);
  const floodRef = useRef(flood);
  const idsRef = useRef(ids);
  secocRef.current = secoc;
  floodRef.current = flood;
  idsRef.current = ids;

  const push = useCallback((f: Frame) => setLog((l) => [f, ...l].slice(0, 40)), []);

  const alert = useCallback((msg: string) => {
    setAlerts((a) => (a[0] === msg ? a : [msg, ...a].slice(0, 4)));
  }, []);

  /** Réception par les calculateurs : vérification SecOC puis effet. */
  const receive = useCallback(
    (f: Frame) => {
      const now = performance.now();
      if (floodRef.current && f.id !== 0x000) {
        push({ ...f, verdict: 'lost', reason: 'Arbitrage perdu : bus saturé' });
        return;
      }
      if (secocRef.current && f.id === ID_DOORS) {
        if (f.mac === undefined || f.fv === undefined) {
          push({ ...f, verdict: 'rejected', reason: 'SecOC : MAC absent' });
          return;
        }
        if (fnvMac(f.id, f.data, f.fv) !== f.mac) {
          push({ ...f, verdict: 'rejected', reason: 'SecOC : MAC invalide' });
          return;
        }
        if (f.fv <= lastFvSeen.current) {
          push({ ...f, verdict: 'rejected', reason: 'SecOC : compteur de fraîcheur déjà utilisé (rejeu)' });
          return;
        }
        lastFvSeen.current = f.fv;
      }
      if (f.id === ID_DOORS) {
        setLocked(f.data[0] !== 0);
        doorTimes.current = [...doorTimes.current.filter((x) => now - x < 2000), now];
        if (idsRef.current && doorTimes.current.length > 2) alert('IDS : fréquence anormale sur 0x2A0 (commande de portes)');
        if (idsRef.current && f.src === 'attacker' && !secocRef.current)
          alert('IDS : commande 0x2A0 sans action préalable sur la clé (incohérence de contexte)');
      }
      if (f.id === ID_SPEED) setSpeed(((f.data[0] << 8) | f.data[1]) / 100);
      push({ ...f, verdict: 'ok' });
    },
    [push, alert],
  );

  const legit = useCallback(
    (id: number, data: number[]) => {
      const f: Frame = { t: performance.now() - t0.current, id, data, src: 'ecu', note: describe(id, data) };
      if (secocRef.current && id === ID_DOORS) {
        fv.current += 1;
        f.fv = fv.current;
        f.mac = fnvMac(id, data, f.fv);
      }
      if (id === ID_DOORS && data[0] === 0) captured.current = { ...f };
      receive(f);
    },
    [receive],
  );

  // Trafic périodique légitime
  useEffect(() => {
    let tick = 0;
    let v = 4800;
    const iv = setInterval(() => {
      tick++;
      v = Math.max(0, Math.min(9000, v + Math.round((Math.random() - 0.45) * 300)));
      legit(ID_SPEED, [v >> 8, v & 0xff, 0, 0]);
      if (tick % 2 === 0) {
        const rpm = 900 + Math.round(v / 4);
        legit(ID_RPM, [rpm >> 8, rpm & 0xff]);
      }
      if (tick % 7 === 0) legit(ID_LIGHTS, [1]);
      if (floodRef.current) {
        push({ t: performance.now() - t0.current, id: 0x000, data: [0, 0, 0, 0, 0, 0, 0, 0], src: 'attacker', note: describe(0, []), verdict: 'ok' });
        if (idsRef.current) alert('IDS : rafale sur l\'identifiant 0x000, charge du bus à 100 %');
      }
    }, 450);
    return () => clearInterval(iv);
  }, [legit, push, alert]);

  const attacker = (id: number, data: number[], extra?: Partial<Frame>) =>
    receive({ t: performance.now() - t0.current, id, data, src: 'attacker', note: describe(id, data), ...extra });

  const doLock = () => legit(ID_DOORS, [1]);
  const doUnlockLegit = () => legit(ID_DOORS, [0]);

  const replay = () => {
    const c = captured.current;
    if (!c) {
      alert('Aucune trame de déverrouillage capturée : déverrouillez d\'abord avec la clé.');
      return;
    }
    attacker(c.id, c.data, { fv: c.fv, mac: c.mac, note: 'Rejeu de la trame capturée' });
  };

  const startFlood = () => {
    setFlood(true);
    setTimeout(() => setFlood(false), 3500);
  };

  const sendCustom = () => {
    const id = parseInt(customId, 16);
    const data = customData
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((b) => parseInt(b, 16) & 0xff);
    if (Number.isNaN(id) || id > 0x7ff || data.some(Number.isNaN) || data.length > 8) {
      alert('Trame invalide : ID sur 11 bits (000 à 7FF), 0 à 8 octets en hexadécimal.');
      return;
    }
    attacker(id, data);
  };

  return (
    <div className="lab canlab">
      <div className="canlab-top">
        <div className={`can-state ${locked ? 'locked' : 'unlocked'}`}>
          <Icon name="lock" size={22} />
          <div>
            <span className="muted small">Portes</span>
            <strong>{locked ? 'Verrouillées' : 'Déverrouillées'}</strong>
          </div>
        </div>
        <div className={`can-state ${flood ? 'dos' : ''}`}>
          <Icon name="radar" size={22} />
          <div>
            <span className="muted small">Tableau de bord</span>
            <strong>{flood ? 'Plus de données' : `${speed.toFixed(0)} km/h`}</strong>
          </div>
        </div>
        <div className="can-state">
          <Icon name="shield" size={22} />
          <div className="can-toggles">
            <label className="toggle">
              <input type="checkbox" checked={secoc} onChange={(e) => setSecoc(e.target.checked)} /> SecOC sur 0x2A0
            </label>
            <label className="toggle">
              <input type="checkbox" checked={ids} onChange={(e) => setIds(e.target.checked)} /> IDS embarqué
            </label>
          </div>
        </div>
      </div>

      <div className="lab-grid2">
        <div className="can-actions">
          <span className="can-col-title">Propriétaire</span>
          <div className="lab-row">
            <button className="btn" onClick={doUnlockLegit}>
              <Icon name="key" size={15} /> Déverrouiller (clé)
            </button>
            <button className="btn" onClick={doLock}>
              <Icon name="lock" size={15} /> Verrouiller
            </button>
          </div>
          <span className="can-col-title bad">Attaquant branché sur le bus</span>
          <div className="lab-row">
            <button className="btn btn-danger" onClick={() => attacker(ID_DOORS, [0])}>
              Injecter 0x2A0 [00]
            </button>
            <button className="btn btn-danger" onClick={replay}>
              Rejouer une trame capturée
            </button>
            <button className="btn btn-danger" onClick={startFlood} disabled={flood}>
              Saturer avec 0x000
            </button>
          </div>
          <div className="lab-row can-custom">
            <label className="field">
              ID (hex)
              <input className="input" value={customId} onChange={(e) => setCustomId(e.target.value)} maxLength={3} />
            </label>
            <label className="field grow">
              Données (octets hex)
              <input className="input" value={customData} onChange={(e) => setCustomData(e.target.value)} placeholder="00 3C 1F" />
            </label>
            <button className="btn" onClick={sendCustom}>
              Envoyer
            </button>
          </div>
          {alerts.length > 0 && (
            <div className="can-alerts">
              {alerts.map((a, i) => (
                <div key={i} className="tag tag-warn">
                  <Icon name="alert" size={13} /> {a}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="can-explain lab-note">
          {!secoc ? (
            <>
              <strong>Sans SecOC</strong>, la trame de l'attaquant est indiscernable de celle du calculateur de carrosserie :
              le CAN ne transporte aucune information sur l'émetteur. Injection et rejeu réussissent.
            </>
          ) : (
            <>
              <strong>Avec SecOC</strong>, chaque trame 0x2A0 porte un compteur de fraîcheur et un MAC calculé avec une clé
              partagée par les calculateurs légitimes. Une trame forgée échoue à la vérification du MAC, une trame rejouée
              échoue au contrôle du compteur. La saturation du bus reste possible : SecOC protège l'intégrité, pas la
              disponibilité.
            </>
          )}
        </div>
      </div>

      <div className="table-wrap can-log">
        <table>
          <thead>
            <tr>
              <th>Temps</th>
              <th>ID</th>
              <th>Données</th>
              <th>Interprétation</th>
              <th>Résultat</th>
            </tr>
          </thead>
          <tbody>
            {log.map((f, i) => (
              <tr key={i} className={`${f.src} ${f.verdict}`}>
                <td className="mono">{(f.t / 1000).toFixed(2)}</td>
                <td className="mono">0x{hex(f.id, 3)}</td>
                <td className="mono">
                  {f.data.map((b) => hex(b)).join(' ')}
                  {f.fv !== undefined && <span className="can-sec"> | FV {hex(f.fv & 0xff)} MAC {hex(f.mac ?? 0, 6)}</span>}
                </td>
                <td>
                  {f.src === 'attacker' && <span className="tag tag-bad">attaquant</span>} {f.note}
                </td>
                <td>
                  {f.verdict === 'ok' && <span className="tag tag-good">acceptée</span>}
                  {f.verdict === 'rejected' && <span className="tag tag-bad">{f.reason}</span>}
                  {f.verdict === 'lost' && <span className="tag tag-warn">{f.reason}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
