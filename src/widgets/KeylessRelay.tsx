import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import './keyless.css';

type Mode = 'near' | 'home' | 'relay' | 'uwb';
type Pt = [number, number];

const CAR: Pt = [655, 168];
const KEY_HOME: Pt = [150, 172];
const KEY_NEAR: Pt = [540, 178];
const RELAY_B: Pt = [262, 172];
const RELAY_A: Pt = [575, 196];

interface Step {
  from: Pt;
  to: Pt;
  color: string;
  text: string;
}

const LF = '#22d3ee';
const UHF = '#a78bfa';

const scenarios: Record<Mode, { label: string; steps: Step[]; result: { ok: boolean; text: string } }> = {
  near: {
    label: 'Propriétaire à côté',
    steps: [
      { from: CAR, to: KEY_NEAR, color: LF, text: 'Le véhicule émet un défi en basse fréquence (LF, 125 kHz). Sa portée ne dépasse pas 1 à 2 mètres.' },
      { from: KEY_NEAR, to: CAR, color: UHF, text: 'La clé calcule la réponse avec sa clé secrète et répond en UHF (433 ou 868 MHz).' },
    ],
    result: { ok: true, text: 'Réponse valide reçue : le véhicule se déverrouille. C\'est le fonctionnement normal.' },
  },
  home: {
    label: 'Clé dans la maison',
    steps: [{ from: CAR, to: [470, 175], color: LF, text: 'Le défi LF s\'éteint au bout de quelques mètres : la clé, à 30 m, ne le reçoit pas.' }],
    result: { ok: false, text: 'Aucune réponse : le véhicule reste verrouillé.' },
  },
  relay: {
    label: 'Attaque par relais',
    steps: [
      { from: CAR, to: RELAY_A, color: LF, text: 'Le complice A, près de la portière, capte le défi LF du véhicule.' },
      { from: RELAY_A, to: RELAY_B, color: '#f43f5e', text: 'Le boîtier A transmet le signal brut au boîtier B par une liaison radio longue portée.' },
      { from: RELAY_B, to: KEY_HOME, color: LF, text: 'Le boîtier B, contre le mur de la maison, réémet le défi à proximité de la clé.' },
      { from: KEY_HOME, to: RELAY_B, color: UHF, text: 'La clé répond normalement : elle ne peut pas savoir que le véhicule est loin.' },
      { from: RELAY_B, to: CAR, color: '#f43f5e', text: 'La réponse authentique revient par le même chemin jusqu\'au véhicule.' },
    ],
    result: {
      ok: true,
      text: 'Le véhicule s\'ouvre et autorise le démarrage. Aucune cryptographie n\'a été cassée : seule la notion de proximité a été falsifiée.',
    },
  },
  uwb: {
    label: 'Relais contre UWB',
    steps: [
      { from: CAR, to: RELAY_A, color: LF, text: 'Le complice A capte le défi, cette fois émis en ultra-large bande (UWB) avec horodatage précis.' },
      { from: RELAY_A, to: RELAY_B, color: '#f43f5e', text: 'Le signal est relayé : chaque mètre parcouru et chaque traitement ajoutent du temps.' },
      { from: RELAY_B, to: KEY_HOME, color: LF, text: 'La clé reçoit le défi et répond, en indiquant son propre délai de traitement.' },
      { from: KEY_HOME, to: CAR, color: UHF, text: 'Le véhicule mesure le temps aller-retour (time of flight) et en déduit la distance.' },
    ],
    result: {
      ok: false,
      text: 'Temps de vol mesuré : environ 220 ns, soit plus de 30 m. Le seuil est de 2 m : refus. La vitesse de la lumière ne peut pas être dépassée, le relais est donc détecté.',
    },
  },
};

function Signal({ step, k }: { step: Step; k: number }) {
  const [p, setP] = useState<Pt>(step.from);
  useEffect(() => {
    setP(step.from);
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setP(step.to)));
    return () => cancelAnimationFrame(r);
  }, [step, k]);
  return (
    <g className="kr-signal" style={{ transform: `translate(${p[0]}px, ${p[1]}px)` }}>
      <circle r="14" fill={step.color} opacity="0.18" />
      <circle r="6" fill={step.color} />
    </g>
  );
}

export default function KeylessRelay() {
  const [mode, setMode] = useState<Mode>('relay');
  const [step, setStep] = useState(-1);
  const sc = scenarios[mode];
  const done = step >= sc.steps.length;

  useEffect(() => {
    if (step < 0 || done) return;
    const t = setTimeout(() => setStep((s) => s + 1), 1700);
    return () => clearTimeout(t);
  }, [step, done]);

  const run = () => setStep(0);
  const keyPos = mode === 'near' ? KEY_NEAR : KEY_HOME;
  const relays = mode === 'relay' || mode === 'uwb';

  return (
    <div className="lab kr">
      <div className="lab-row">
        <div className="seg">
          {(Object.keys(scenarios) as Mode[]).map((m) => (
            <button
              key={m}
              className={m === mode ? 'active' : ''}
              onClick={() => {
                setMode(m);
                setStep(-1);
              }}
            >
              {scenarios[m].label}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={run} disabled={step >= 0 && !done}>
          <Icon name="play" size={14} /> {step < 0 ? 'Lancer' : 'Rejouer'}
        </button>
      </div>

      <svg viewBox="0 0 800 260" className="kr-svg" role="img" aria-label="Schéma de l'attaque par relais">
        <line x1="0" y1="222" x2="800" y2="222" className="kr-ground" />
        {/* Maison */}
        <path d="M40 222 V120 L140 60 L240 120 V222 Z" className="kr-house" />
        <text x="140" y="245" className="kr-label">Maison</text>
        {/* Véhicule */}
        <path d="M590 210 L598 182 Q606 168 622 166 L650 150 Q664 142 684 142 L720 142 Q738 142 748 158 L760 176 Q770 182 770 196 L770 210 Z" className="kr-car" />
        <circle cx="618" cy="212" r="12" className="kr-wheel" />
        <circle cx="740" cy="212" r="12" className="kr-wheel" />
        <text x="680" y="245" className="kr-label">Véhicule</text>
        {/* Portée LF */}
        <circle cx={CAR[0]} cy={CAR[1]} r="80" className="kr-range" />
        {/* Distance */}
        <line x1="150" y1="40" x2="655" y2="40" className="kr-dist" />
        <text x="402" y="32" className="kr-label">≈ 30 m</text>
        {/* Clé */}
        <g style={{ transform: `translate(${keyPos[0]}px, ${keyPos[1]}px)` }} className="kr-key">
          <rect x="-11" y="-16" width="22" height="32" rx="6" />
          <circle cy="-4" r="3" />
        </g>
        <text x={keyPos[0]} y={keyPos[1] + 34} className="kr-label small">Clé</text>
        {relays && (
          <>
            <g className="kr-relay" style={{ transform: `translate(${RELAY_A[0]}px, ${RELAY_A[1]}px)` }}>
              <rect x="-12" y="-10" width="24" height="20" rx="4" />
              <text y="4">A</text>
            </g>
            <g className="kr-relay" style={{ transform: `translate(${RELAY_B[0]}px, ${RELAY_B[1]}px)` }}>
              <rect x="-12" y="-10" width="24" height="20" rx="4" />
              <text y="4">B</text>
            </g>
          </>
        )}
        {step >= 0 && !done && <Signal step={sc.steps[step]} k={step} />}
        {done && (
          <g className={`kr-result ${sc.result.ok ? 'open' : 'closed'}`}>
            <circle cx={CAR[0] + 25} cy="110" r="18" />
            <text x={CAR[0] + 25} y="116">{sc.result.ok ? '✓' : '✕'}</text>
          </g>
        )}
      </svg>

      <ol className="kr-steps">
        {sc.steps.map((s, i) => (
          <li key={i} className={i === step ? 'cur' : i < step ? 'past' : ''}>
            <span className="kr-dot" style={{ background: s.color }} />
            {s.text}
          </li>
        ))}
        {done && <li className={`kr-final ${sc.result.ok ? 'bad' : 'good'}`}>{sc.result.text}</li>}
      </ol>
      <p className="lab-note">
        <strong>Protections :</strong> mesure de distance UWB (norme IEEE 802.15.4z, Digital Key 3.0 du Car Connectivity
        Consortium), clé qui coupe sa radio lorsqu'elle est immobile, désactivation du mode mains libres, code PIN au
        démarrage.
      </p>
    </div>
  );
}
