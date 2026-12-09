// Supervision DUT — scène de démonstration vidéo.
// Tout est fonction du temps t (secondes) : window.__demo.seek(ms) rend une image déterministe.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1920, H = 1080, DURATION = 76;

/* ============================================================ icônes Lucide (v0.468, ISC) */
const L = {
  search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  chevronDown:'<path d="m6 9 6 6 6-6"/>', chevronRight:'<path d="m9 18 6-6-6-6"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  plus:'<path d="M5 12h14"/><path d="M12 5v14"/>', minus:'<path d="M5 12h14"/>',
  rotateCcw:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  rotateCw:'<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  house:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  fileText:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  fileCheck:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m9 15 2 2 4-4"/>',
  filePen:'<path d="M12.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v9.5"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>',
  send:'<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  shieldCheck:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  printer:'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  scanLine:'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
  flag:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
  ban:'<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  check:'<path d="M20 6 9 17l-5-5"/>', x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  checkCircle:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  xCircle:'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  alertTriangle:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  building:'<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
  warehouse:'<path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12"/><path d="M6 14h12"/><rect width="12" height="12" x="6" y="10"/>',
  crosshair:'<circle cx="12" cy="12" r="10"/><line x1="22" x2="18" y1="12" y2="12"/><line x1="6" x2="2" y1="12" y2="12"/><line x1="12" x2="12" y1="6" y2="2"/><line x1="12" x2="12" y1="22" y2="18"/>',
  arrowUpRight:'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  inbox:'<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  qrcode:'<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
  mapPin:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
};
const svg = (n, sw = 1.9) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${L[n] || ''}</svg>`;
function hydrateIcons(root = document) { root.querySelectorAll('i[data-i]').forEach(el => { el.innerHTML = svg(el.dataset.i); }); }

/* ============================================================ outils temps */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const EASE = {
  lin: k => k,
  io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  in: k => k * k * k,
  out: k => 1 - Math.pow(1 - k, 3),
  sio: k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2,
};
const prog = (t, a, b, e = 'io') => EASE[e](clamp((t - a) / (b - a)));
/** Keyframes [[t, v, ease]] -> valeur interpolée. */
function track(list, t) {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) {
    const [t1, v1, e = 'io'] = list[i];
    if (t <= t1) { const [t0, v0] = list[i - 1]; return t1 === t0 ? v1 : lerp(v0, v1, EASE[e]((t - t0) / (t1 - t0))); }
  }
  return list[list.length - 1][1];
}
/** visibilité d'un élément sur [a,b] avec fondu. */
const vis = (t, a, b, f = .35) => Math.min(clamp((t - a) / f), clamp((b - t) / f));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ============================================================ renderer */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#E9EDF3');

const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 3000);

const hemi = new THREE.HemisphereLight('#FFFFFF', '#C9D3E0', 1.55);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFFFFF', 2.1);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.04;
sun.shadow.radius = 4;
scene.add(sun, sun.target);

/* ============================================================ matériaux & géométries */
const C = {
  ground:'#E8ECF2', concrete:'#E2E7EE', road:'#D3DAE3', roadLine:'#FFFFFF', curb:'#F5F7FA', grass:'#D7EBD3',
  water:'#A8CBEF', white:'#F7F8FA', wall:'#EEF1F5', navy:'#0B3D6F', blue:'#1F63C2', blue2:'#0E56A4', blueLt:'#4C8BE0',
  orange:'#F17D0C', yellow:'#F5B70A', dark:'#28313C', glass:'#2C4A6E', tree1:'#7CC58A', tree2:'#93D29C', trunk:'#9A7A5C',
  cacao:'#9A6A43', sack:'#C9A985', pallet:'#C59B6A', skin:'#6B4A35',
};
const matCache = new Map();
function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: .82, metalness: 0, ...o }));
  return matCache.get(k);
}
const geoCache = new Map();
function rgeo(w, h, d, r = .12) {
  const k = [w, h, d, r].join();
  if (!geoCache.has(k)) {
    const rr = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001);
    geoCache.set(k, rr > .02 ? new RoundedBoxGeometry(w, h, d, 2, rr) : new THREE.BoxGeometry(w, h, d));
  }
  return geoCache.get(k);
}
/** boîte posée au sol : y = base. */
function B(p, w, h, d, m, x, y, z, r = .12, shadow = true) {
  const mesh = new THREE.Mesh(rgeo(w, h, d, r), typeof m === 'string' ? mat(m) : m);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = shadow; mesh.receiveShadow = true;
  p.add(mesh); return mesh;
}
function plane(p, w, d, color, x, z, y = 0.01, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), typeof color === 'string' ? mat(color, o) : color);
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; p.add(m); return m;
}
function cyl(p, r, h, color, x, y, z, seg = 18) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), typeof color === 'string' ? mat(color) : color);
  m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m;
}

/* ============================================================ textures canvas */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function trailerTex(brand, sub, accent, ink = '#0B3D6F') {
  return canvasTex(1024, 340, (g, w, h) => {
    g.fillStyle = '#FBFCFD'; g.fillRect(0, 0, w, h);
    g.fillStyle = accent; g.fillRect(0, h - 46, w, 46);
    g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, h - 52, w, 6);
    roundRect(g, 70, 74, 128, 128, 26); g.fillStyle = accent; g.fill();
    g.fillStyle = '#fff'; g.font = '700 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(brand.split(' ').map(s => s[0]).join('').slice(0, 2), 134, 140);
    g.textAlign = 'left'; g.fillStyle = ink; g.font = '700 74px Inter'; g.fillText(brand, 232, 122);
    g.fillStyle = '#6B7684'; g.font = '500 36px Inter'; g.fillText(sub, 236, 186);
  });
}
function containerTex(color) {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let x = 6; x < w; x += 18) { g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(x, 10, 5, h - 20); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + 6, 10, 3, h - 20); }
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
  });
}
function signTex(text, bg = '#0B3D6F', fg = '#FFFFFF', w = 1024, h = 128, size = 58) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; g.font = `700 ${size}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3);
  });
}
const stripeTex = canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#E11D2E'; g.fillRect(i * 32, 0, 32, h); } });
const contMats = {};
for (const c of ['#1F63C2', '#F17D0C', '#F2F4F7', '#0B3D6F', '#9FB6D3', '#D9DEE6', '#3E7DD8']) contMats[c] = new THREE.MeshStandardMaterial({ map: containerTex(c), roughness: .8 });
const CONT_COLORS = Object.keys(contMats);

/* ============================================================ objets */
function tree(p, x, z, s = 1, k = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  cyl(g, .22, 1.5, C.trunk, 0, 0, 0, 8);
  const f = new THREE.Mesh(new THREE.SphereGeometry(1.45, 18, 14), mat(k ? C.tree2 : C.tree1));
  f.scale.y = 1.18; f.position.y = 2.7; f.castShadow = true; f.receiveShadow = true; g.add(f);
  p.add(g); return g;
}
function container(p, x, y, z, color, len = 6.1, rotY = 0) {
  const m = new THREE.Mesh(rgeo(len, 2.55, 2.45, .06), contMats[color]);
  m.position.set(x, y + 1.275, z); m.rotation.y = rotY; m.castShadow = m.receiveShadow = true; p.add(m); return m;
}
const wheelGeo = new THREE.CylinderGeometry(.56, .56, .42, 20); wheelGeo.rotateX(Math.PI / 2);
const hubGeo = new THREE.CylinderGeometry(.24, .24, .46, 12); hubGeo.rotateX(Math.PI / 2);

/** Semi-remorque, avant vers +x. kind: 'box' | 'container' */
function makeTruck({ cab = C.blue, kind = 'box', brand = 'ABC TRANSPORT CI', sub = 'Transport de marchandises', accent = C.blue2, cont = '#F17D0C' } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  B(body, 12.4, .4, 2.0, C.dark, -.2, .62, 0, .05);
  // cabine
  B(body, 2.7, 3.0, 2.55, cab, 4.75, 1.0, 0, .32);
  B(body, .12, 1.15, 2.2, C.glass, 6.12, 2.45, 0, .05, false);          // pare-brise
  B(body, 1.25, .9, .08, C.glass, 4.95, 2.6, 1.29, .03, false);          // vitres latérales
  B(body, 1.25, .9, .08, C.glass, 4.95, 2.6, -1.29, .03, false);
  B(body, .1, .55, 1.9, '#DCE3EC', 6.14, 1.2, 0, .04, false);            // calandre
  B(body, 2.2, .28, 2.45, '#FFFFFF', 4.7, 3.98, 0, .1);                  // déflecteur
  for (const s of [1, -1]) { B(body, .14, .22, .5, '#FFF6D6', 6.14, 1.55, s * .8, .03, false); }
  // remorque
  if (kind === 'box') {
    const tr = B(body, 9.4, 3.25, 2.55, C.white, -1.55, 1.0, 0, .14);
    const tex = trailerTex(brand, sub, accent);
    for (const s of [1, -1]) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 3.0), new THREE.MeshStandardMaterial({ map: tex, roughness: .7 }));
      pl.position.set(-1.55, 2.62, s * 1.285); if (s < 0) pl.rotation.y = Math.PI; pl.receiveShadow = true; body.add(pl);
    }
    B(body, .1, 3.0, 2.3, '#E3E8EF', -6.27, 1.1, 0, .05, false);
  } else {
    B(body, 9.6, .3, 2.4, '#3A434F', -1.55, 1.0, 0, .05);
    const m = new THREE.Mesh(rgeo(9.4, 2.6, 2.45, .06), contMats[cont]); m.position.set(-1.55, 1.3 + 1.3, 0); m.castShadow = m.receiveShadow = true; body.add(m);
  }
  // roues
  const wheels = [];
  for (const wx of [4.9, 1.9, -3.6, -4.9]) for (const s of [1, -1]) {
    const w = new THREE.Mesh(wheelGeo, mat('#1E242C')); w.position.set(wx, .56, s * 1.06); w.castShadow = true; g.add(w);
    const h = new THREE.Mesh(hubGeo, mat('#C7CED8')); w.add(h); wheels.push(w);
  }
  g.userData.wheels = wheels;
  return g;
}

function pinMesh(color = C.blue2) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 18), mat(color, { roughness: .45 }));
  head.position.y = 1.95; head.castShadow = true; g.add(head);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.82, 1.7, 24), mat(color, { roughness: .45 }));
  cone.rotation.x = Math.PI; cone.position.y = 1.05; cone.castShadow = true; g.add(cone);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.46, 16, 12), mat('#FFFFFF', { roughness: .4 }));
  dot.position.set(0, 1.95, 0); dot.scale.set(1, 1, .4); dot.position.z = .82; g.add(dot);
  const dot2 = dot.clone(); dot2.position.z = -.82; g.add(dot2);
  const dot3 = dot.clone(); dot3.position.set(.82, 1.95, 0); dot3.scale.set(.4, 1, 1); g.add(dot3);
  const dot4 = dot3.clone(); dot4.position.x = -.82; g.add(dot4);
  return g;
}
function ringMesh(color = C.blue2, r = 1.8) {
  const m = new THREE.Mesh(new THREE.RingGeometry(r * .78, r, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .5, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = .05; return m;
}
function person(p, x, z, rotY = 0, vest = C.orange) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
  B(g, .32, .9, .26, C.navy, 0, 0, -.13, .08); B(g, .32, .9, .26, C.navy, 0, 0, .13, .08);
  B(g, .5, .95, .72, vest, 0, .88, 0, .2);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.26, 16, 12), mat(C.skin)); head.position.y = 2.1; head.castShadow = true; g.add(head);
  B(g, .56, .14, .56, C.navy, .04, 2.26, 0, .06);
  B(g, .1, .36, .5, '#1B2430', .38, 1.25, 0, .04);   // tablette
  p.add(g); return g;
}
function lamp(p, x, z) { cyl(p, .1, 6, '#C9D1DC', x, 0, z, 8); B(p, 1.4, .18, .4, '#C9D1DC', x - .55, 6, z, .05); }

/* ============================================================ monde */
const world = new THREE.Group(); scene.add(world);
plane(world, 4000, 4000, C.ground, 200, 0, 0);

// route principale (axe Abidjan – Bouaké), x de -120 à 620, voies z=11.5 (ouest) et z=16.5 (est)
plane(world, 760, 10, C.road, 250, 14, .02);
for (let x = -116; x < 620; x += 7) plane(world, 3.6, .22, C.roadLine, x, 14, .03);
plane(world, 760, .22, C.roadLine, 250, 9.5, .03); plane(world, 760, .22, C.roadLine, 250, 18.5, .03);
B(world, 760, .18, 1.2, C.curb, 250, 0, 8.3, .04, false);
B(world, 760, .18, 1.2, C.curb, 250, 0, 19.7, .04, false);
plane(world, 760, 4, C.grass, 250, 22.4, .015);
plane(world, 760, 3, C.grass, 250, 6.2, .015);
for (let i = 0; i < 64; i++) {
  const x = -110 + i * 11.5 + hash(i) * 3;
  if ((x > 226 && x < 296) || (x > 452 && x < 478) || (x > 26 && x < 44)) continue;
  tree(world, x, 22.6 + hash(i + 9) * 1.4, .9 + hash(i + 3) * .25, i % 2);
  if (x > 46 && !(x > 400 && x < 520) && !(x > 226 && x < 296) && i % 2) tree(world, x + 4, 5.8, .85 + hash(i + 5) * .2, (i + 1) % 2);
}
for (let x = -100; x < 600; x += 46) if (!(x > 222 && x < 300)) lamp(world, x, 20.6);

/* ---------- SITE 1 : port d'Abidjan, antenne Vridi (autour de x=0) ---------- */
const port = new THREE.Group(); world.add(port);
plane(port, 150, 37, C.concrete, -25, -10.5, .012);
plane(port, 170, 60, C.water, -30, -58, -.25);
B(port, 150, .6, 1.2, '#D5DCE5', -25, -.25, -28.6, .05, false);          // bord de quai
for (let x = -95; x < 45; x += 9) B(port, .5, .35, .5, '#3A434F', x, .3, -28, .1, false); // bollards
// lignes de marquage jaunes (zone de stockage)
for (let z of [-15.5, -5.5]) plane(port, 80, .25, '#F1C24B', -42, z, .02);
// voie interne + accès au portail
plane(port, 40, 7, C.road, 17, -2, .018); plane(port, 7, 18, C.road, 34, 7, .018);
// navire porte-conteneurs
const ship = new THREE.Group(); ship.position.set(-34, -.25, -41); port.add(ship);
B(ship, 70, 4.2, 13, C.navy, 0, -2, 0, .5);
B(ship, 70.2, .5, 13.2, '#E11D2E', 0, -2.2, 0, .2, false);
B(ship, 69, .4, 12.4, '#E9EDF2', 0, 2.2, 0, .1);
B(ship, 7, 9, 11, C.white, -29, 2.6, 0, .3);
B(ship, 7.2, 1.2, 11.2, C.glass, -29, 9.0, 0, .2);
B(ship, 3, 3, 2, C.orange, -29, 11.6, 0, .2);
for (let ix = 0; ix < 9; ix++) for (let iz = 0; iz < 4; iz++) {
  const hgt = 1 + Math.floor(hash(ix * 7 + iz) * 3);
  for (let k = 0; k < hgt; k++) container(ship, -20 + ix * 6.4, 2.6 + k * 2.55, -3.9 + iz * 2.6, CONT_COLORS[Math.floor(hash(ix * 13 + iz * 5 + k) * 7)]);
}
// portiques de quai (2)
const cranes = [];
for (const cx of [-46, -20]) {
  const cr = new THREE.Group(); cr.position.set(cx, 0, 0); port.add(cr);
  for (const lx of [-4.2, 4.2]) for (const lz of [-26.5, -17.5]) B(cr, .9, 22, .9, C.blue, lx, 0, lz, .12);
  for (const lz of [-26.5, -17.5]) B(cr, 9.3, .9, .9, C.blue, 0, 9, lz, .12);
  for (const lx of [-1.3, 1.3]) B(cr, .8, 1.1, 40, C.blue, lx, 22, -30, .12);
  B(cr, 4.4, 3.2, 5, C.white, 0, 23.1, -14.5, .3);
  const trolley = new THREE.Group(); cr.add(trolley);
  B(trolley, 3.6, 1.2, 2.6, C.white, 0, 21, 0, .2);
  const cable = B(trolley, .12, 1, .12, '#5B6672', 0, 0, 0, .02, false);
  const spreader = new THREE.Group(); trolley.add(spreader);
  B(spreader, 6.4, .45, 2.6, C.yellow, 0, 0, 0, .1);
  const load = container(spreader, 0, -2.6, 0, cx < -30 ? '#F17D0C' : '#1F63C2');
  cranes.push({ cr, trolley, cable, spreader, load, phase: cx < -30 ? 0 : 3.2 });
}
// parc à conteneurs
for (let ix = 0; ix < 10; ix++) for (let iz = 0; iz < 5; iz++) {
  if (hash(ix * 3 + iz * 11) < .18) continue;
  const hgt = 1 + Math.floor(hash(ix * 17 + iz * 7) * 3.2);
  const z = -13.5 + iz * 2.75 - (iz > 2 ? .0 : 0);
  for (let k = 0; k < hgt; k++) container(port, -78 + ix * 6.6, k * 2.55, z, CONT_COLORS[Math.floor(hash(ix * 31 + iz * 7 + k * 3) * 7)]);
}
// antenne OIC Vridi
const office = new THREE.Group(); office.position.set(10, 0, -17); port.add(office);
B(office, 18, 7.2, 10, C.white, 0, 0, 0, .25);
B(office, 18.4, .7, 10.4, C.blue, 0, 7.2, 0, .18);
for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) B(office, 1.9, 1.5, .1, C.glass, -7 + i * 2.8, 1.3 + j * 2.9, 5.02, .04, false);
for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) B(office, .1, 1.5, 1.9, C.glass, 9.02, 1.3 + j * 2.9, -3 + i * 3, .04, false);
const logoTex = await new THREE.TextureLoader().loadAsync('./img/logo-oic.jpg'); logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 8;
function logoPlate(p, x, y, z, s) {
  B(p, s + .6, .12, s + .6, '#FFFFFF', x, y, z, .3);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshStandardMaterial({ map: logoTex, roughness: .6 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y + .13, z); p.add(m);
}
logoPlate(office, 0, 7.9, 0, 6.2);
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.12), new THREE.MeshStandardMaterial({ map: signTex('ANTENNE OIC · VRIDI'), roughness: .6 })); s.position.set(0, 6.55, 5.08); office.add(s); }
B(office, 4, .2, 2.4, C.navy, 0, 2.9, 6.1, .06);
// clôture portuaire + portail
for (let x = -94; x < 44; x += 3) { if (x > 29 && x < 39) continue; B(port, .14, 2.2, .14, '#AFB9C6', x, 0, 8.2, .03, false); }
{ const f1 = new THREE.Mesh(new THREE.BoxGeometry(124, 1.9, .05), new THREE.MeshStandardMaterial({ color: '#C9D6E6', transparent: true, opacity: .45 })); f1.position.set(-32.5, 1.15, 8.2); port.add(f1);
  const f2 = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.9, .05), f1.material); f2.position.set(41.5, 1.15, 8.2); port.add(f2); }
const gate = new THREE.Group(); gate.position.set(34, 0, 6.5); port.add(gate);
for (const gx of [-5.6, 5.6]) B(gate, .5, 6.2, .5, '#C9D1DC', gx, 0, 0, .1);
B(gate, 12.4, 1.3, .5, C.navy, 0, 6.2, 0, .1);
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 1.05), new THREE.MeshStandardMaterial({ map: signTex('ZONE PORTUAIRE · SORTIE'), roughness: .6 })); s.position.set(0, 6.85, .26); gate.add(s); }
B(gate, 2.2, 2.6, 2.2, C.white, -6.4, 0, 0, .2); B(gate, 2.24, .9, 1.6, C.glass, -6.4, 1.3, 0, .05, false);
const gateArm = new THREE.Group(); gateArm.position.set(-3.6, 1.15, 0); gate.add(gateArm);
{ const a = new THREE.Mesh(new THREE.BoxGeometry(7.2, .2, .2), new THREE.MeshStandardMaterial({ map: stripeTex })); a.position.x = 3.6; a.castShadow = true; gateArm.add(a); }
B(gate, .5, 1.2, .5, '#5B6672', -3.6, 0, 0, .1);
// camions en attente dans la zone portuaire
const parkedPort = [];
for (const [x, z, b] of [[-14, -2, 0], [-22, 2.6, 1], [-37, 2.6, 2]]) {
  const tk = b === 0 ? makeTruck({ kind: 'container', cont: '#0B3D6F', cab: '#F7F8FA' }) : b === 1 ? makeTruck({ brand: 'IVOIRE FRET', sub: 'Logistique & distribution', accent: '#0C8B41', cab: '#F7F8FA' }) : makeTruck({ kind: 'container', cont: '#9FB6D3', cab: C.navy });
  tk.position.set(x, 0, z); port.add(tk); parkedPort.push(tk);
}
// palettes de cacao près de l'antenne
function sacks(p, x, z, layers = 2) {
  B(p, 2.4, .25, 2.4, C.pallet, x, 0, z, .04);
  for (let k = 0; k < layers; k++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) B(p, 1.1, .55, 1.1, C.sack, x - .58 + i * 1.16, .25 + k * .56, z - .58 + j * 1.16, .25);
}
sacks(port, 22, -8, 2); sacks(port, 25, -8, 3); sacks(port, 22, -11, 1);

/* ---------- SITE 2 : poste de contrôle, axe Abidjan – Bouaké (autour de x=242) ---------- */
const ctl = new THREE.Group(); world.add(ctl);
plane(ctl, 52, 9, C.road, 272, 24.2, .02);                        // aire de mise à l'écart
for (let i = 0; i < 5; i++) { plane(ctl, .22, 6, '#F1C24B', 262 + i * 6.5, 24.2, .03); }
plane(ctl, 34, .22, '#F1C24B', 275, 21.2, .03);
for (const cx of [234.5, 249.5]) for (const cz of [12.6, 27.2]) B(ctl, .55, 6.6, .55, '#C9D1DC', cx, 0, cz, .1);
for (const z of [12.6, 27.2]) B(ctl, 16.4, 1.1, .5, C.white, 242, 6.2, z, .1);
for (const x of [234.5, 249.5]) B(ctl, .5, 1.1, 15.1, C.white, x, 6.2, 19.9, .1);
for (const x of [238.5, 242, 245.5]) B(ctl, .25, .35, 14.6, '#DDE3EA', x, 6.9, 19.9, .05);
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.05), new THREE.MeshStandardMaterial({ map: signTex('CONTRÔLE DUT · OIC'), roughness: .6 })); s.position.set(242, 6.75, 27.47); ctl.add(s); }
{ const s2 = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.05), new THREE.MeshStandardMaterial({ map: signTex('CONTRÔLE DUT · OIC'), roughness: .6 })); s2.position.set(249.77, 6.75, 19.9); s2.rotation.y = Math.PI / 2; ctl.add(s2); }
B(ctl, 3.4, 2.9, 3.0, C.white, 242, 0, 23.4, .25); B(ctl, 3.44, 1.1, 2.0, C.glass, 242, 1.4, 23.4, .05, false);
B(ctl, 3.6, .3, 3.2, C.blue, 242, 2.9, 23.4, .1);
const ctlArm = new THREE.Group(); ctlArm.position.set(247.2, 1.15, 19.6); ctl.add(ctlArm);
{ const a = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, 7.4), new THREE.MeshStandardMaterial({ map: stripeTex })); a.position.z = -3.7; a.castShadow = true; ctlArm.add(a); }
B(ctl, .5, 1.2, .5, '#5B6672', 247.2, 0, 19.6, .1);
for (const [x, z] of [[229, 19.2], [231, 19.2], [233, 19.2]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.32, .9, 14), mat(C.orange)); c.position.set(x, .45, z); c.castShadow = true; ctl.add(c); }
const agent = person(ctl, 243.4, 20.1, Math.PI / 2);
person(ctl, 240.2, 25.8, -0.3, '#F5B70A');
B(ctl, 4.6, 1.7, 2.1, '#F7F8FA', 284, 0, 26.6, .4); B(ctl, 1.2, .8, 2.14, C.glass, 285.5, 1.05, 26.6, .05, false); // véhicule de service
B(ctl, 4.6, .5, 2.14, C.blue2, 284, .55, 26.6, .05, false);
for (let i = 0; i < 4; i++) tree(ctl, 300 + i * 9, 28.5, 1, i % 2);
for (let i = 0; i < 3; i++) tree(ctl, 222 - i * 8, 28.5, .95, i % 2);
// faisceau de scan
const beamMat = new THREE.MeshBasicMaterial({ color: '#3E8BFF', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
const beam = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1, 24, 1, true), beamMat); ctl.add(beam);
const scanRing = ringMesh('#3E8BFF', 1.6); scanRing.material.opacity = 0; ctl.add(scanRing); scanRing.rotation.x = 0;

/* ---------- SITE 3 : antenne de Bouaké (autour de x=480) ---------- */
const bke = new THREE.Group(); world.add(bke);
plane(bke, 110, 42, C.concrete, 482, -11, .012);
plane(bke, 14, 9, C.road, 466, 11, .018);
const wh = new THREE.Group(); wh.position.set(488, 0, -22); bke.add(wh);
B(wh, 54, 10, 20, C.wall, 0, 0, 0, .3);
for (let i = 0; i < 3; i++) { const r = B(wh, 18.6, 1.8, 20.8, C.blue, -18 + i * 18, 10, 0, .3); r.rotation.x = 0; }
for (let i = 0; i < 6; i++) {
  const dx = -21 + i * 8.4;
  B(wh, 4.6, 5.4, .3, C.navy, dx, 0, 10.05, .08);
  B(wh, 3.8, 4.8, .3, i % 3 === 1 ? '#5C6B7C' : '#DDE3EA', dx, 0, 10.2, .06);
  B(wh, 4.8, .8, 2.4, '#C9D1DC', dx, 0, 11.4, .1);
}
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.6), new THREE.MeshStandardMaterial({ map: signTex('OIC · ANTENNE DE BOUAKÉ', '#FFFFFF', '#0B3D6F'), roughness: .6 })); s.position.set(14, 8.2, 10.21); wh.add(s); }
logoPlate(wh, -18, 11.85, 0, 7);
const ofb = new THREE.Group(); ofb.position.set(447, 0, -10); bke.add(ofb);
B(ofb, 12, 6, 9, C.white, 0, 0, 0, .25); B(ofb, 12.4, .6, 9.4, C.navy, 0, 6, 0, .15);
for (let i = 0; i < 4; i++) B(ofb, 1.8, 1.4, .1, C.glass, -4.2 + i * 2.8, 2, 4.52, .04, false);
for (let i = 0; i < 6; i++) tree(bke, 432 + (i % 3) * 5, -26 + Math.floor(i / 3) * 6, .95, i % 2);
// camions à quai (avant vers +z)
const bkeDocked = [];
for (const [i, opt] of [[0, { brand: 'SAHEL LOGISTIQUE', sub: 'Corridor Abidjan – Ouagadougou', accent: '#F17D0C' }], [2, { kind: 'container', cont: '#1F63C2', cab: '#F7F8FA' }], [5, { brand: 'IVOIRE FRET', sub: 'Logistique & distribution', accent: '#0C8B41', cab: '#F7F8FA' }]]) {
  const tk = makeTruck(opt); tk.rotation.y = -Math.PI / 2; tk.position.set(488 - 21 + i * 8.4, 0, -22 + 10 + 6.6); bke.add(tk); bkeDocked.push(tk);
}
sacks(bke, 486, -5, 2); sacks(bke, 489, -5, 3); sacks(bke, 492, -5, 2);
// chariot élévateur
const fork = new THREE.Group(); bke.add(fork);
B(fork, 2.2, 1.1, 1.4, C.orange, 0, .3, 0, .2); B(fork, .9, 1.2, 1.3, C.dark, -.45, 1.4, 0, .1, false);
B(fork, .14, 2.6, 1.1, '#5B6672', 1.2, .2, 0, .04); B(fork, 1.2, .1, .9, '#5B6672', 1.85, .3, 0, .02);
for (const fx of [.6, -.7]) for (const s of [1, -1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .3, 14), mat('#1E242C')); w.rotation.x = Math.PI / 2; w.position.set(fx, .36, s * .7); fork.add(w); }
const forkLoad = new THREE.Group(); fork.add(forkLoad); sacks(forkLoad, 1.9, 0, 1); forkLoad.position.y = .4; forkLoad.scale.setScalar(.75);

/* ---------- repères (pins) ---------- */
const pins = [];
function addPin(x, z, y = 0, color = C.blue2) { const p = pinMesh(color); p.position.set(x, y, z); const r = ringMesh(color); r.position.set(x, .05, z); world.add(p, r); pins.push({ p, r, y, ph: pins.length * 1.7 }); return p; }
addPin(-30, -7, 7.8); addPin(24, -9.5, 2); addPin(-56, -10, 5.2);
addPin(489, -4.5, 2.2); addPin(463, -1, 0);
const destPin = addPin(272, 24.2, 0, '#E11D2E'); destPin.visible = false; const destRing = pins[pins.length - 1].r; destRing.visible = false;

/* ============================================================ camions scénarisés */
function path(pts) { return new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal', .5); }
const PATH = {
  A1: path([[6, -2], [18, -2], [28, -1.6], [33.4, 2.5], [34, 8], [35.2, 13], [41, 16.5], [60, 16.5], [110, 16.5], [180, 16.5]]),
  A2: path([[186, 16.5], [240, 16.5], [330, 16.5]]),
  A3: path([[418, 16.5], [452, 16.5], [462, 15.6], [467.5, 11.5], [472.5, 6.6], [480, 4.8], [494, 4.8], [502, 4.8]]),
  B2: path([[178, 16.5], [237.5, 16.5], [249, 16.6], [257, 20.4], [265, 24], [275, 24.2]]),
};
for (const k in PATH) PATH[k].len = PATH[k].getLength();
const A = makeTruck({ brand: 'ABC TRANSPORT CI', sub: 'Cacao · Abidjan – Bouaké', accent: '#0E56A4', cab: C.blue });
const Bt = makeTruck({ kind: 'container', cont: '#F17D0C', cab: '#F7F8FA' });
world.add(A, Bt);
function placeOnPath(tk, P, s) {
  const u = clamp(s / P.len, 0, 1);
  const p = P.getPointAt(u), tg = P.getTangentAt(Math.min(u + .0005, 1));
  tk.position.set(p.x, 0, p.z); tk.rotation.y = Math.atan2(-tg.z, tg.x);
  for (const w of tk.userData.wheels) w.rotation.z = -s / .56;
}
// distance arc-length au point de stationnement : centre du camion à x=237.5 sur A2/B2
const KA1 = [[0, 0], [18.9, 0], [21.0, 13, 'in'], [26.2, 80, 'lin']];
const S_A2_STOP = 237.5 - 186, S_B2_STOP = 237.5 - 178;
function truckA(t) {
  if (t < 26.2) { placeOnPath(A, PATH.A1, track(KA1, t)); return 'A1'; }
  if (t < 40) { placeOnPath(A, PATH.A2, track([[26.2, 0], [30.6, S_A2_STOP, 'out'], [35.4, S_A2_STOP], [40, 120, 'in']], t)); A.visible = t < 39.8; return 'A2'; }
  if (t < 53) { A.visible = false; return null; }
  A.visible = true; placeOnPath(A, PATH.A3, track([[53, 0], [59.4, PATH.A3.len - 8, 'out']], t)); return 'A3';
}
function truckB(t) {
  Bt.visible = t > 36.6 && t < 53;
  placeOnPath(Bt, PATH.B2, track([[36.6, 0], [41.3, S_B2_STOP, 'out'], [45.8, S_B2_STOP], [50.4, PATH.B2.len, 'sio']], t));
}
// circulation ambiante (voie ouest, vers -x) et camions qui rentrent au port
const traffic = [];
const BRANDS = [
  { brand: 'IVOIRE FRET', sub: 'Logistique & distribution', accent: '#0C8B41', cab: '#F7F8FA' },
  { kind: 'container', cont: '#1F63C2', cab: C.navy },
  { brand: 'SAHEL LOGISTIQUE', sub: 'Corridor Abidjan – Ouagadougou', accent: '#F17D0C' },
  { kind: 'container', cont: '#F2F4F7', cab: C.blue },
  { brand: 'LAGUNE CARGO', sub: 'Transport routier', accent: '#0B3D6F', cab: '#F7F8FA' },
  { kind: 'container', cont: '#F17D0C', cab: '#F7F8FA' },
];
for (let i = 0; i < 14; i++) { const tk = makeTruck(BRANDS[i % BRANDS.length]); tk.rotation.y = Math.PI; world.add(tk); traffic.push({ tk, x0: 620 - i * 53 - hash(i) * 14, v: 7.5 + hash(i + 2) * 1.6 }); }
function trafficAt(t) {
  for (const o of traffic) {
    const span = 760; let x = o.x0 - o.v * t; x = ((x + 140) % span + span) % span - 140;
    o.tk.position.set(x, 0, 11.5); for (const w of o.tk.userData.wheels) w.rotation.z = (o.v * t) / .56;
  }
}

/* ============================================================ points du trajet (pointillés) */
const dotGeo = new THREE.CylinderGeometry(.42, .42, .06, 16);
const dotMat = new THREE.MeshBasicMaterial({ color: '#1F63C2', transparent: true, opacity: .9 });
const dots = []; for (let i = 0; i < 80; i++) { const d = new THREE.Mesh(dotGeo, dotMat); d.visible = false; world.add(d); dots.push(d); }
const dashMat = new THREE.MeshBasicMaterial({ color: '#1F63C2', transparent: true, opacity: .95 });
const dash = new THREE.Mesh(new THREE.BoxGeometry(1, .06, .9), dashMat); world.add(dash); dash.visible = false;
const redDotMat = new THREE.MeshBasicMaterial({ color: '#E11D2E', transparent: true, opacity: .9 });
function drawDots(P, s0, s1, reveal, mtl = dotMat, step = 2.6) {
  let n = 0; const total = Math.max(0, s1 - s0);
  for (let s = s0; s < s0 + total * reveal && n < dots.length; s += step) {
    const p = P.getPointAt(clamp(s / P.len)); const d = dots[n++]; d.visible = true; d.material = mtl; d.position.set(p.x, .06, p.z);
  }
  for (; n < dots.length; n++) dots[n].visible = false;
}

/* ============================================================ caméra */
// Images clés : [t, x, z, azimut°, élévation°, demi-hauteur, coupe]
const CAM = [
  [0, -16, -6, 34, 33, 84],
  [3.2, -10, -5, 40, 31, 70],
  [13.2, -2, -4, 47, 31, 64],
  [15.6, 'A', 0, 50, 31, 38],
  [19, 'A', 0, 51, 31, 38],
  [26.2, 'A', 0, 56, 30, 44],
  [26.2, 228, 18, 40, 30, 54, 'cut'],
  [30.6, 239, 18, 44, 30, 33],
  [38, 241, 18.5, 47, 30, 33],
  [41.3, 241, 19, 43, 30, 32],
  [47, 251, 20, 38, 31, 40],
  [53, 251, 20, 37, 31, 42],
  [53, 466, -4, 44, 31, 64, 'cut'],
  [59.4, 482, -4, 50, 31, 54],
  [64.5, 484, -5, 54, 31, 54],
  [69, 474, -6, 60, 40, 120],
];
const tmpV = new THREE.Vector3();
function camState(t) {
  let i = 0; while (i < CAM.length - 1 && CAM[i + 1][0] <= t) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const res = k => { const x = k[1] === 'A' ? A.position.x : k[1], z = k[1] === 'A' ? A.position.z : k[2]; return [x, z, k[3], k[4], k[5]]; };
  const va = res(a), vb = res(b);
  const k = (b === a || b[6] === 'cut') ? 0 : EASE.io(clamp((t - a[0]) / (b[0] - a[0])));
  return va.map((v, j) => lerp(v, vb[j], k));
}
function applyCam(t) {
  const [x, z, az, el, hh] = camState(t);
  const shake = 0;
  const r = 600, azr = THREE.MathUtils.degToRad(az), elr = THREE.MathUtils.degToRad(el);
  camera.position.set(x + r * Math.cos(elr) * Math.sin(azr), r * Math.sin(elr) + shake, z + r * Math.cos(elr) * Math.cos(azr));
  camera.lookAt(x, 0, z);
  const asp = W / H; camera.left = -hh * asp; camera.right = hh * asp; camera.top = hh; camera.bottom = -hh;
  // décale le centre de visée pour laisser la place aux panneaux (droite) : vue un peu vers la gauche
  camera.setViewOffset(W, H, 150, 30, W, H);
  camera.updateProjectionMatrix();
  sun.position.set(x - 70, 150, z + 40); sun.target.position.set(x, 0, z);
  const sc = sun.shadow.camera; const ext = hh * 2.2; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 10; sc.far = 400; sc.updateProjectionMatrix();
}
function toScreen(x, y, z) { tmpV.set(x, y, z).project(camera); return { x: (tmpV.x + 1) / 2 * W, y: (1 - tmpV.y) / 2 * H }; }
function screenBox(obj) {
  const box = new THREE.Box3().setFromObject(obj); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const cx of [box.min.x, box.max.x]) for (const cy of [box.min.y, box.max.y]) for (const cz of [box.min.z, box.max.z]) {
    const p = toScreen(cx, cy, cz); x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
  }
  return { x0, y0, x1, y1 };
}

/* ============================================================ animations du décor */
function animateWorld(t) {
  for (const c of cranes) {
    const k = ((t + c.phase) % 9) / 9;                       // cycle 9 s
    const zTrolley = k < .5 ? lerp(-44, -21, EASE.sio(k * 2)) : lerp(-21, -44, EASE.sio((k - .5) * 2));
    const drop = Math.max(0, Math.sin(k * Math.PI * 2 - .6)) * 9;
    c.trolley.position.z = zTrolley;
    c.spreader.position.y = 18.5 - drop;
    c.cable.scale.y = 2.5 + drop; c.cable.position.y = 21 - (2.5 + drop) / 2;
  }
  for (const p of pins) { const b = Math.sin(t * 2.2 + p.ph) * .35; p.p.position.y = p.y + .35 + b; p.r.scale.setScalar(1 + .25 * ((t * .8 + p.ph) % 1)); p.r.material.opacity = .45 * (1 - ((t * .8 + p.ph) % 1)); }
  // chariot élévateur à Bouaké : aller-retour entre palettes et camion à quai
  const k = (t % 10) / 10, fx = k < .5 ? lerp(489.5, 503, EASE.sio(k * 2)) : lerp(503, 489.5, EASE.sio((k - .5) * 2));
  fork.position.set(fx, 0, -1.6); fork.rotation.y = k < .5 ? 0 : Math.PI; forkLoad.visible = k < .5;
  // barrières
  gateArm.rotation.z = THREE.MathUtils.degToRad(80) * Math.min(prog(t, 18.2, 19.2), 1 - prog(t, 24, 25));
  ctlArm.rotation.x = THREE.MathUtils.degToRad(80) * Math.max(Math.min(prog(t, 34.6, 35.5), 1 - prog(t, 39.6, 40.5)), Math.min(prog(t, 45.3, 46.2), 1 - prog(t, 50.5, 51.4)));
  // faisceau de scan
  const scanA = vis(t, 31, 32.6, .25), scanB = vis(t, 41.5, 43.1, .25), sc = Math.max(scanA, scanB);
  const from = new THREE.Vector3(243.1, 1.45, 19.75), to = new THREE.Vector3(242.0, 2.7, 17.9);
  beam.visible = sc > 0.01; scanRing.visible = beam.visible;
  if (beam.visible) {
    const d = to.clone().sub(from); const len = d.length();
    beam.scale.set(1, len, 1); beam.position.copy(from).add(to).multiplyScalar(.5);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
    beamMat.opacity = .28 * sc * (.75 + .25 * Math.sin(t * 30));
    const rk = (t * 2.2) % 1; scanRing.position.copy(to); scanRing.lookAt(from); scanRing.scale.setScalar(.6 + rk * 1.8);
    scanRing.material.opacity = .7 * sc * (1 - rk); scanRing.material.color.set(t > 42 && scanB > 0 ? '#3E8BFF' : '#3E8BFF');
  }
}

/* ============================================================ interface */
const $ = id => document.getElementById(id);
hydrateIcons();
const anchors = $('anchors');
function mkTag(cls, html) { const el = document.createElement('div'); el.className = 'tag ' + cls; el.innerHTML = html; anchors.appendChild(el); return el; }
function mkBrk(cls = '') { const el = document.createElement('div'); el.className = 'brk ' + cls; el.innerHTML = '<span class="fill"></span><i></i><i></i><i></i><i></i>'; anchors.appendChild(el); return el; }
const tagA = mkTag('', `<b>AB-1234-CD</b><span id="tagAtxt">DUT validé</span>`);
const tagB = mkTag('red', `<b>CI-5521-AB</b><span id="tagBtxt">Contrôle</span>`);
const brkA = mkBrk(), brkB = mkBrk('red');
const tagPort = mkTag('white', `<b>VRI</b><span>Antenne OIC · Vridi</span>`);
const tagCtl = mkTag('white', `<b>CTL</b><span>Poste de contrôle DUT</span>`);
const tagBke = mkTag('white', `<b>BKE</b><span>Antenne OIC · Bouaké</span>`);
const tagLay = mkTag('red', `<span>Mise à l’écart</span>`);

function setOpacity(el, o, dy = 10) { el.style.opacity = o.toFixed(3); el.style.transform = o < 1 ? `translateY(${((1 - o) * dy).toFixed(1)}px)` : ''; el.style.visibility = o < .002 ? 'hidden' : 'visible'; }
function place(el, x, y, o) { el.style.left = x.toFixed(1) + 'px'; el.style.top = y.toFixed(1) + 'px'; el.style.opacity = o.toFixed(3); el.style.visibility = o < .002 ? 'hidden' : 'visible'; }
function placeBrk(el, box, o, pad = 10) { el.style.left = (box.x0 - pad) + 'px'; el.style.top = (box.y0 - pad) + 'px'; el.style.width = (box.x1 - box.x0 + pad * 2) + 'px'; el.style.height = (box.y1 - box.y0 + pad * 2) + 'px'; el.style.opacity = o; el.style.visibility = o < .002 ? 'hidden' : 'visible'; }

// étapes du suivi
const STEPS_A = [
  ['filePen', 'Créé', '07:31'], ['send', 'Soumis', '07:44'], ['shieldCheck', 'Validé', '08:12'], ['printer', 'Imprimé', '08:20'],
  ['truck', 'Sorti du port', 'prévu 08:41'], ['scanLine', 'Contrôlé', 'axe Abidjan – Bouaké'], ['flag', 'Arrivé', 'ETA 14:15'],
];
const STEPS_B = [
  ['filePen', 'Créé', '12/09'], ['shieldCheck', 'Validé', '12/09'], ['printer', 'Imprimé', '1re gén. · 12/09'], ['printer', 'Réimprimé', '2e gén. · perte'],
  ['ban', 'Retiré', '23/09/2026'], ['scanLine', 'Présenté', 'copie 1re gén. · 11:07'],
];
function buildSteps(root, steps) {
  root.innerHTML = `<div class="rail"><i></i></div>` + steps.map(([ic, l, s]) => `<div class="step"><span class="dotc">${svg(ic, 2)}</span><b>${l}</b><small>${s}</small></div>`).join('');
}
buildSteps($('stepsA'), STEPS_A); buildSteps($('stepsB'), STEPS_B);
const stA = [...$('stepsA').querySelectorAll('.step')], stB = [...$('stepsB').querySelectorAll('.step')];
const railA = $('stepsA').querySelector('.rail i'), railB = $('stepsB').querySelector('.rail i');
railB.classList.add('red');

const SITES = {
  vri: { code: 'VRI', name: 'Antenne Abidjan Vridi', sub: 'Port autonome · 3 DUT à valider', clock: [8, 38] },
  ctl: { code: 'CTL', name: 'Contrôle · Axe Abidjan – Bouaké', sub: '2 agents · 4 camions en approche', clock: [11, 4] },
  bke: { code: 'BKE', name: 'Antenne de Bouaké', sub: '6 camions sur site · 2 en approche', clock: [14, 9] },
};
const siteAt = t => t < 26.2 ? 'vri' : t < 53 ? 'ctl' : 'bke';
const segStart = { vri: 0, ctl: 26.2, bke: 53 };
let lastSite = null;
function setText(id, v) { const el = $(id); if (el.textContent !== String(v)) el.textContent = v; }
function setKpis(site, t) {
  if (site === 'vri') {
    setText('k1l', 'DUT validés aujourd’hui'); setText('k1v', '41'); setText('k1c', '↑ +6'); setText('k1s', 'Antenne Vridi');
    setText('k2l', 'Sorties du port'); setText('k2v', t > 20.4 ? '24' : '23'); setText('k2c', t > 20.4 ? '↑ +4' : '↑ +3'); setText('k2s', 'depuis 06:00');
    setText('k3l', 'Délai moyen de validation'); setText('k3v', '18 min'); setText('k3c', '↓ −4 min'); setText('k3s', '30 derniers jours');
    $('k1i').dataset.i = 'fileCheck'; $('k2i').dataset.i = 'truck'; $('k3i').dataset.i = 'clock'; $('k3c').className = 'up';
  } else if (site === 'ctl') {
    setText('k1l', 'Contrôles aujourd’hui'); setText('k1v', t > 43 ? '59' : t > 32.6 ? '58' : '57'); setText('k1c', t > 43 ? '↑ +11' : t > 32.6 ? '↑ +10' : '↑ +9'); setText('k1s', 'axe Abidjan – Bouaké');
    setText('k2l', 'Taux de conformité'); setText('k2v', t > 43 ? '96,6 %' : '98,2 %'); setText('k2c', '↑ +0,4 pt'); setText('k2s', '30 derniers jours');
    setText('k3l', 'Alertes du jour'); setText('k3v', t > 43 ? '2' : '1'); setText('k3c', t > 43 ? '↑ +1' : '—'); setText('k3s', 'transmises au siège');
    $('k1i').dataset.i = 'scanLine'; $('k2i').dataset.i = 'shieldCheck'; $('k3i').dataset.i = 'alertTriangle'; $('k3c').className = t > 43 ? 'dn' : 'up';
  } else {
    setText('k1l', 'Arrivées aujourd’hui'); setText('k1v', t > 59.4 ? '20' : '19'); setText('k1c', t > 59.4 ? '↑ +3' : '↑ +2'); setText('k1s', 'Antenne de Bouaké');
    setText('k2l', 'Camions sur site'); setText('k2v', t > 59.4 ? '7' : '6'); setText('k2c', t > 59.4 ? '↑ +1' : '↑ +0'); setText('k2s', '4 quais sur 6 occupés');
    setText('k3l', 'DUT clôturés'); setText('k3v', '14'); setText('k3c', '↑ +2'); setText('k3s', 'aujourd’hui');
    $('k1i').dataset.i = 'warehouse'; $('k2i').dataset.i = 'truck'; $('k3i').dataset.i = 'fileCheck'; $('k3c').className = 'up';
  }
  for (const id of ['k1i', 'k2i', 'k3i']) { const el = $(id); if (el.dataset.cur !== el.dataset.i) { el.innerHTML = svg(el.dataset.i); el.dataset.cur = el.dataset.i; } }
  $('k3i').parentElement.classList.toggle('red', site === 'ctl' && t > 43);
}
function setSteps(els, rail, n, states) {
  els.forEach((el, i) => { el.className = 'step ' + (states[i] || ''); });
  rail.style.width = (n * 100) + '%';
}

/* curseur : [t, x, y] ; x='A' => camion A, 'site' => sélecteur, etc. */
function cursorTarget(key) {
  if (key === 'A') { const b = screenBox(A); return [(b.x0 + b.x1) / 2 + 30, (b.y0 + b.y1) / 2 - 6]; }
  return key;
}
const CUR = [
  [5.8, [1180, 760]], [8.2, [1520, 932]], [9.6, [1520, 978]], [11.4, [1180, 640]], [14.2, 'A'], [15.6, 'A'], [17.6, [1120, 700]],
  [24.4, [1080, 640]], [25.1, [780, 46]], [25.45, [780, 46]], [25.8, [700, 200]],
  [28, [1000, 560]], [50.6, [1040, 560]], [51.8, [780, 46]], [52.2, [780, 46]], [52.75, [700, 264]], [55, [1000, 600]],
];
const CLICKS = [14.55, 25.2, 25.85, 52.1, 52.8];
function cursorAt(t) {
  if (t < CUR[0][0]) return { x: CUR[0][1][0], y: CUR[0][1][1] };
  let i = 0; while (i < CUR.length - 1 && CUR[i + 1][0] <= t) i++;
  const a = CUR[i], b = CUR[Math.min(i + 1, CUR.length - 1)];
  const pa = cursorTarget(a[1]), pb = cursorTarget(b[1]);
  const k = b === a ? 0 : EASE.io(clamp((t - a[0]) / (b[0] - a[0])));
  return { x: lerp(pa[0], pb[0], k), y: lerp(pa[1], pb[1], k) };
}

function renderUI(t) {
  const site = siteAt(t);
  // barre du haut et sélecteur
  if (site !== lastSite) {
    const s = SITES[site]; setText('siteCode', s.code); setText('siteName', s.name); setText('siteSub', s.sub); lastSite = site;
  }
  const s = SITES[site]; const mins = s.clock[0] * 60 + s.clock[1] + Math.floor((t - segStart[site]) / 6);
  setText('clock', `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`);
  $('bellDot').style.opacity = t > 43.4 ? 1 : 0;
  $('site').classList.toggle('press', (t > 25.1 && t < 25.9) || (t > 51.95 && t < 52.85));
  setKpis(site, t);
  // apparition initiale (cascade)
  setOpacity($('topbar'), prog(t, .3, 1.0), -14);
  [...$('kpis').children].forEach((el, i) => setOpacity(el, prog(t, .9 + i * .15, 1.6 + i * .15) * (1 - prog(t, 66, 67)), 12));
  setOpacity($('viewctl'), prog(t, 1.4, 2.1) * (1 - prog(t, 66, 67)), 0);
  // menu déroulant
  const dd = $('dropdown'); const ddo = Math.max(vis(t, 25.25, 25.95, .15), vis(t, 52.15, 52.95, .15));
  const site_el = $('site'); dd.style.left = (site_el.offsetLeft) + 'px';
  setOpacity(dd, ddo, -6);
  const items = dd.querySelectorAll('.dd-item');
  const second = t > 40;
  const q = second ? 'Bou'.slice(0, Math.floor(clamp((t - 52.3) / .3) * 3)) : '';
  $('ddQuery').textContent = q || 'Rechercher une antenne, un poste…'; $('ddQuery').classList.toggle('typed', !!q);
  items.forEach(el => { const k = el.dataset.k; el.classList.toggle('hl', second ? (k === 'bke' && t > 52.45) : (k === 'ctl' && t > 25.6)); el.classList.toggle('dim', second && !!q && k !== 'bke'); });
  // panneaux droite
  const veil1 = vis(t, 25.85, 26.55, .35), veil2 = vis(t, 52.65, 53.35, .35);
  $('veil').style.opacity = Math.max(veil1, veil2) * .92;
  setOpacity($('pPort'), vis(t, 1.6, 15.2, .45), 14);
  setOpacity($('pDutA'), vis(t, 15.3, 26.2, .4), 14);
  setOpacity($('pCtlA'), vis(t, 26.2, 38.6, .4), 14);
  setOpacity($('pCtlB'), vis(t, 38.8, 53, .4), 14);
  setOpacity($('pBke'), vis(t, 53, 66.4, .4), 14);
  setText('dutAState', t > 19.4 ? 'En route' : 'Validé · imprimé'); $('dutAState').className = 'chip ' + (t > 19.4 ? 'info' : 'ok');
  setText('pPortOut', ''); $('pPortOut').innerHTML = (t > 20.4 ? '24' : '23') + ' <small>camions</small>';
  // états du contrôle A
  const showA = (a, b) => vis(t, a, b, .25);
  setOpacity($('cAwait'), showA(26.2, 31), 0); $('cAwait').style.display = t < 31 ? 'flex' : 'none';
  $('cScan').style.display = t >= 31 && t < 32.6 ? 'flex' : 'none'; $('cScanBar').style.width = (prog(t, 31, 32.5, 'sio') * 100) + '%';
  $('cOk').style.display = t >= 32.6 ? 'flex' : 'none';
  setOpacity($('cCmpA'), prog(t, 32.7, 33.4), 8); $('cCmpA').style.display = t > 32.7 ? 'block' : 'none'; $('pCtlA').querySelector('.ph-foot').style.display = t > 32.7 ? 'flex' : 'none'; setOpacity($('cOk'), prog(t, 32.6, 33), 6);
  // états du contrôle B
  $('bAwait').style.display = t < 41.5 ? 'flex' : 'none';
  $('bScan').style.display = t >= 41.5 && t < 43 ? 'flex' : 'none'; $('bScanBar').style.width = (prog(t, 41.5, 42.9, 'sio') * 100) + '%';
  $('bBad').style.display = t >= 43 ? 'flex' : 'none'; setOpacity($('bBad'), prog(t, 43, 43.4), 6);
  setOpacity($('cCmpB'), prog(t, 43.2, 43.9), 8); $('cCmpB').style.display = t > 43.2 ? 'block' : 'none'; $('pCtlB').querySelector('.ph-foot').style.display = t > 43.2 ? 'flex' : 'none';
  [...$('pCtlB').querySelectorAll('.ph-foot')].forEach(el => setOpacity(el, prog(t, 44, 44.5), 4));
  $('pCtlB').querySelectorAll('.spin').forEach(el => el.style.transform = `rotate(${t * 720}deg)`);
  $('pCtlA').querySelectorAll('.spin').forEach(el => el.style.transform = `rotate(${t * 720}deg)`);
  // Bouaké
  $('pBkeArr').innerHTML = (t > 59.4 ? '20' : '19') + ' <small>camions</small>';
  setText('pBkeCacao', t > 59.4 ? '735 t' : '700 t'); setText('pBkeLast', t > 59.4 ? 'AB-1234-CD' : 'CI-9032-BC'); setText('pBkeLastT', t > 59.4 ? '14:13' : '13:58');
  // suivi du DUT A
  const trA = Math.min(vis(t, 1.9, 43, .45), 1) + vis(t, 53, 66.4, .45);
  setOpacity($('trA'), clamp(trA), 14);
  setOpacity($('trB'), vis(t, 43, 53, .4), 14);
  {
    let st, rail, chip, chipCls, sub;
    if (t < 19.4) { st = ['done', 'done', 'done', 'done', 'cur', '', '']; rail = 4 / 6; chip = 'Au portail'; chipCls = 'warn'; sub = 'Vridi · sortie prévue 08:41'; }
    else if (t < 32.8) { st = ['done', 'done', 'done', 'done', 'done', 'cur', '']; rail = 4 / 6 + prog(t, 19.4, 20.2) / 6; chip = 'En route'; chipCls = 'info'; sub = t < 26.2 ? 'Sorti 08:41 · 352 km restants' : 'Axe Abidjan – Bouaké · 148 km'; }
    else if (t < 59.4) { st = ['done', 'done', 'done', 'done', 'done', 'done', 'cur']; rail = 5 / 6 + prog(t, 32.8, 33.6) / 6 * 0 + prog(t, 32.8, 33.6) / 6; chip = t < 53 ? 'Contrôlé · conforme' : 'En approche'; chipCls = t < 53 ? 'ok' : 'info'; sub = t < 53 ? 'Contrôle 11:05 · 148 km restants' : 'Bouaké · arrivée dans 2 min'; }
    else { st = ['done', 'done', 'done', 'done', 'done', 'done', 'done']; rail = 1; chip = 'Arrivé'; chipCls = 'ok'; sub = 'Bouaké · 14:13 · trajet 5 h 32'; }
    rail = Math.min(rail, 1);
    stA[4].querySelector('small').textContent = t < 19.4 ? 'prévu 08:41' : '08:41';
    stA[5].querySelector('small').textContent = t < 32.8 ? 'axe Abidjan – Bouaké' : '11:05 · conforme';
    stA[6].querySelector('small').textContent = t < 59.4 ? 'ETA 14:15' : '14:13';
    setSteps(stA, railA, rail, st); setText('trAChip', chip); $('trAChip').className = 'chip ' + chipCls; setText('trASub', sub);
  }
  setSteps(stB, railB, prog(t, 43.2, 44.2) * 1, ['done', 'done', 'done', 'done', 'bad', 'badcur']);
  // listes
  setOpacity($('lPort'), vis(t, 2.1, 26.2, .45), 14);
  setOpacity($('lCtl'), vis(t, 26.2, 53, .4), 14);
  setOpacity($('lBke'), vis(t, 53, 66.4, .4), 14);
  const tabSw = t > 19.8;
  $('lpT1').classList.toggle('on', !tabSw); $('lpT3').classList.toggle('on', tabSw);
  setText('lpOut', t > 20.4 ? '24' : '23');
  setOpacity($('lpRowsA'), 1 - prog(t, 19.8, 20.1), 0); setOpacity($('lpRowsB'), prog(t, 20.0, 20.4), 6);
  $('lpr1').classList.toggle('hl', t > 8.4 && t < 9.7); $('lpr2').classList.toggle('hl', t > 9.7 && t < 11.2);
  $('lpNew').style.background = `rgba(14,86,164,${(.12 * (1 - prog(t, 20.6, 22.5))).toFixed(3)})`;
  setText('lcN', t > 43 ? '59' : t > 32.6 ? '58' : '57'); setText('lcA', t > 43 ? '2' : '1');
  setText('lcAc', t > 32.6 ? 'Conforme' : t > 31 ? 'Scan en cours' : 'En approche'); $('lcAc').className = 'chip ' + (t > 32.6 ? 'ok' : 'info'); setText('lcAt', t > 32.6 ? '11:05' : '—');
  const bRow = $('lcB'); const bo = prog(t, 43.1, 43.6); bRow.style.display = t > 43.1 ? 'grid' : 'none'; bRow.style.opacity = bo; $('lcLast').style.display = t > 43.1 ? 'none' : 'grid';
  bRow.style.background = `rgba(225,29,46,${(.10 * (1 - prog(t, 44.5, 47)) + .0).toFixed(3)})`;
  setText('lbN', t > 59.4 ? '20' : '19'); setText('lbAc', t > 59.4 ? 'Arrivé' : 'En approche'); $('lbAc').className = 'chip ' + (t > 59.4 ? 'ok' : 'info'); setText('lbAt', t > 59.4 ? '14:13' : '2 min');
  $('lbA').style.background = `rgba(12,139,65,${(.12 * vis(t, 59.4, 62.5, .4)).toFixed(3)})`;
  // toast
  setOpacity($('toast'), vis(t, 43.6, 48.6, .4), -12);
  // fin
  setOpacity($('endcard'), prog(t, 67.2, 68.6, 'sio'), 0); $('endcard').style.transform = '';
  const ec = $('endcard'); [...ec.children].forEach((el, i) => setOpacity(el, prog(t, 68.2 + i * .25, 69.0 + i * .25), 16));
  setOpacity($('topbar'), prog(t, .3, 1.0) * (1 - prog(t, 66.2, 67.2)), -14);

  // ancres 3D
  const bA = screenBox(A), bB = screenBox(Bt);
  const selA = Math.max(vis(t, 14.7, 26.2, .3), vis(t, 30.8, 38.4, .3), vis(t, 56.5, 66.2, .3));
  placeBrk(brkA, bA, selA * (A.visible ? 1 : 0));
  setText('tagAtxt', t < 19.4 ? 'DUT validé · au portail' : t < 26.2 ? 'En route · Bouaké' : t < 32.6 ? 'Contrôle en cours' : t < 53 ? 'Conforme' : t < 59.4 ? 'Arrivée' : 'Arrivé · 14:13');
  tagA.classList.toggle('green', (t > 32.6 && t < 53) || t > 59.4);
  const tagAo = Math.max(vis(t, 15, 26.2, .3), vis(t, 27.4, 39.2, .3), vis(t, 54.5, 66.2, .3)) * (A.visible ? 1 : 0);
  place(tagA, (bA.x0 + bA.x1) / 2, bA.y0 - 14, tagAo);
  const selB = vis(t, 41.4, 53, .3);
  placeBrk(brkB, bB, selB * (Bt.visible ? 1 : 0));
  setText('tagBtxt', t < 43 ? 'Scan en cours' : 'DUT retiré');
  place(tagB, (bB.x0 + bB.x1) / 2, bB.y0 - 14, vis(t, 40.4, 53, .3) * (Bt.visible ? 1 : 0));
  tagB.classList.toggle('red', t >= 43); tagB.style.background = t < 43 ? '#0E56A4' : ''; brkB.classList.toggle('red', t >= 43);
  const pO = toScreen(10, 11.5, -17); place(tagPort, pO.x, pO.y, vis(t, 2.4, 14.8, .4));
  const pC = toScreen(242, 9.5, 19.9); place(tagCtl, pC.x, pC.y, vis(t, 27, 30.4, .4));
  const pB = toScreen(447, 9, -10); place(tagBke, pB.x, pB.y, vis(t, 53.6, 58.5, .4));
  const pL = toScreen(272, 4.2, 24.2); place(tagLay, pL.x, pL.y, vis(t, 44.4, 50, .3));

  // effet de scan (QR) sur la cabine
  { const fx = $('scanfx'); const tk = t < 40 ? A : Bt; const ok = t > 32.6 && t < 34.2, bad = t > 43 && t < 44.8;
    const o = Math.max(vis(t, 30.9, 34.2, .25), vis(t, 41.4, 44.8, .25)) * (tk.visible ? 1 : 0);
    const c = new THREE.Vector3(5.2, 3.0, 0).applyMatrix4(tk.matrixWorld); const p = toScreen(c.x, c.y, c.z);
    fx.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; fx.style.opacity = o.toFixed(3);
    fx.className = ok ? 'ok' : bad ? 'red' : '';
    const ic = ok ? 'check' : bad ? 'x' : 'qrcode'; const ie = $('scanIc'); if (ie.dataset.cur !== ic) { ie.innerHTML = svg(ic, 2.4); ie.dataset.cur = ic; }
    fx.querySelectorAll('span').forEach((r, i) => { const k = ((t * 1.4) + i * .5) % 1; r.style.transform = `scale(${(.3 + k * .9).toFixed(3)})`; r.style.opacity = ((ok || bad) ? .0 : (1 - k)).toFixed(3); });
  }
  // curseur
  const cur = cursorAt(t); const co = vis(t, 5.8, 56.5, .4);
  const cEl = $('cursor'); cEl.style.transform = `translate(${cur.x.toFixed(1)}px,${cur.y.toFixed(1)}px)`; cEl.style.opacity = co;
  let rip = 0, rs = 0; for (const c of CLICKS) { const d = t - c; if (d >= 0 && d < .5) { rip = 1 - d / .5; rs = .4 + d * 2.4; } }
  const r = cEl.querySelector('.ripple'); r.style.opacity = rip; r.style.transform = `scale(${rs})`;
  cEl.querySelector('svg').style.transform = CLICKS.some(c => t - c >= 0 && t - c < .14) ? 'scale(.86)' : '';
}

/* ============================================================ pointillés et repères selon le temps */
function renderOverlays3D(t, seg) {
  if (t > 15.4 && t < 26.2) {
    const s = track(KA1, t);
    drawDots(PATH.A1, s + 8, PATH.A1.len, prog(t, 15.4, 17.2, 'out'));
    dash.visible = false;
  } else if (t > 44 && t < 50.6) {
    const s = track([[36.6, 0], [41.3, S_B2_STOP, 'out'], [45.8, S_B2_STOP], [50.4, PATH.B2.len, 'sio']], t);
    drawDots(PATH.B2, s + 7.5, PATH.B2.len, prog(t, 44, 45.2, 'out'), redDotMat, 2.2);
  } else if (t > 53.6 && t < 58.8) {
    const s = track([[53, 0], [59.4, PATH.A3.len - 8, 'out']], t);
    drawDots(PATH.A3, s + 8, PATH.A3.len - 8, prog(t, 53.6, 55, 'out'));
  } else drawDots(PATH.A1, 0, 0, 0);
  destPin.visible = t > 44 && t < 50.8; destRing.visible = destPin.visible;
}

/* ============================================================ boucle */
function frame(t) {
  t = clamp(t, 0, DURATION);
  const seg = truckA(t); truckB(t); trafficAt(t);
  animateWorld(t);
  applyCam(t);
  renderOverlays3D(t, seg);
  renderer.render(scene, camera);
  renderUI(t);
}
window.__demo = {
  duration: DURATION,
  seek(ms) { frame(ms / 1000); return true; },
};
const params = new URLSearchParams(location.search);
if (params.has('t')) frame(parseFloat(params.get('t')));
else if (!params.has('render')) { const t0 = performance.now(); const loop = () => { frame(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop(); }
else frame(0);
window.__ready = true;
