import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { createCarScene, type CarScene } from '../three/carScene';
import { hotspots } from '../three/vehicleData';
import './vehicle3d.css';

const rangeClass = { Physique: 'tag-info', 'Proximité radio': 'tag-warn', 'À distance': 'tag-bad' } as const;

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function Vehicle3D() {
  const stage = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<CarScene | null>(null);
  const labels = useRef(new Map<string, HTMLButtonElement>());
  const [sel, setSel] = useState<string | null>(null);
  const [xray, setXray] = useState(false);
  const [attack, setAttack] = useState(false);
  const [supported] = useState(webglAvailable);

  useEffect(() => {
    if (!stage.current || !supported) return;
    const s = createCarScene(stage.current);
    sceneRef.current = s;
    s.onFrame((pts) => {
      for (const p of pts) {
        const el = labels.current.get(p.id);
        if (!el) continue;
        el.style.transform = `translate(${p.x}px, ${p.y}px)`;
        el.classList.toggle('behind', !p.front);
      }
    });
    return () => {
      s.dispose();
      sceneRef.current = null;
    };
  }, [supported]);

  useEffect(() => sceneRef.current?.setXray(xray), [xray]);
  useEffect(() => sceneRef.current?.setAttack(attack), [attack]);

  const select = (id: string | null) => {
    setSel(id);
    sceneRef.current?.focus(id);
  };

  const h = hotspots.find((x) => x.id === sel);
  const idx = h ? hotspots.indexOf(h) : -1;

  return (
    <div className="v3d">
      <div className="v3d-stage" ref={stage}>
        {!supported && <div className="v3d-fallback">WebGL n'est pas disponible dans ce navigateur : la liste des surfaces reste consultable.</div>}
        {supported &&
          hotspots.map((hs, i) => (
            <button
              key={hs.id}
              ref={(el) => {
                if (el) labels.current.set(hs.id, el);
                else labels.current.delete(hs.id);
              }}
              className={`v3d-pin ${sel === hs.id ? 'active' : ''}`}
              onClick={() => select(sel === hs.id ? null : hs.id)}
              aria-label={hs.title}
            >
              <span className="v3d-pin-dot">{i + 1}</span>
              <span className="v3d-pin-label">{hs.title}</span>
            </button>
          ))}
        <div className="v3d-toolbar">
          <label className="toggle">
            <input type="checkbox" checked={xray} onChange={(e) => setXray(e.target.checked)} />
            Vue rayons X
          </label>
          <label className={`toggle ${!xray ? 'dim' : ''}`}>
            <input type="checkbox" checked={attack} disabled={!xray} onChange={(e) => setAttack(e.target.checked)} />
            Injection CAN
          </label>
          {sel && (
            <button className="btn v3d-reset" onClick={() => select(null)}>
              <Icon name="reset" size={14} /> Vue d'ensemble
            </button>
          )}
        </div>
        {xray && (
          <div className="v3d-legend">
            <span><i style={{ background: '#22d3ee' }} /> Passerelle</span>
            <span><i style={{ background: '#f43f5e' }} /> Châssis / moteur</span>
            <span><i style={{ background: '#fbbf24' }} /> Carrosserie / énergie</span>
            <span><i style={{ background: '#a78bfa' }} /> Connectivité</span>
            <span><i style={{ background: '#34d399' }} /> ADAS</span>
            {attack && <span><i style={{ background: '#ff2d55' }} /> Trames injectées</span>}
          </div>
        )}
        <div className="v3d-hint">Glisser pour tourner · molette pour zoomer · cliquer sur un point</div>
      </div>

      <aside className="v3d-panel">
        {!h ? (
          <>
            <h4>Surfaces d'attaque</h4>
            <p className="muted small">
              Un véhicule récent embarque des dizaines de calculateurs et plusieurs interfaces radio. Choisissez un point
              d'entrée.
            </p>
            {attack && (
              <p className="lab-note">
                <strong>Injection CAN :</strong> un boîtier branché sur le faisceau d'un phare émet des trames usurpées. Le bus
                étant en diffusion et sans authentification, la passerelle et les calculateurs les acceptent comme
                légitimes.
              </p>
            )}
            <ol className="v3d-list">
              {hotspots.map((hs, i) => (
                <li key={hs.id}>
                  <button onClick={() => select(hs.id)}>
                    <span className="v3d-num">{i + 1}</span>
                    <span>
                      <strong>{hs.title}</strong>
                      <span className="muted small">{hs.short}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <div className="v3d-detail">
            <div className="v3d-detail-nav">
              <button className="icon-btn" onClick={() => select(hotspots[(idx - 1 + hotspots.length) % hotspots.length].id)} aria-label="Précédent">
                <Icon name="arrow-left" size={16} />
              </button>
              <span className="muted small">
                {idx + 1} / {hotspots.length}
              </span>
              <button className="icon-btn" onClick={() => select(hotspots[(idx + 1) % hotspots.length].id)} aria-label="Suivant">
                <Icon name="arrow-right" size={16} />
              </button>
              <button className="icon-btn" onClick={() => select(null)} aria-label="Fermer">
                <Icon name="x" size={16} />
              </button>
            </div>
            <h4>{h.title}</h4>
            <div className="lab-row">
              <span className={`tag ${rangeClass[h.range]}`}>{h.range}</span>
              {h.exposure.map((e) => (
                <span key={e} className="ref">
                  {e}
                </span>
              ))}
            </div>
            <section>
              <h5>
                <Icon name="alert" size={14} /> Pourquoi c'est vulnérable
              </h5>
              <p>{h.why}</p>
            </section>
            <section>
              <h5>
                <Icon name="target" size={14} /> Attaques
              </h5>
              <ul>
                {h.attacks.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </section>
            <section>
              <h5>
                <Icon name="flag" size={14} /> Cas réels
              </h5>
              <ul>
                {h.cases.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </section>
            <section className="v3d-def">
              <h5>
                <Icon name="shield" size={14} /> Défenses
              </h5>
              <ul>
                {h.defenses.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </aside>
    </div>
  );
}
