import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ecus, hotspots } from './vehicleData';

export interface CarScene {
  setXray(on: boolean): void;
  setAttack(on: boolean): void;
  focus(id: string | null): void;
  /** Positions écran des points d'intérêt, mises à jour à chaque image. */
  onFrame(cb: (pts: { id: string; x: number; y: number; front: boolean }[]) => void): void;
  dispose(): void;
}

/** Profil fermé aux angles arrondis : chaque sommet devient le point de contrôle d'une courbe. */
function profileShape(pts: [number, number][], sharp: number[] = []) {
  const s = new THREE.Shape();
  const n = pts.length;
  const mid = (i: number): [number, number] => {
    const a = pts[i % n];
    const b = pts[(i + 1) % n];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  const start = mid(n - 1);
  s.moveTo(start[0], start[1]);
  for (let i = 0; i < n; i++) {
    const m = mid(i);
    if (sharp.includes(i)) {
      s.lineTo(pts[i][0], pts[i][1]);
      s.lineTo(m[0], m[1]);
    } else s.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]);
  }
  return s;
}

/** Dégradé radial utilisé pour l'ombre de contact et le sol. */
function radialTexture(inner: string, outer: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, inner);
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createCarScene(container: HTMLElement): CarScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x07090f, 9, 20);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(5.2, 2.6, 5.4);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.7, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 3;
  controls.maxDistance = 11;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.enablePan = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.6;

  // Lumières
  scene.add(new THREE.HemisphereLight(0xbfd8ff, 0x0a0d14, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(4, 6, 3);
  scene.add(key);
  const rimC = new THREE.PointLight(0x22d3ee, 18, 12);
  rimC.position.set(-4, 2, -3);
  scene.add(rimC);
  const rimV = new THREE.PointLight(0xa78bfa, 14, 12);
  rimV.position.set(3, 1.5, -4);
  scene.add(rimV);

  // Sol
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(9, 64),
    new THREE.MeshBasicMaterial({ map: radialTexture('#121a2a', '#07090f'), depthWrite: false }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const grid = new THREE.PolarGridHelper(7, 16, 10, 64, 0x1d2a40, 0x131c2c);
  grid.position.y = 0.002;
  scene.add(grid);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.8),
    new THREE.MeshBasicMaterial({ map: radialTexture('rgba(0,0,0,0.85)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.004;
  scene.add(shadow);

  const car = new THREE.Group();
  scene.add(car);

  // Carrosserie : profil latéral extrudé sur la largeur.
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c2638,
    metalness: 0.55,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 1,
  });
  const bodyShape = profileShape(
    [
      [-2.2, 0.3], [-2.3, 0.58], [-2.22, 0.9], [-1.9, 1.0], [-1.5, 1.02],
      [1.2, 0.98], [1.9, 0.9], [2.26, 0.74], [2.32, 0.5], [2.2, 0.3],
    ],
    [0, 9],
  );
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: 1.7, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 8 });
  bodyGeo.translate(0, 0, -0.85);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  car.add(body);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1628,
    metalness: 0.2,
    roughness: 0.05,
    transmission: 0,
    transparent: true,
    opacity: 0.88,
    clearcoat: 1,
  });
  const cabinShape = profileShape([[-1.6, 0.98], [-1.15, 1.4], [-0.7, 1.47], [0.35, 1.47], [0.7, 1.38], [1.3, 0.98]], [0, 5]);
  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, { depth: 1.42, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 3 });
  cabinGeo.translate(0, 0, -0.71);
  const cabin = new THREE.Mesh(cabinGeo, glassMat);
  car.add(cabin);

  // Toit (bande opaque)
  const roofGeo = new THREE.BoxGeometry(1.35, 0.03, 1.36);
  const roof = new THREE.Mesh(roofGeo, bodyMat);
  roof.position.set(-0.35, 1.5, 0);
  car.add(roof);

  // Antenne « aileron de requin »
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 12), bodyMat);
  fin.scale.set(1.8, 1, 0.7);
  fin.position.set(-0.95, 1.58, 0);
  car.add(fin);

  // Feux
  const lightMat = (c: number) => new THREE.MeshBasicMaterial({ color: c });
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 1.5), lightMat(0x9be9ff));
  front.position.set(2.3, 0.72, 0);
  car.add(front);
  const rear = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 1.6), lightMat(0xff3355));
  rear.position.set(-2.32, 0.82, 0);
  car.add(rear);

  // Arêtes (visibles surtout en vue rayons X)
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.0 });
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(bodyGeo, 25), edgeMat);
  car.add(edges);
  const cabinEdges = new THREE.LineSegments(new THREE.EdgesGeometry(cabinGeo, 25), edgeMat);
  car.add(cabinEdges);

  // Roues
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x9aa7b8, metalness: 0.9, roughness: 0.25 });
  for (const x of [1.35, -1.38]) {
    for (const z of [0.86, -0.86]) {
      const w = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.1, 16, 40), tireMat);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 28), rimMat);
      rim.rotation.x = Math.PI / 2;
      for (let i = 0; i < 5; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.04), rimMat);
        spoke.rotation.z = (i / 5) * Math.PI;
        spoke.position.z = z > 0 ? 0.08 : -0.08;
        w.add(spoke);
      }
      w.add(tire, rim);
      w.position.set(x, 0.38, z);
      car.add(w);
    }
  }

  // Réseau interne : calculateurs et bus reliés à la passerelle.
  const internal = new THREE.Group();
  internal.visible = false;
  car.add(internal);
  const gw = ecus[0];
  const curves: { curve: THREE.CatmullRomCurve3; color: THREE.Color }[] = [];
  for (const e of ecus) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(e.id === 'bms' ? 1.3 : 0.18, e.id === 'bms' ? 0.08 : 0.1, e.id === 'bms' ? 1.1 : 0.14),
      new THREE.MeshStandardMaterial({ color: e.color, emissive: e.color, emissiveIntensity: 0.6, roughness: 0.4 }),
    );
    box.position.set(...e.pos);
    internal.add(box);
    if (e.id === 'gw') continue;
    const a = new THREE.Vector3(...gw.pos);
    const b = new THREE.Vector3(...e.pos);
    const mid = a.clone().lerp(b, 0.5);
    mid.y = Math.min(a.y, b.y) - 0.08;
    const curve = new THREE.CatmullRomCurve3([a, mid, b]);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.012, 6, false),
      new THREE.MeshBasicMaterial({ color: 0x3b4f6e }),
    );
    internal.add(tube);
    curves.push({ curve, color: new THREE.Color(e.color) });
  }
  // Paquets circulant sur les bus
  const packets: { mesh: THREE.Mesh; c: number; t: number; speed: number; dir: number }[] = [];
  const pktGeo = new THREE.SphereGeometry(0.025, 10, 10);
  curves.forEach((c, i) => {
    for (let k = 0; k < 2; k++) {
      const mesh = new THREE.Mesh(pktGeo, new THREE.MeshBasicMaterial({ color: c.color }));
      internal.add(mesh);
      packets.push({ mesh, c: i, t: Math.random(), speed: 0.25 + Math.random() * 0.25, dir: k ? 1 : -1 });
    }
  });
  // Paquets malveillants (mode attaque) : depuis le phare avant vers la passerelle.
  const attackCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.2, 0.65, 0.7),
    new THREE.Vector3(1.6, 0.55, 0.75),
    new THREE.Vector3(1.0, 0.48, 0.4),
    new THREE.Vector3(...gw.pos),
  ]);
  const attackGroup = new THREE.Group();
  attackGroup.visible = false;
  internal.add(attackGroup);
  attackGroup.add(new THREE.Mesh(new THREE.TubeGeometry(attackCurve, 40, 0.014, 6, false), new THREE.MeshBasicMaterial({ color: 0xff2d55 })));
  const evil: { mesh: THREE.Mesh; t: number }[] = [];
  for (let k = 0; k < 6; k++) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff2d55 }));
    attackGroup.add(mesh);
    evil.push({ mesh, t: k / 6 });
  }

  // Points d'intérêt (petites sphères lumineuses)
  const hsMeshes = new Map<string, THREE.Mesh>();
  for (const h of hotspots) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    m.position.set(...h.pos);
    car.add(m);
    hsMeshes.set(h.id, m);
  }

  // Animation de caméra vers un point d'intérêt
  let camGoal: THREE.Vector3 | null = null;
  let targetGoal: THREE.Vector3 | null = null;
  const center = new THREE.Vector3(0, 0.7, 0);

  let frameCb: Parameters<CarScene['onFrame']>[0] | null = null;
  let running = true;
  let visible = true;
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  const camDir = new THREE.Vector3();

  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(container);

  const stopAuto = () => {
    controls.autoRotate = false;
    camGoal = null;
    targetGoal = null;
  };
  renderer.domElement.addEventListener('pointerdown', stopAuto);

  const loop = () => {
    if (!running) return;
    requestAnimationFrame(loop);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (camGoal && targetGoal) {
      camera.position.lerp(camGoal, 0.06);
      controls.target.lerp(targetGoal, 0.08);
      if (camera.position.distanceTo(camGoal) < 0.01) camGoal = null;
    }
    controls.update();

    const pulse = 1 + Math.sin(t * 4) * 0.25;
    hsMeshes.forEach((m) => m.scale.setScalar(pulse));

    if (internal.visible) {
      for (const p of packets) {
        p.t = (p.t + p.speed * dt * p.dir + 1) % 1;
        curves[p.c].curve.getPointAt(p.t, p.mesh.position);
      }
      if (attackGroup.visible) {
        for (const e of evil) {
          e.t = (e.t + dt * 0.45) % 1;
          attackCurve.getPointAt(e.t, e.mesh.position);
        }
      }
    }

    renderer.render(scene, camera);

    if (frameCb) {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camDir.copy(camera.position).sub(center).normalize();
      const pts = hotspots.map((hs) => {
        tmp.set(...hs.pos);
        const toPt = tmp.clone().sub(center);
        toPt.y = 0;
        const flat = camDir.clone();
        flat.y = 0;
        const front = toPt.length() < 0.4 || toPt.normalize().dot(flat.normalize()) > -0.25;
        tmp.project(camera);
        return { id: hs.id, x: (tmp.x * 0.5 + 0.5) * w, y: (-tmp.y * 0.5 + 0.5) * h, front };
      });
      frameCb(pts);
    }
  };
  loop();

  return {
    setXray(on) {
      internal.visible = on;
      bodyMat.opacity = on ? 0.1 : 1;
      bodyMat.depthWrite = !on;
      glassMat.opacity = on ? 0.06 : 0.88;
      glassMat.depthWrite = !on;
      edgeMat.opacity = on ? 0.35 : 0;
      tireMat.transparent = on;
      tireMat.opacity = on ? 0.35 : 1;
    },
    setAttack(on) {
      attackGroup.visible = on;
    },
    focus(id) {
      controls.autoRotate = false;
      if (!id) {
        camGoal = new THREE.Vector3(5.2, 2.6, 5.4);
        targetGoal = center.clone();
        return;
      }
      const h = hotspots.find((x) => x.id === id);
      if (!h) return;
      const p = new THREE.Vector3(...h.pos);
      const out = p.clone().sub(center);
      out.y = 0;
      if (out.lengthSq() < 0.05) out.set(1, 0, 1);
      out.normalize();
      camGoal = p.clone().add(out.multiplyScalar(4.2)).add(new THREE.Vector3(0, 1.4, 0));
      targetGoal = p.clone().lerp(center, 0.35);
    },
    onFrame(cb) {
      frameCb = cb;
    },
    dispose() {
      running = false;
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('pointerdown', stopAuto);
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
