import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import './subnet.css';

const presets = ['192.168.10.37/26', '10.42.7.200/12', '172.20.5.9/30', '100.72.1.1/10', '169.254.12.3/16', '203.0.113.9/31', '80.12.34.56/20', '198.51.100.7/32'];

type Parsed = { ok: true; ip: number; prefix: number } | { ok: false; error: string };

function parse(raw: string): Parsed {
  const s = raw.trim();
  if (!s) return { ok: false, error: 'Saisissez une adresse en notation CIDR, par exemple 192.168.10.37/26.' };
  const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\s*\/\s*(\d{1,2}))?$/);
  if (!m) return { ok: false, error: 'Format attendu : quatre octets séparés par des points, puis /préfixe (ex. 10.0.0.1/8).' };
  const octets = m.slice(1, 5).map(Number);
  if (octets.some((o) => o > 255)) return { ok: false, error: 'Chaque octet doit être compris entre 0 et 255.' };
  if (m[5] === undefined) return { ok: false, error: 'Ajoutez la longueur de préfixe, par exemple /24.' };
  const prefix = Number(m[5]);
  if (prefix > 32) return { ok: false, error: 'La longueur de préfixe doit être comprise entre 0 et 32.' };
  const ip = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  return { ok: true, ip, prefix };
}

const maskOf = (prefix: number) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0);
const dotted = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
const bin32 = (n: number) => (n >>> 0).toString(2).padStart(32, '0');
const fmt = (n: number) => n.toLocaleString('fr-FR');

interface Range {
  base: string;
  prefix: number;
  label: string;
  tag: 'tag-good' | 'tag-info' | 'tag-warn' | 'tag-bad';
  ref: string;
  note: string;
}

const ranges: Range[] = [
  { base: '255.255.255.255', prefix: 32, label: 'Broadcast limité', tag: 'tag-bad', ref: 'RFC 919', note: 'Diffusion sur le segment local uniquement, jamais routée.' },
  { base: '0.0.0.0', prefix: 8, label: '« Ce réseau »', tag: 'tag-bad', ref: 'RFC 1122', note: 'Adresse source avant configuration (DHCP), non attribuable.' },
  { base: '10.0.0.0', prefix: 8, label: 'Privée', tag: 'tag-good', ref: 'RFC 1918', note: 'Non routée sur Internet : l\'accès sortant passe par du NAT.' },
  { base: '100.64.0.0', prefix: 10, label: 'Partagée (CGNAT)', tag: 'tag-info', ref: 'RFC 6598', note: 'Espace entre le client et le NAT de l\'opérateur (Carrier-Grade NAT).' },
  { base: '127.0.0.0', prefix: 8, label: 'Loopback', tag: 'tag-warn', ref: 'RFC 1122', note: 'Boucle locale : le trafic ne quitte jamais la machine.' },
  { base: '169.254.0.0', prefix: 16, label: 'Link-local (APIPA)', tag: 'tag-warn', ref: 'RFC 3927', note: 'Auto-attribuée en l\'absence de DHCP ; 169.254.169.254 sert aussi de service de métadonnées dans le cloud, cible classique des SSRF.' },
  { base: '172.16.0.0', prefix: 12, label: 'Privée', tag: 'tag-good', ref: 'RFC 1918', note: 'Non routée sur Internet : l\'accès sortant passe par du NAT.' },
  { base: '192.0.2.0', prefix: 24, label: 'Documentation (TEST-NET-1)', tag: 'tag-info', ref: 'RFC 5737', note: 'Réservée aux exemples, ne doit jamais apparaître sur un réseau réel.' },
  { base: '192.168.0.0', prefix: 16, label: 'Privée', tag: 'tag-good', ref: 'RFC 1918', note: 'Non routée sur Internet : l\'accès sortant passe par du NAT.' },
  { base: '198.18.0.0', prefix: 15, label: 'Tests de performance', tag: 'tag-info', ref: 'RFC 2544', note: 'Réservée aux bancs de test d\'équipements réseau.' },
  { base: '198.51.100.0', prefix: 24, label: 'Documentation (TEST-NET-2)', tag: 'tag-info', ref: 'RFC 5737', note: 'Réservée aux exemples, ne doit jamais apparaître sur un réseau réel.' },
  { base: '203.0.113.0', prefix: 24, label: 'Documentation (TEST-NET-3)', tag: 'tag-info', ref: 'RFC 5737', note: 'Réservée aux exemples, ne doit jamais apparaître sur un réseau réel.' },
  { base: '224.0.0.0', prefix: 4, label: 'Multicast', tag: 'tag-warn', ref: 'RFC 5771', note: 'Adresse de groupe : désigne une destination, jamais un hôte source.' },
  { base: '240.0.0.0', prefix: 4, label: 'Réservée', tag: 'tag-bad', ref: 'RFC 1112', note: 'Ancienne classe E, inutilisable en pratique.' },
];

function classify(ip: number): Range {
  for (const r of ranges) {
    const p = parse(`${r.base}/${r.prefix}`);
    if (p.ok && ((ip & maskOf(r.prefix)) >>> 0) === p.ip) return r;
  }
  return { base: '', prefix: 0, label: 'Publique', tag: 'tag-bad', ref: 'IANA', note: 'Routable sur Internet : tout service exposé est joignable par n\'importe qui.' };
}

function historicClass(ip: number) {
  const o = ip >>> 24;
  if (o < 128) return 'A';
  if (o < 192) return 'B';
  if (o < 224) return 'C';
  if (o < 240) return 'D (multicast)';
  return 'E (réservée)';
}

interface Hosts {
  network: number;
  broadcast: number | null;
  first: number;
  last: number;
  usable: number;
  total: number;
}

function hosts(network: number, prefix: number): Hosts {
  const total = 2 ** (32 - prefix);
  const top = (network + total - 1) >>> 0;
  if (prefix === 32) return { network, broadcast: null, first: network, last: network, usable: 1, total };
  if (prefix === 31) return { network, broadcast: null, first: network, last: top, usable: 2, total };
  return { network, broadcast: top, first: network + 1, last: top - 1, usable: total - 2, total };
}

function Bits({ value, prefix }: { value: number; prefix: number }) {
  const b = bin32(value);
  return (
    <span className="sn-bits">
      {[0, 1, 2, 3].map((o) => (
        <span key={o} className="sn-octet">
          {b
            .slice(o * 8, o * 8 + 8)
            .split('')
            .map((bit, i) => (
              <span key={i} className={o * 8 + i < prefix ? 'net' : 'host'}>
                {bit}
              </span>
            ))}
        </span>
      ))}
    </span>
  );
}

export default function SubnetLab() {
  const [input, setInput] = useState('192.168.10.37/26');
  const [splitTo, setSplitTo] = useState(28);
  const parsed = useMemo(() => parse(input), [input]);

  if (!parsed.ok) {
    return (
      <div className="lab sn">
        <Controls input={input} setInput={setInput} />
        <p className="lab-note sn-error" role="alert">
          <Icon name="alert" size={14} /> {parsed.error}
        </p>
      </div>
    );
  }

  const { ip, prefix } = parsed;
  const mask = maskOf(prefix);
  const wildcard = ~mask >>> 0;
  const network = (ip & mask) >>> 0;
  const h = hosts(network, prefix);
  const cls = classify(ip);

  let position = 'Adresse d\'hôte du réseau.';
  if (prefix <= 30 && ip === network) position = 'Il s\'agit de l\'adresse réseau elle-même : elle identifie le sous-réseau et ne s\'attribue pas à un hôte.';
  else if (prefix <= 30 && ip === h.broadcast) position = 'Il s\'agit de l\'adresse de broadcast : elle ne s\'attribue pas à un hôte.';

  const target = Math.min(Math.max(splitTo, prefix + 1), 32);
  const canSplit = prefix < 32;
  const subCount = canSplit ? 2 ** (target - prefix) : 0;
  const subSize = 2 ** (32 - target);
  const shown = Math.min(subCount, 16);

  return (
    <div className="lab sn">
      <Controls input={input} setInput={setInput} />

      <div className="lab-row">
        <span className={`tag ${cls.tag}`}>{cls.label}</span>
        <span className="ref">{cls.ref}</span>
        <span className="muted small">{cls.note}</span>
      </div>

      <div className="table-wrap">
        <table className="sn-table">
          <tbody>
            <tr>
              <th scope="row">Adresse réseau</th>
              <td className="mono">
                {dotted(network)}/{prefix}
              </td>
            </tr>
            <tr>
              <th scope="row">Masque</th>
              <td className="mono">
                {dotted(mask)} <span className="muted">· {prefix} bits à 1</span>
              </td>
            </tr>
            <tr>
              <th scope="row">Wildcard</th>
              <td className="mono">{dotted(wildcard)}</td>
            </tr>
            <tr>
              <th scope="row">Broadcast</th>
              <td className="mono">{h.broadcast === null ? <span className="muted">aucun</span> : dotted(h.broadcast)}</td>
            </tr>
            <tr>
              <th scope="row">Première adresse utilisable</th>
              <td className="mono">{dotted(h.first)}</td>
            </tr>
            <tr>
              <th scope="row">Dernière adresse utilisable</th>
              <td className="mono">{dotted(h.last)}</td>
            </tr>
            <tr>
              <th scope="row">Hôtes utilisables</th>
              <td className="mono">
                {fmt(h.usable)} <span className="muted">sur {fmt(h.total)} adresses</span>
              </td>
            </tr>
            <tr>
              <th scope="row">Classe historique</th>
              <td>
                {historicClass(ip)} <span className="muted small">(notion remplacée par CIDR en 1993)</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="lab-note">
        <strong>{dotted(ip)}</strong> : {position}
        {prefix === 31 && ' En /31, la RFC 3021 autorise les deux adresses sur une liaison point à point : pas d\'adresse réseau ni de broadcast.'}
        {prefix === 32 && ' Un /32 désigne un seul hôte (route d\'hôte) : loopback de routeur, règle de pare-feu ciblée.'}
      </p>

      <div className="sn-bin">
        <div className="sn-bin-legend">
          <span>
            <i className="net" /> Bits réseau ({prefix})
          </span>
          <span>
            <i className="host" /> Bits hôte ({32 - prefix})
          </span>
        </div>
        {[
          ['Adresse', ip],
          ['Masque', mask],
          ['Réseau (ET)', network],
          ['Broadcast (OU wildcard)', (network | wildcard) >>> 0],
        ].map(([label, v]) => (
          <div key={label as string} className="sn-bin-row">
            <span className="sn-bin-label">{label}</span>
            <Bits value={v as number} prefix={prefix} />
          </div>
        ))}
      </div>

      <div className="sn-split">
        <div className="lab-row">
          <label className="field sn-split-field">
            Découper en sous-réseaux de taille
            <select className="input" value={target} disabled={!canSplit} onChange={(e) => setSplitTo(Number(e.target.value))}>
              {canSplit ? (
                Array.from({ length: 32 - prefix }, (_, i) => prefix + 1 + i).map((p) => (
                  <option key={p} value={p}>
                    /{p} · {fmt(hosts(0, p).usable)} hôte{hosts(0, p).usable > 1 ? 's' : ''}
                  </option>
                ))
              ) : (
                <option>Un /32 ne se découpe pas</option>
              )}
            </select>
          </label>
          {canSplit && (
            <span className="muted small">
              {fmt(subCount)} sous-réseaux /{target} ({target - prefix} bit{target - prefix > 1 ? 's' : ''} empruntés à la partie hôte)
              {subCount > shown && `, ${shown} premiers affichés`}
            </span>
          )}
        </div>
        {canSplit && (
          <div className="table-wrap">
            <table className="sn-subs">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Réseau</th>
                  <th>Plage utilisable</th>
                  <th>Broadcast</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: shown }, (_, i) => {
                  const s = hosts((network + i * subSize) >>> 0, target);
                  const mine = ((ip & maskOf(target)) >>> 0) === s.network;
                  return (
                    <tr key={i} className={mine ? 'mine' : ''}>
                      <td className="mono">{i + 1}</td>
                      <td className="mono">
                        {dotted(s.network)}/{target}
                      </td>
                      <td className="mono">
                        {dotted(s.first)} – {dotted(s.last)}
                      </td>
                      <td className="mono">{s.broadcast === null ? '—' : dotted(s.broadcast)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Controls({ input, setInput }: { input: string; setInput: (v: string) => void }) {
  return (
    <>
      <label className="field">
        Adresse IPv4 et préfixe (CIDR)
        <input
          className="input sn-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          placeholder="192.168.10.37/26"
        />
      </label>
      <div className="lab-row sn-presets">
        {presets.map((p) => (
          <button key={p} className={`btn sn-preset ${p === input ? 'active' : ''}`} onClick={() => setInput(p)}>
            {p}
          </button>
        ))}
      </div>
    </>
  );
}
