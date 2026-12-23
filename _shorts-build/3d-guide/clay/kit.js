// 점토 디오라마 공용 부품 — 모양·재질·사람·집·글자 자리(label)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

export const cl = (v) => Math.min(1, Math.max(0, v));
export const mix = (a, b, x) => a + (b - a) * x;
export const out = (x) => 1 - Math.pow(1 - x, 3);
export const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const back = (x) => 1 + 2.9 * Math.pow(x - 1, 3) + 1.9 * Math.pow(x - 1, 2);
export const k = (t, at, len, e = out) => e(cl((t - at) / len));

const mats = new Map();
export function M(color, o = {}) {
  const key = JSON.stringify([color, o]);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...o }));
  return mats.get(key);
}
export function mesh(geo, material, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, typeof material === 'string' ? M(material) : material);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
export function group(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; }
export const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const ball = (r) => new THREE.SphereGeometry(r, 40, 28);
export const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 10, 24);
export const cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 40);

function roundShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
// 모서리가 둥근 판. 앞면은 z=0, 뒤로 두께 d. 앞뒤 모서리를 살짝 깎는다.
export function slab(w, h, d, r, bevel = Math.min(0.035, d / 3)) {
  const g = new THREE.ExtrudeGeometry(roundShape(w - bevel * 2, h - bevel * 2, r - bevel), { depth: d - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 18 });
  g.translate(0, 0, -(d - bevel)); return g;
}
const loader = new SVGLoader();
// SVG 경로(아래가 +y)를 두께 있는 모양으로
export function svg(d, scale, depth, bevel = 0.02) {
  const shapes = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap((p) => p.toShapes());
  const g = new THREE.ExtrudeGeometry(shapes, { depth: depth / scale, bevelSize: bevel / scale, bevelThickness: bevel / scale, bevelSegments: 4, curveSegments: 16 });
  g.scale(scale, -scale, scale);
  const ix = g.index; if (ix) { for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } }
  else { const p = g.attributes.position.array, u = g.attributes.uv.array; for (let i = 0; i < p.length; i += 9) for (let c = 0; c < 3; c++) [p[i + c], p[i + 3 + c]] = [p[i + 3 + c], p[i + c]]; void u; }
  g.computeVertexNormals(); return g;
}
export const HEART = 'M0 9c-11-8-13-13-9-17 3.5-3.2 7.5-1.3 9 2 1.5-3.3 5.5-5.2 9-2 4 4 2 9-9 17z';
export const heart = (parent, size, color, x, y, z) => mesh(svg(HEART, size / 20, size * 0.22, size * 0.06), M(color, { roughness: 0.55 }), x, y, z, parent);
// 둥근 선(관) — 체크 표시·고리·금
export function tube(points, r, material, parent, closed = false) {
  const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0);
  const m = mesh(new THREE.TubeGeometry(c, 60, r, 12, closed), material, 0, 0, 0, parent);
  if (!closed) for (const p of [points[0], points[points.length - 1]]) mesh(ball(r), material, ...p, m);
  return m;
}
export function check(parent, s, color, x, y, z, r = 0.085) {
  const g = group(parent, x, y, z);
  for (const [a, b] of [[[-0.32, 0.02], [-0.08, -0.24]], [[-0.08, -0.24], [0.36, 0.28]]]) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * s;
    const m = mesh(cap(r * s, len), M(color, { roughness: 0.55 }), (a[0] + b[0]) / 2 * s, (a[1] + b[1]) / 2 * s, 0, g);
    m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; m.scale.z = 0.6;
  }
  return g;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ── 글자 자리: 앱이 이 네모(w×h, 1단위 = ppu 픽셀)에 글자를 쓴다. o = 진하기 ──
export const LABELS = [];
export function label(name, parent, x, y, z, w, h, ppu = 75) {
  const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o);
  const l = { name, node: o, w, h, ppu, o: 0 }; LABELS.push(l); return l;
}

// ── 사람(점토 인형, 키 약 1.75) ──
const SKIN = '#f3c39c';
export function person(parent, { coat, pants, hair, style, glasses }) {
  const root = group(parent), hips = group(root, 0, 0.66, 0);
  const legs = [-1, 1].map((s) => {
    const hip = group(hips, s * 0.115, 0, 0); mesh(cap(0.1, 0.2), pants, 0, -0.14, 0, hip);
    const knee = group(hip, 0, -0.29, 0); mesh(cap(0.092, 0.2), pants, 0, -0.12, 0, knee);
    const shoe = group(knee, 0, -0.3, 0);
    const up = mesh(ball(0.115), '#f4efe4', 0, 0, 0.045, shoe); up.scale.set(0.92, 0.72, 1.42);
    const sole = mesh(cyl(0.1, 0.1, 0.05), '#d9cfbb', 0, -0.05, 0.045, shoe); sole.scale.z = 1.55;
    return { hip, knee, shoe };
  });
  const body = group(hips);
  const prof = [[0, -0.1], [0.2, -0.1], [0.262, -0.07], [0.275, 0], [0.268, 0.14], [0.245, 0.3], [0.2, 0.41], [0.13, 0.47], [0, 0.49]].map(([x, y]) => new THREE.Vector2(x, y));
  const torso = mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(40), 48), coat, 0, 0.05, 0, body); torso.scale.z = 0.82;
  const hem = mesh(new THREE.TorusGeometry(0.255, 0.035, 14, 48), coat, 0, -0.03, 0, body); hem.rotation.x = Math.PI / 2; hem.scale.y = 0.82;
  const collar = mesh(new THREE.TorusGeometry(0.115, 0.045, 14, 40), coat, 0, 0.51, 0, body); collar.rotation.x = Math.PI / 2;
  mesh(cyl(0.09, 0.1, 0.12), SKIN, 0, 0.53, 0, body);
  const head = group(body, 0, 0.8, 0);
  const skull = mesh(ball(0.29), SKIN, 0, 0, 0, head); skull.scale.set(1, 0.98, 0.95);
  for (const s of [-1, 1]) {
    mesh(ball(0.055), SKIN, s * 0.285, -0.03, 0, head).scale.x = 0.6;
    mesh(ball(0.03), M('#2b2320', { roughness: 0.35 }), s * 0.1, 0.0, 0.262, head).scale.z = 0.5;
    const ch = mesh(ball(0.05), '#f0a28c', s * 0.165, -0.085, 0.213, head); ch.scale.set(1, 0.7, 0.35); ch.rotation.y = s * 0.6;
  }
  mesh(ball(0.03), '#ecb288', 0, -0.045, 0.275, head);
  tube([[-0.055, -0.115, 0.258], [0, -0.138, 0.262], [0.055, -0.115, 0.258]], 0.0105, '#9c5a3c', head);
  const hm = M(hair, { roughness: 0.9 });
  const hcap = mesh(new THREE.SphereGeometry(0.315, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.52), hm, 0, 0.022, -0.022, head); hcap.rotation.x = -0.42;
  hm.side = THREE.DoubleSide;
  if (style === 'bob') {
    const b = mesh(new THREE.SphereGeometry(0.325, 48, 32, Math.PI * 0.92, Math.PI * 1.16, 0.2, Math.PI * 0.6), hm, 0, 0, -0.012, head); b.rotation.x = -0.04;
    for (const s of [-1, 1]) mesh(cap(0.075, 0.2), hm, s * 0.268, -0.1, -0.01, head);
  }
  if (style === 'bun') mesh(ball(0.125), hm, 0, 0.31, -0.13, head);
  if (style === 'short' || style === 'bun') for (const s of [-1, 1]) { const b = mesh(cap(0.035, 0.09), hm, s * 0.28, 0.05, 0.035, head); b.rotation.x = 0.1; }
  // 앞머리
  const fr = style === 'bun' ? [] : [[-0.16, 0.19, 0.17, 0.62], [-0.02, 0.215, 0.205, 0.2], [0.13, 0.2, 0.185, -0.45]];
  for (const [x, y, z, r] of fr) { const f = mesh(ball(0.105), hm, x, y, z, head); f.scale.set(1.15, 0.6, 0.62); f.rotation.z = r; }
  if (glasses) { for (const s of [-1, 1]) { const g = mesh(new THREE.TorusGeometry(0.066, 0.009, 10, 36), '#6b5240', s * 0.1, 0, 0.277, head); g.rotation.y = s * 0.22; } mesh(cap(0.008, 0.045), '#6b5240', 0, 0.012, 0.293, head).rotation.z = Math.PI / 2; }
  const arms = [-1, 1].map((s) => {
    const sh = group(body, s * 0.225, 0.4, 0); mesh(cap(0.078, 0.17), coat, 0, -0.1, 0, sh);
    const el = group(sh, 0, -0.22, 0); mesh(cap(0.072, 0.13), coat, 0, -0.07, 0, el);
    mesh(ball(0.074), SKIN, 0, -0.2, 0, el);
    sh.rotation.z = s * 0.16;
    return { sh, el, s };
  });
  const phone = group(arms[1].el, 0, -0.235, 0.05); phone.rotation.x = -1.0; phone.visible = false;
  mesh(box(0.15, 0.29, 0.028, 0.014), '#262a3a', 0, 0.03, 0, phone);
  const scr = mesh(new THREE.PlaneGeometry(0.125, 0.255), M('#cfe6ff', { emissive: '#8fc4ff', emissiveIntensity: 0.5 }), 0, 0.03, 0.0155, phone); scr.castShadow = false;
  return {
    root, head, arms, phone, legs, body,
    // amp 0 서 있기 ~ 1 걷기
    walk(ph, amp) {
      const s = Math.sin(ph);
      legs.forEach(({ hip, knee, shoe }, i) => {
        const q = i ? -1 : 1, a = s * q * 0.55 * amp, bend = Math.max(0, Math.sin(ph * 1 + (i ? Math.PI : 0) + Math.PI * 0.62)) * 0.75 * amp;
        hip.rotation.x = -a; knee.rotation.x = bend; shoe.rotation.x = Math.max(-0.35, -(bend - a)) * 0.6;
      });
      arms.forEach(({ sh, el, s: side }, i) => { sh.rotation.x = (i ? -1 : 1) * s * 0.6 * amp; sh.rotation.z = side * 0.16; el.rotation.x = -0.35 * amp - 0.08; });
      root.position.y = Math.abs(Math.cos(ph)) * 0.035 * amp;
      body.rotation.y = s * 0.09 * amp; head.rotation.set(0, -s * 0.09 * amp, 0);
    },
    hold(q) { // 휴대폰을 들어 본다
      const { sh, el } = arms[1]; sh.rotation.x = mix(sh.rotation.x, -0.62, q); sh.rotation.z = mix(sh.rotation.z, -0.1, q); el.rotation.x = mix(el.rotation.x, -1.5, q);
      head.rotation.x = 0.3 * q; head.rotation.y += 0.12 * q; phone.visible = q > 0.25;
    },
    wave(q, a) { const { sh, el } = arms[1]; sh.rotation.z = mix(0.16, 2.55, q); el.rotation.x = 0; el.rotation.z = q * (0.25 + a); },
  };
}

// ── 풍경 ──
export function tree(parent, x, z, s, color, round = true) {
  const g = group(parent, x, 0, z); g.scale.setScalar(s);
  mesh(cyl(0.075, 0.11, 0.8), '#9a6d4b', 0, 0.4, 0, g);
  if (round) { mesh(ball(0.55), color, 0, 1.25, 0, g).scale.set(1, 1.12, 1); mesh(ball(0.36), color, 0.33, 0.98, 0.2, g); mesh(ball(0.33), color, -0.34, 1.05, 0.12, g); }
  else [[0.62, 0.8, 0.95], [0.5, 0.72, 1.4], [0.35, 0.62, 1.83]].forEach(([r, h, y]) => mesh(new THREE.ConeGeometry(r, h, 40), color, 0, y, 0, g));
  return g;
}
export function cloud(parent, x, y, z, s) {
  const g = group(parent, x, y, z); g.scale.setScalar(s); const m = M('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25 });
  for (const [a, b, c, r] of [[-0.75, 0, 0, 0.42], [-0.2, 0.22, 0.05, 0.58], [0.42, 0.1, 0, 0.5], [0.95, -0.05, 0, 0.34]]) mesh(ball(r), m, a, b, c, g).castShadow = false;
  return g;
}
export function flower(parent, x, z, color) {
  const g = group(parent, x, 0, z); mesh(cyl(0.012, 0.014, 0.2), '#4f9b66', 0, 0.1, 0, g);
  for (let i = 0; i < 5; i++) mesh(ball(0.036), color, Math.cos(i * 1.257) * 0.042, 0.21, Math.sin(i * 1.257) * 0.042, g).scale.y = 0.6;
  mesh(ball(0.03), '#ffd65c', 0, 0.222, 0, g);
}
// 창문: 불이 켜지는 정도(lit)를 바꾼다
export function windowPane(parent, x, y, z, w, h) {
  const g = group(parent, x, y, z);
  mesh(box(w + 0.12, h + 0.12, 0.06, 0.025), '#fffdf6', 0, 0, 0, g);
  const glass = new THREE.MeshStandardMaterial({ color: '#9db8d6', roughness: 0.35, emissive: '#ffc04d', emissiveIntensity: 0 });
  mesh(new THREE.PlaneGeometry(w, h), glass, 0, 0, 0.032, g);
  mesh(box(0.035, h, 0.035, 0.012), '#fffdf6', 0, 0, 0.04, g); mesh(box(w, 0.035, 0.035, 0.012), '#fffdf6', 0, 0, 0.04, g);
  mesh(box(w + 0.2, 0.06, 0.13, 0.025), '#f2e6cc', 0, -h / 2 - 0.07, 0.05, g);
  return (q) => { glass.emissiveIntensity = 1.15 * q; glass.color.set('#9db8d6').lerp(new THREE.Color('#ffd98a'), q); };
}
export function door(parent, x, y, z, w, h, color) {
  const g = group(parent, x, y, z); mesh(box(w + 0.12, h + 0.06, 0.05, 0.02), '#fffdf6', 0, h / 2 + 0.02, 0, g);
  mesh(box(w, h, 0.07, 0.03), color, 0, h / 2, 0.02, g); mesh(ball(0.035), M('#f1c96a', { roughness: 0.4 }), w * 0.34, h * 0.46, 0.075, g);
  for (const yy of [0.29, 0.72]) mesh(box(w * 0.62, h * 0.3, 0.03, 0.014), color, 0, h * yy, 0.052, g);
  return g;
}
// 박공 지붕(용마루는 x 방향)
export function gable(w, h, d, color) {
  const g = new THREE.Group(), len = Math.hypot(d / 2, h), a = Math.atan2(h, d / 2);
  for (const s of [-1, 1]) { const p = mesh(box(w, 0.13, len + 0.12, 0.05), color, 0, h / 2, s * d / 4, g); p.rotation.x = s * a; }
  return g;
}
export function gableWall(w, wallH, roofH, d, color) { // 옆에서 보면 오각형인 몸체
  const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(d / 2, wallH); s.lineTo(0, wallH + roofH); s.lineTo(-d / 2, wallH); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-w / 2, 0, 0); return mesh(g, color);
}
export function house(parent, x, z, s, ry, { wall, roof, doorColor }) {
  const g = group(parent, x, 0, z); g.scale.setScalar(s); g.rotation.y = ry;
  const w = 2, h = 1.35, d = 1.7, rh = 0.85; g.add(gableWall(w, h, rh, d, wall));
  mesh(box(w + 0.12, 0.12, d + 0.12, 0.04), '#d8ccb4', 0, 0.05, 0, g);
  const r = gable(w + 0.34, rh + 0.06, d + 0.3, roof); r.position.y = h - 0.02; g.add(r);
  mesh(box(0.26, 0.6, 0.26, 0.03), wall, 0.62, h + 0.72, -0.25, g); mesh(box(0.34, 0.09, 0.34, 0.03), roof, 0.62, h + 1.03, -0.25, g);
  door(g, 0.45, 0.02, d / 2, 0.5, 0.95, doorColor);
  const lit = windowPane(g, -0.42, 0.78, d / 2, 0.6, 0.52);
  const side = windowPane(g, 0, 0, 0, 0.5, 0.5); const sg = g.children[g.children.length - 1]; sg.position.set(-w / 2 - 0.005, 0.8, 0); sg.rotation.y = -Math.PI / 2;
  const st = mesh(box(0.72, 0.07, 0.34, 0.03), '#d8ccb4', 0.45, 0.035, d / 2 + 0.18, g); void st;
  for (const fx of [-0.72, -0.42, -0.12]) mesh(ball(0.12), '#7fbf7d', fx, 0.1, d / 2 + 0.12, g);
  return { g, lit: (q) => { lit(q); side(q); } };
}
// 편지봉투(앞면 +z)
export function envelope(parent, s) {
  const g = group(parent); g.scale.setScalar(s);
  mesh(slab(0.92, 0.62, 0.07, 0.06), '#fffaf0', 0, 0, 0, g);
  const flap = new THREE.Shape(); flap.moveTo(-0.44, 0.29); flap.lineTo(0.44, 0.29); flap.lineTo(0.06, -0.05); flap.quadraticCurveTo(0, -0.09, -0.06, -0.05); flap.closePath();
  mesh(new THREE.ExtrudeGeometry(flap, { depth: 0.014, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), '#f3e6cb', 0, 0, 0.004, g);
  heart(g, 0.17, '#e4606d', 0, -0.03, 0.03);
  return g;
}
export function skyQuad(scene) {
  const u = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false,
    vertexShader: 'varying float v; void main(){ v = position.y*.5+.5; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: 'varying float v; uniform vec3 a; uniform vec3 b; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(.25, 1., v)), 1.); }' }));
  m.frustumCulled = false; m.renderOrder = -10; scene.add(m);
  return (top, bottom) => { u.a.value.copy(top); u.b.value.copy(bottom); };
}
export const C = (a, b, q) => new THREE.Color(a).lerp(new THREE.Color(b), q);
export { THREE };
