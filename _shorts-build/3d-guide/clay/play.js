// 나를 위한 안부 서비스 — 앞부분(21마디): 점토 세계. 앱 안 소개 영상의 공원·방·마을(clay/world.js)을 세로로 넓히고
// 밤의 우리 집 장면을 더했다. 곡 Forever in My Heart 111.98 BPM(실측). 시각은 박(b) 단위.
import * as T from './kit.js';
import { park, room, village, lights, Rig, setMod, W, H, SW, SH, FV, SHIFT, STARTS, LEAD, v3, rail } from './world.js';
const { THREE, M, mesh, group, box, ball, cap, cyl, label, LABELS, cl, mix, out, io, back, k, C } = T;
const L = ANBU.S().care, K = window.K, B = 60 / 111.98, b = (n) => n * B, END = 84, N_ = window.SAMPLES || 32;
const [, a1, b2, c3, d4, e5] = STARTS, c0 = b2 + LEAD[2] + 0.1, r3 = c3 + LEAD[3], r4 = d4 + LEAD[4], r5 = e5 + LEAD[5];
// 영상 박 → 장면 시각(장면마다 읽을 시간에 맞춰 느리게)
const MAP = [[12, 24, 7.35, 13.95], [24, 40, 14.35, 21.3], [40, 52, 21.45, 26.62], [52, 68, 26.75, 32.62], [68, 70.5, 32.95, 34.7], [70.5, 75.5, 34.7, 36.25], [75.5, 84, 36.25, 40.7]];
const seg = (n) => MAP.find((m) => n >= m[0] && n < m[1]) || (n >= END ? MAP[MAP.length - 1] : null);
const st = (t) => { const n = t / B, m = seg(n); return m ? m[2] + ((n - m[0]) / (m[1] - m[0])) * (m[3] - m[2]) : null; };
const inv = (x) => { const m = MAP.find((q) => x >= q[2] - 1e-6 && x <= q[3] + 1e-6); return m[0] + ((x - m[2]) / (m[3] - m[2])) * (m[1] - m[0]); };
export const HITS = { chip: [a1 + 1.3 + 1, a1 + 1.3 + 3.5, a1 + 1.3 + 3.95].map(inv), ask: [0, 1, 2].map((i) => inv(c0 + 1.68 * i + 0.5)), press: inv(r3 + 1.5), ok: inv(r3 + 1.85), dead: inv(d4 + 0.66), days: [0, 0.38, 0.76, 1.14, 1.52].map((x) => inv(r4 + x)), env: inv(r4 + 1.95), mail: inv(r4 + 3.3), note: inv(r5 + 0.45), send: inv(r5 + 1.8), got: [0, 1, 2].map((i) => inv(r5 + 2.85 + i * 0.22)), come: inv(r5 + 5.1) };

// ── 밤의 우리 집 ──
function night() {
  const scene = new THREE.Scene(), sky = T.skyQuad(scene), LT = lights(scene, 9), rig = new Rig(scene), cam = new THREE.PerspectiveCamera(34, SW / SH, 0.1, 200);
  scene.fog = new THREE.Fog('#39407c', 18, 52);
  mesh(new THREE.CircleGeometry(90, 64), '#6fae86', 0, 0, 0, scene).rotation.x = -Math.PI / 2;
  for (const [x, z, s, c] of [[-13, -23, 9, '#6f9fa0'], [1, -27, 11, '#7dabab'], [14, -24, 9, '#6a9a9c']]) mesh(ball(1), c, x, -s * 0.35, z, scene).scale.set(s * 1.5, s * 0.72, s * 0.6);
  const home = T.house(scene, 0, 0, 1.7, 0.0, { wall: '#fff6e4', roof: '#7fd0c0', doorColor: '#2ba693' });
  const far = [[-5.4, -7, 1.1, 0.4, '#ee9a8d'], [4.9, -8, 1.15, -0.4, '#8e9be0'], [-1.2, -11, 1.1, 0.1, '#efb765'], [8.4, -13, 1.2, -0.5, '#ee9a8d']].map(([x, z, s, ry, roof]) => T.house(scene, x, z, s, ry, { wall: '#f4ead8', roof, doorColor: '#6c4a3a' }));
  for (const [x, z, s, c, o] of [[-3.3, -0.6, 1.5, '#4f9d77', true], [3.4, -1.1, 1.7, '#437f6a', false], [-4.8, -3.6, 1.7, '#3f7d68', false], [5.3, -4.0, 1.5, '#4f9d77', true], [-2.6, -5.0, 1.3, '#437f6a', true], [2.4, -6.2, 1.4, '#3f7d68', false]]) T.tree(scene, x, z, s, c, o);
  for (let i = 0; i < 34; i++) T.flower(scene, -3.4 + ((i * 47) % 68) / 10, 2.5 + ((i * 31) % 22) / 10, ['#ffffff', '#f7a9a8', '#ffd98a', '#c3b6f2'][i % 4]);
  for (let i = 0; i < 7; i++) mesh(box(0.8, 0.07, 0.42, 0.06), i % 2 ? '#d9cba8' : '#cfc09a', 0.77 + Math.sin(i * 0.9) * 0.1, 0.02, 2.05 + i * 0.52, scene).rotation.y = Math.sin(i * 2.1) * 0.1;
  const moon = mesh(ball(1.25), new THREE.MeshBasicMaterial({ color: '#fff3cf', fog: false }), 6.4, 9.2, -26, scene); moon.castShadow = false;
  const stars = []; const rnd = K.rng(7); for (let i = 0; i < 70; i++) { const s = mesh(ball(0.03 + rnd() * 0.05), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), -13 + rnd() * 26, 6 + rnd() * 17, -27, scene); s.castShadow = false; stars.push([s, rnd() * 6.28]); }
  const flies = []; for (let i = 0; i < 12; i++) { const f = mesh(ball(0.035), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe58a').multiplyScalar(1.6) }), 0, 0, 0, scene); f.castShadow = false; flies.push([f, rnd() * 6.28, -3.4 + rnd() * 6.8, 0.5 + rnd() * 1.6, 1.8 + rnd() * 2]); }
  const glow = new THREE.PointLight('#ffb760', 0, 9, 1.5); glow.position.set(-0.7, 1.5, 2.6); scene.add(glow);
  const me = T.person(scene, { coat: '#2ba693', pants: '#3f4c86', hair: '#3a2c28', style: 'short' }); me.root.position.set(-1.2, 0, 2.55);
  const hrt = T.heart(scene, 0.62, '#e4606d', 0, 0, 0); hrt.material = new THREE.MeshStandardMaterial({ color: '#e4606d', roughness: 0.5, emissive: '#e4606d', emissiveIntensity: 0.55 });
  const wins = far.map((_, i) => [0, 1, 1, 0][i]);
  return { scene, cam, L: LT, rig, focus: () => [0, 1.6, 0.6], update(t) {
    const n = t / B; sky(new THREE.Color('#20285f'), new THREE.Color('#6d6bb0'));
    stars.forEach(([s, p]) => s.scale.setScalar(0.7 + 0.5 * Math.sin(t * 2.3 + p))); flies.forEach(([f, p, x, y, z]) => f.position.set(x + Math.sin(t * 0.9 + p) * 0.5, y + Math.sin(t * 1.3 + p * 2) * 0.3, z + Math.cos(t * 0.7 + p) * 0.4));
    const lit = k(t, b(0.6), 0.35); home.lit(1.35 * lit); glow.intensity = 14 * lit; far.forEach((h, i) => h.lit(wins[i] * 0.9)); 
    me.walk(0, 0); me.hold(k(t, b(1.6), 0.6, io) * (1 - k(t, b(8), 0.5, io))); me.root.rotation.y = mix(0.45, 0.1, k(t, b(7.6), 0.6, io)); me.body.position.y = Math.sin(t * 2.2) * 0.008; me.head.rotation.z = Math.sin(t * 1.4) * 0.05; if (n > 8) me.wave(k(t, b(8.2), 0.4, io), 0.3 * Math.sin(t * 9));
    const q = k(t, b(4), 0.55, back); hrt.visible = n > 4; hrt.position.set(-1.2, 1.7 + 0.62 * q + 0.05 * Math.sin(t * 2.4), 2.75); hrt.scale.setScalar(Math.max(1e-3, q * (1 + 0.09 * Math.max(0, Math.sin(t * Math.PI * 2 / (2 * B)))))); hrt.rotation.y = 0.45 * Math.sin(t * 1.7) + 3 * (1 - q);
    return { ...camN(t), sun: [5, 9, 7], sunI: 1.5, sunC: '#aebcff', skyI: 1.25, skyC: '#a3abf0', amb: 0.75, soft: 0.06, lens: 0.05 };
  } };
}
const P = (keys) => ANBU.path(keys.map(([n, v, e]) => [b(n), v, e]));
const nP = P([[0, [-7.5, 8.5, 24]], [3.8, [-2.6, 3.0, 14.4]], [4.5, [-1.9, 1.5, 10.0], 'snap'], [7.8, [0.6, 1.9, 9.8]], [8.5, [2.6, 3.4, 15.2], 'snap'], [12, [-1.4, 3.6, 14.4]]]), nA = P([[0, [0, 4.2, -2]], [3.8, [0, 2.5, 0]], [4.5, [-0.85, 1.9, 1.6], 'snap'], [7.8, [-0.75, 1.95, 1.6]], [8.5, [-0.35, 2.3, 0.4], 'snap'], [12, [-0.3, 2.3, 0.4]]]);
const camN = (t) => ({ pos: v3(nP(t)), aim: v3(nA(t)), fov: FV(34) });

// ── 카메라 더하기: 강조 순간마다 확 다가가거나 옆으로 돈다. [배율(작을수록 가까이), 도는 각(도), 조준 dx, dy]
const H1 = HITS, Q = P([
  [12, [1.35, -26, 0, 0.4]], [12.6, [1, -6, 0, 0], 'snap'], [H1.chip[0] - 0.1, [0.95, 4, 0, 0]], [H1.chip[2] - 0.1, [1.05, 16, 0, 0.1]], [H1.chip[2] + 0.5, [0.82, 6, 0, 0], 'snap'], [23.95, [0.9, -14, 0, 0]],
  [24, [1.06, 0, 0, 0]], [H1.ask[0] - 0.12, [1.02, 0, -0.1, 0]], [H1.ask[0] + 0.45, [0.9, 8, -0.12, 0.1], 'snap'], [H1.ask[1] - 0.12, [0.97, 4, -0.1, 0.1]], [H1.ask[1] + 0.45, [0.9, -5, 0.12, 0.1], 'snap'], [H1.ask[2] - 0.12, [0.95, -3, -0.05, 0.1]], [H1.ask[2] + 0.45, [0.86, 7, -0.1, 0.1], 'snap'], [39.95, [0.88, 0, -0.05, 0.1]],
  [40, [0.86, 0, 0, 0.1]], [H1.press - 0.6, [0.78, -9, 0.1, -0.15]], [H1.press + 0.1, [0.74, -7, 0.1, -0.2]], [H1.ok + 0.5, [1.0, 10, 0, 0.3], 'snap'], [51.95, [0.84, -10, -0.5, 0.4]],
  [52, [0.95, 0, 0, 0]], [H1.dead + 0.4, [0.66, 12, 0, -0.5], 'snap'], [H1.days[0] - 0.2, [0.74, 7, 0, -0.3]], [H1.days[0] + 0.5, [0.56, -12, -1.15, 0.65], 'snap'], [H1.days[4] + 0.8, [0.52, -5, -1.15, 0.6]], [H1.env + 1.2, [0.92, 6, 0, 0]], [H1.mail - 0.1, [0.95, 4, 0, 0]], [H1.mail + 0.5, [0.72, -8, 0, 0], 'snap'], [67.95, [0.66, 5, 0, 0]],
  [68, [1, 0, 0, 0]], [H1.note + 0.1, [0.95, 0, 0, 0]], [H1.note + 0.7, [0.60, 4, -1.75, 0.55], 'snap'], [H1.send - 0.1, [0.55, -3, -1.75, 0.6]], [H1.send + 0.9, [0.95, -10, 0, 0.2], 'snap'], [H1.got[0] - 0.1, [0.84, -4, 0.5, 0]], [H1.got[2] + 0.4, [0.70, 9, 0.7, 0.1], 'snap'], [H1.come - 0.6, [0.78, 3, 0.2, 0]], [H1.come + 0.4, [0.74, -6, -1.1, 0.25], 'snap'], [84.2, [0.7, 5, -1.0, 0.2]],
]);
let TT = 0;
setMod((v) => { if (TT < b(12)) return v; const [z, yw, dx, dy] = Q(TT); v.aim.x += dx; v.aim.y += dy; const d = v.pos.clone(); d.x += dx; d.y += dy; d.sub(v.aim).multiplyScalar(z).applyAxisAngle(new THREE.Vector3(0, 1, 0), (yw * Math.PI) / 180); v.pos = v.aim.clone().add(d); v.pos.y = Math.max(0.5, v.pos.y); return v; });

// ── 장면 속 글자: 앱 번역문을 그 자리의 판에 그린다 ──
const INK = '#1a1c1c', G = '#4f5452', F = '"Noto Sans KR"';
const SPEC = (name) => {
  if (name.startsWith('day_')) return [L.days[+name[4] - 1], 46, INK, 800, 'center'];
  if (name.startsWith('ask_')) return [L['ask' + name[4]], 17, INK, 800, 'left'];
  return { tag_family: [L.family, 15.5, INK, 800, 'center'], tag_friend: [L.friend, 15.5, INK, 800, 'center'], tag_neighbor: [L.neighbor, 15.5, INK, 800, 'center'], chip_phone: [L.used, 15, INK, 700, 'left'], chip_steps: [null, 15, INK, 700, 'left'], chip_today: [L.todayOk, 16.5, '#fff', 800, 'center'], chip_nophone: [L.noPhone, 15, G, 700, 'left'], chip_nosteps: [L.noSteps, 15, G, 700, 'left'], cal_no: [L.noNews, 15.5, '#fff', 800, 'center'], cal_ok: [L.confirmed, 15.5, '#fff', 800, 'center'], app: [L.app, 13, '#5d6260', 500, 'left'], ok_btn: [L.ok, 18.5, '#fff', 800, 'center'], mail_head: [L.myMail, 16.5, '#fff', 800, 'left'], mail_ask: [L.mailAsk, 20, INK, 800, 'left'], mail_btn: [L.ok, 18, '#fff', 800, 'center'], note: [L.myNote, 14.5, '#4355b9', 800, 'left'], note_body: [L.message, 11.2, INK, 600, 'wrap'], clock: [L.time, 16, INK, 800, 'center'] }[name];
};
const paint = (l, text, [, size, color, weight, align]) => {
  const c = l.cv.getContext('2d'), w = l.w * l.ppu, h = l.h * l.ppu, X = 6, rtl = ANBU.RTL(); c.setTransform(X, 0, 0, X, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = color; c.textBaseline = 'middle'; let s = size; c.font = `${weight} ${s}px ${F}`;
  if (align === 'wrap') { let rows; for (;;) { c.font = `${weight} ${s}px ${F}`; rows = ANBU.wrap(c, text, w); if (rows.length * s * 1.42 <= h || s < 5) break; s -= 0.4; } c.textAlign = rtl ? 'right' : 'left'; rows.forEach((r, i) => c.fillText(r, rtl ? w : 0, s * 0.8 + i * s * 1.42)); }
  else { const m = c.measureText(text).width; const f = Math.min(1, w / m, (h * 1.15) / (s * 1.35)); s *= f * (f < 1 ? 0.99 : 1); c.font = `${weight} ${s}px ${F}`; const ctr = align === 'center'; c.textAlign = ctr ? 'center' : rtl ? 'right' : 'left'; c.fillText(text, ctr ? w / 2 : rtl ? w : 0, h / 2 + s * 0.05); }
  l.tex.needsUpdate = true;
};
const sets = { night: night(), park: park(), room: room(), village: village() };
for (const l of LABELS) {
  const sp = SPEC(l.name); if (!sp) { if (!l.name.startsWith('who_')) console.warn('글 없음', l.name); continue; }
  l.cv = document.createElement('canvas'); l.cv.width = Math.round(l.w * l.ppu * 6); l.cv.height = Math.round(l.h * l.ppu * 6); l.tex = new THREE.CanvasTexture(l.cv); l.tex.colorSpace = THREE.SRGBColorSpace; l.tex.anisotropy = 16;
  l.m = new THREE.Mesh(new THREE.PlaneGeometry(l.w, l.h), new THREE.MeshBasicMaterial({ map: l.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); l.m.renderOrder = 5; l.node.add(l.m); l.sp = sp; if (sp[0] != null) paint(l, sp[0], sp);
}
let stepsNow = -1;
const syncLabels = (x) => {
  const r = x - a1 - LEAD[1], n = Math.round((6420 * io(cl((r - 2) / 1.5))) / 10) * 10, ls = LABELS.find((l) => l.name === 'chip_steps'); if (n !== stepsNow) { stepsNow = n; paint(ls, L.steps.replace('@steps', ANBU.num(n)), ls.sp); }
  for (const l of LABELS) if (l.m) { const o = l.follow ? l.follow.o : l.o; l.m.material.opacity = cl(o); l.m.visible = o > 0.01; }
};

// ── 그리기 ──
const gl = document.createElement('canvas'), R = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping;
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }), acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qv = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const addM = new THREE.ShaderMaterial({ uniforms: { m: { value: rt.texture }, w: { value: 1 } }, vertexShader: qv, fragmentShader: 'varying vec2 v; uniform sampler2D m; uniform float w; void main(){ gl_FragColor=vec4(min(texture2D(m,v).rgb,vec3(4.))*w,1.); }', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true });
const outM = new THREE.ShaderMaterial({ uniforms: { m: { value: acc.texture } }, vertexShader: qv, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 v; uniform sampler2D m;
  vec3 curve(vec3 c){ c*=.92; vec3 k=vec3(.72); vec3 h=k+(1.-k)*(1.-exp(-(c-k)/(1.-k))); return mix(c,h,step(k,c)); }
  void main(){ vec3 c=curve(texture2D(m,v).rgb); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,1.12),0.); c*=1.-.16*smoothstep(.35,.85,length((v-.5)*vec2(1.,.85))); c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c,1.); }` });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), addM); quad.frustumCulled = false; qs.add(quad);
const lensOf = (v) => { const n = TT / B; if (n > H1.note - 0.5 && n < H1.send + 0.3) v.lens = 0.006; return v; };
const setup = (s, t) => { let v = s.update(t); const c = s.cam; const put = () => { c.fov = v.fov; c.position.copy(v.pos); c.lookAt(v.aim); c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld(); }; put(); v = s.update(t); put(); s.rig.g.position.copy(c.position); s.rig.g.quaternion.copy(c.quaternion); s.scene.updateMatrixWorld(true); return lensOf(v); };
const halton = (i, q) => { let f = 1, r = 0; while (i > 0) { f /= q; r += f * (i % q); i = Math.floor(i / q); } return r; };
const SHAKE = [4, ...H1.ask, H1.press, H1.dead, H1.days[4], H1.mail, H1.note + 0.3, H1.come].map(b);
const render3d = (t) => {
  TT = t; const n0 = t / B, x = n0 < 12 ? t : st(t), s = n0 < 12 ? sets.night : x < b2 ? sets.park : x < e5 ? sets.room : sets.village;
  const v = setup(s, x); syncLabels(n0 < 12 ? 0 : x); const c = s.cam, f = v3(s.focus(x)), { sun, sky, amb } = s.L; sun.color.set(v.sunC); sky.color.set(v.skyC); amb.intensity = v.amb; amb.color.set(v.skyC);
  const sh = ANBU.shake(t, SHAKE, 0.05, 8), sd = v3(v.sun).normalize(), sa = new THREE.Vector3(0, 1, 0).cross(sd).normalize(), sb = sd.clone().cross(sa), ex = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0), ey = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1), p0 = c.position.clone().addScaledVector(ex, sh[0]).addScaledVector(ey, sh[1]);
  R.setRenderTarget(acc); R.setClearColor(0, 0); R.clear(); const n = N_;
  for (let i = 0; i < n; i++) {
    const h = [2, 3, 5, 7, 11, 13].map((q) => halton(i + 1, q)), A = h[0] * 6.2832, q = Math.sqrt((i + 0.5) / n) * v.soft;
    sun.position.copy(sd).addScaledVector(sa, Math.cos(A) * q).addScaledVector(sb, Math.sin(A) * q).multiplyScalar(25).add(f); sun.target.position.copy(f); sun.intensity = v.sunI;
    const cz = Math.sqrt(1 - h[2] * 0.94), sz = Math.sqrt(1 - cz * cz), D = ((i * 0.618034) % 1) * 6.2832, dir = new THREE.Vector3(Math.cos(D) * sz, cz, Math.sin(D) * sz + 0.35).normalize(); sky.position.copy(dir).multiplyScalar(25).add(f); sky.target.position.copy(f); sky.intensity = v.skyI;
    const la = h[4] * 6.2832, lr = Math.sqrt(h[5]) * v.lens; c.position.copy(p0).addScaledVector(ex, Math.cos(la) * lr).addScaledVector(ey, Math.sin(la) * lr); c.lookAt(v.aim); c.setViewOffset(W, H, h[1] - 0.5, h[3] - 0.5 - SHIFT, W, H); c.updateMatrixWorld(); s.rig.g.position.copy(c.position); s.rig.g.quaternion.copy(c.quaternion);
    R.setRenderTarget(rt); R.render(s.scene, c); addM.uniforms.w.value = 1 / n; quad.material = addM; R.autoClear = false; R.setRenderTarget(acc); R.render(qs, qc); R.autoClear = true;
  }
  quad.material = outM; R.setRenderTarget(null); R.render(qs, qc);
};
// ── 자막 ──
const Y = '#ffe08a', CAP = [
  [0, 12, [['a1', 0.4, 84, 'rise'], ['a2', 4, 108, 'stamp', Y], ['a3', 8.5, 60, 'rise', '#bfe9ff']], '24,28,80'], [12, 24, [['b1', 12.4, 78, 'rise'], ['b2', 15, 92, 'slam', Y]], '14,66,96'],
  [24, 40, [['c1', 24.5, 78, 'rise'], ['c2', H1.ask[0], 94, 'stamp', Y]], '30,34,86'], [40, 52, [['d1', 40.3, 92, 'slam'], ['d2', H1.ok, 104, 'stamp', Y]], '8,66,62'],
  [52, 68, [['e1', 52.6, 88, 'rise'], ['e2', H1.env, 112, 'stamp', Y]], '34,34,74'], [68, 84, [['f1', 68.4, 76, 'rise'], ['f2', H1.note, 98, 'slam', Y], ['f3', H1.send, 98, 'stamp', Y]], '20,70,92'],
].map(([a, z, ls, rgb]) => ({ a, z, rgb, it: ls.map(([key, at, size, kind, color]) => ({ text: L.cap[key], at: b(at), out: b(z) - 0.1, y: 400, size, kind, color })) }));
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const cx = cv.getContext('2d');
window.seek = (t) => {
  t = Math.min(t, b(END) - 1e-4); render3d(t); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.drawImage(gl, 0, 0); const n = t / B, g = CAP.find((q) => n < q.z);
  const gr = cx.createLinearGradient(0, 0, 0, 800); gr.addColorStop(0, `rgba(${g.rgb},0.86)`); gr.addColorStop(0.6, `rgba(${g.rgb},0.62)`); gr.addColorStop(1, `rgba(${g.rgb},0)`); cx.fillStyle = gr; cx.fillRect(0, 0, W, 800);
  if (!g.laid) { KINE.layout(cx, g.it); g.laid = true; } KINE.draw(cx, t, W, H, g.it); KINE.cut(cx, t - b(g.a), W, H, {}); KINE.guides(cx, W, H);
};
window.CARE_SOUND = (s) => {
  const p = (n, at, o) => s.play(n, b(at), o);
  p('tick', 0.6, { gain: 1 }); p('stamp', 4, { gain: 0.7 }); p('whoosh', 3.7, { dur: 0.4, gain: 0.7 }); p('sparkle', 4.2, { n: 6, gain: 0.5 }); p('whoosh', 11.8, { dur: 0.4 });
  for (const x of H1.chip.slice(0, 2)) p('pop', x, { f: 640, gain: 0.7 }); p('success', H1.chip[2], { gain: 0.6 }); p('whoosh', 23.8, { dur: 0.4 });
  for (const x of H1.ask) { p('buzz', x, { dur: 0.35, gain: 0.7 }); p('ding', x, { f: 'A5', gain: 0.8 }); } for (const x of [c0 + 1.68, c0 + 3.36]) p('paper', inv(x), { dur: 0.25, gain: 0.8 });
  p('click', H1.press, { gain: 1.4 }); p('tock', H1.press, { gain: 0.8 }); p('success', H1.ok, { f: 'E6', gain: 0.9 }); p('sparkle', H1.ok + 0.3, { n: 7, gain: 0.6 });
  p('impact', H1.dead, { gain: 0.7 }); p('glitch', H1.dead + 0.1, { gain: 0.7 }); for (const x of H1.days) p('paper', x, { dur: 0.16, gain: 0.8 }); p('swish', H1.env, { dur: 0.5, gain: 0.8 }); p('ding', H1.mail, { f: 'E6', gain: 0.9 });
  p('whoosh', 67.8, { dur: 0.4 }); p('paper', H1.note, { dur: 0.35, gain: 0.8 }); p('stamp', H1.send, { gain: 0.5 }); for (const i of [0, 1, 2]) { p('swish', H1.send + i * 0.35, { dur: 0.4, gain: 0.6 }); p('ding', H1.got[i], { f: ['C6', 'E6', 'G6'][i], gain: 0.7 }); } p('success', H1.come, { gain: 0.7 });
};
window.DURATION = b(END);
