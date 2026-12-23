// "나를 위한 안부" 소개 3D — 글자는 넣지 않는다(앱이 label 자리에 번역문을 쓴다). 시간표는 앱 SelfCareShowPainter.scenes 와 같다.
import * as T from './kit.js';
const { THREE, M, mesh, group, box, ball, cap, cyl, slab, svg, heart, tube, check, canvasTex, label, LABELS, cl, mix, out, io, back, k, C } = T;

const LEN = [7, 7.2, 7.2, 5.3, 6.2, 8], LEAD = [0.5, 1.3, 1.7, 1, 1.1, 1.7];
const S = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = LEN.reduce((a, b) => a + b, 0), W = 1080, H = 1920, SW = 335, SH = 335 * 1920 / 1080;
const FV = (f) => (2 * Math.atan(Math.tan((f * Math.PI) / 360) * (SH / 500)) * 180) / Math.PI, SHIFT = 150; // 세로가 길어진 만큼 화각을 넓혀 가로 구도를 지키고, 내용은 자막 자리만큼 내린다
let MOD = (v) => v; // 영상 시각에 맞춘 카메라 더하기(크래시 줌·궤도)
export const setMod = (f) => { MOD = f; };
const [, a1, b2, c3, d4, e5] = S;
const TEAL = '#0a7d70', INDIGO = '#4355b9', RED = '#e4606d', INK = '#232838';
const v3 = (a) => new THREE.Vector3(...a);

// 카메라 길: [시각, 위치, 조준점, 화각] 사이를 부드럽게
function rail(keys) {
  return (t) => {
    let i = keys.findIndex((x) => x[0] > t); if (i < 0) i = keys.length; i = Math.min(Math.max(i, 1), keys.length - 1);
    const p = keys[i - 1], q = keys[i], u = cl((t - p[0]) / (q[0] - p[0])), e = u * u * u * (u * (u * 6 - 15) + 10);
    return MOD({ pos: v3(p[1]).lerp(v3(q[1]), e), aim: v3(p[2]).lerp(v3(q[2]), e), fov: FV(mix(p[3], q[3], e)) });
  };
}
// 화면에 붙어 다니는 표(카메라 앞). 자리는 앱 그림 좌표(335×500)
class Rig {
  constructor(scene) { this.g = group(scene); this.items = []; }
  add() { const o = group(this.g); this.items.push(o); return o; }
  place(o, x, y, s, cam, ry = 0, rx = 0) { 
    const D = 5, u = (2 * D * Math.tan((cam.fov * Math.PI) / 360)) / SH;
    o.position.set((x - SW / 2) * u, (SH / 2 - y) * u, -D); o.scale.setScalar(Math.max(1e-4, u * 75 * s)); o.rotation.set(rx, ry, 0); o.visible = s > 0.01;
  }
  seal() { this.g.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = false; }); }
}
const UIB = new THREE.MeshStandardMaterial({ color: '#08786c', roughness: 0.55, emissive: '#08786c', emissiveIntensity: 0 }), UIR = new THREE.MeshStandardMaterial({ color: '#e4606d', roughness: 0.55, emissive: '#e4606d', emissiveIntensity: 0 });
const UI = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.05 });
function chip(rig, name, { feet, off }) {
  const o = rig.add(), col = off ? '#8a8f8d' : INDIGO;
  mesh(slab(152 / 75, 44 / 75, 0.13, 0.3, 0.04), UI, 0, 0, 0, o);
  const ic = group(o, -57 / 75, 0, 0.0);
  if (feet) for (const [x, y] of [[-0.07, -0.02], [0.075, 0.05]]) { mesh(ball(0.055), col, x, y + 0.03, 0.01, ic).scale.set(1, 1.55, 0.5); mesh(ball(0.042), col, x, y - 0.115, 0.01, ic).scale.set(1, 0.9, 0.5); }
  else { mesh(slab(0.23, 0.35, 0.05, 0.05, 0.012), col, 0, 0, 0.045, ic); mesh(slab(0.16, 0.21, 0.02, 0.015, 0.004), '#ffffff', 0, 0.02, 0.055, ic); }
  let ok;
  if (!off) { ok = group(o, 57 / 75, 0, 0.02); mesh(slab(0.31, 0.31, 0.06, 0.155, 0.02), TEAL, 0, 0, 0.03, ok); check(ok, 0.27, '#ffffff', -0.005, 0.0, 0.045, 0.12); }
  const w = (off ? 106 : 82) / 75;
  return { o, ok, l: label(name, o, -41 / 75 + w / 2, 0, 0.005, w, 0.4) };
}
function lights(scene, r) {
  const mk = (size, near = 1, far = 60) => { const l = new THREE.DirectionalLight('#fff', 1); l.castShadow = true; l.shadow.mapSize.set(size, size); Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near, far }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; l.shadow.radius = 2; scene.add(l, l.target); return l; };
  const amb = new THREE.AmbientLight('#fff', 0.3); scene.add(amb); return { sun: mk(2048), sky: mk(1024), amb };
}

// ───────────────────────── 0·1 공원 ─────────────────────────
function park() {
  const scene = new THREE.Scene(), sky = T.skyQuad(scene), L = lights(scene, 8.5), rig = new Rig(scene), cam = new THREE.PerspectiveCamera(32, SW / SH, 0.1, 200);
  scene.fog = new THREE.Fog('#fdeccb', 16, 46);
  mesh(new THREE.CircleGeometry(90, 64), '#94cf8f', 0, 0, 0, scene).rotation.x = -Math.PI / 2;
  const path = mesh(box(90, 0.05, 1.7, 0.02), '#f2dfb4', 20, 0.0, 0.35, scene); path.castShadow = false;
  for (let i = 0; i < 34; i++) for (const z of [-0.58, 1.28]) mesh(box(0.55, 0.1, 0.16, 0.05), i % 2 ? '#e6d2a4' : '#ecdab0', -9 + i * 1.05 + (z > 0 ? 0.4 : 0), 0.035, z, scene);
  for (const [x, z, s, c] of [[-16, -24, 9, '#a9dba4'], [-2, -27, 11, '#b6e0ad'], [13, -25, 9, '#a4d8a2'], [27, -28, 12, '#b6e0ad'], [42, -26, 10, '#a9dba4']]) mesh(ball(1), c, x, -s * 0.35, z, scene).scale.set(s * 1.5, s * 0.72, s * 0.6);
  const greens = ['#6cba7c', '#58a76c', '#8bcb86', '#4f9d6b'];
  for (let i = 0; i < 26; i++) T.tree(scene, -9 + i * 1.75 + Math.sin(i * 7.3) * 0.5, -3.6 - ((i * 37) % 5) * 0.75, 1.15 + ((i * 13) % 5) * 0.12, greens[i % 4], i % 3 !== 1);
  for (let i = 0; i < 60; i++) T.flower(scene, -5 + i * 0.52 + Math.sin(i * 3.1) * 0.2, (i % 2 ? 1.75 : -1.05) + ((i * 29) % 7) * (i % 2 ? 0.13 : -0.13), ['#ffffff', '#f7a9a8', '#ffd98a', '#c3b6f2'][i % 4]);
  for (let i = 0; i < 9; i++) T.cloud(scene, -9 + i * 5.2, 8.6 + (i % 3) * 1.1, -17 - (i % 2) * 3, 1.25);
  const hs = [[6.5, -3.0, 1.0, { wall: '#fff1dc', roof: '#ee9a8d', doorColor: '#8a5a44' }], [12, -3.4, 1.08, { wall: '#f2effc', roof: '#8e9be0', doorColor: '#6c4a3a' }], [17.5, -3.0, 1, { wall: '#fdf0de', roof: '#efb765', doorColor: '#8a5a44' }]];
  for (const [x, z, s, c] of hs) T.house(scene, x, z, s, 0.12, c);
  // 표지판
  const sign = group(scene, 0, 0, -1.25), wood = '#b98a5e';
  for (const x of [-1.55, 1.55]) { mesh(cyl(0.085, 0.1, 5.4), wood, x, 2.7, -0.28, sign); mesh(ball(0.13), '#caa077', x, 5.42, -0.28, sign); }
  const boards = [0, 1, 2, 3].map((i) => {
    const y = 4.92 - i * 0.9, piv = group(sign, 0, y, 0);
    mesh(slab(4.0, 0.8, 0.16, 0.24, 0.05), M('#fffdf8', { roughness: 0.7, emissive: '#fff8ea', emissiveIntensity: 0.1 }), 0, -0.4, 0, piv);
    const ok = group(piv, -1.62, -0.4, 0.02); mesh(slab(0.38, 0.38, 0.08, 0.19, 0.025), TEAL, 0, 0, 0.04, ok); check(ok, 0.34, '#ffffff', -0.005, 0, 0.055, 0.12);
    return { piv, ok, l: label('who_' + (i + 1), piv, 0.24, -0.4, 0.005, 3.2, 0.74) };
  });
  const p = [
    T.person(scene, { coat: '#ee8b80', pants: '#55608f', hair: '#4a3226', style: 'bob' }),
    T.person(scene, { coat: '#2ba693', pants: '#3f4c86', hair: '#3a2c28', style: 'short' }),
    T.person(scene, { coat: '#8492dc', pants: '#7c6a5c', hair: '#dedbd6', style: 'bun', glasses: true }),
  ];
  const ph = chip(rig, 'chip_phone', {}), st = chip(rig, 'chip_steps', { feet: true });
  const today = rig.add(); mesh(slab(176 / 75, 50 / 75, 0.14, 0.33, 0.045), M(TEAL, { roughness: 0.55 }), 0, 0, 0, today);
  const tk = group(today, -62 / 75, 0, 0.02); mesh(slab(0.36, 0.36, 0.06, 0.18, 0.02), '#ffffff', 0, 0, 0.03, tk); check(tk, 0.32, TEAL, 0, 0, 0.045, 0.12);
  const tl = label('chip_today', today, 15 / 75, 0, 0.005, 116 / 75, 0.5); rig.seal();

  const r0 = a1 + LEAD[1], walkFrom = r0 + 1.75;
  const X = (t) => { const m = Math.max(0, t - walkFrom); return 1.32 * (m < 0.5 ? m * m : m - 0.25); };
  const camAt = (t) => {
    const x = X(t);
    return rail([
      [0, [-5.6, 1.0, 7.2], [-0.3, 1.7, 0], 34], [1.35, [-0.7, 2.75, 11.4], [0, 2.84, -0.6], 32], [6.6, [0.75, 2.75, 11.1], [0, 2.84, -0.6], 32],
      [a1 + 1.0, [1.9, 1.55, 5.1], [0.12, 1.42, 0.35], 36], [walkFrom, [2.3, 1.6, 5.2], [0.12, 1.42, 0.35], 36],
      [walkFrom + 1.5, [x + 3.6, 2.1, 6.6], [x + 0.25, 1.82, 0], 36], [S[2] - 0.6, [x + 1.2, 1.9, 6.9], [x + 0.2, 1.82, 0], 36], [S[2] + 0.4, [x + 3.4, 2.6, 8.4], [x + 3.4, 2.1, 0], 38],
    ])(t);
  };
  return { scene, cam, L, rig, span: [0, b2], focus: (t) => [X(t), 2, 0], update(t) {
    sky(C('#a8dcf4', '#a8dcf4', 0), C('#ffeccb', '#ffeccb', 0)); scene.fog.color.set('#fdeccb');
    UI.emissiveIntensity = 0.05; const sink = k(t, a1 - 0.3, 0.75, io); sign.position.y = -6.6 * sink; sign.visible = sink < 1;
    boards.forEach((b, i) => { const at = 0.95 + i * 0.72, q = k(t, at, 0.55, back); b.piv.rotation.x = -1.62 * (1 - q); b.piv.visible = t > at - 0.02; b.l.o = cl((t - at - 0.12) * 6) * (1 - cl(sink * 6)); b.ok.scale.setScalar(Math.max(1e-3, k(t, at + 0.3, 0.35, back))); });
    const drop = (i) => k(t, 0.1 + i * 0.13, 0.55, back);
    const go = k(t, walkFrom, 0.5, io), turn = k(t, a1 - 0.35, 0.8, io);
    [[-1.16, 0.75], [0, 0.95], [1.16, 0.75]].forEach(([x, z], i) => {
      const q = drop(i), one = p[i]; one.walk(0, 0); one.root.scale.setScalar(Math.max(1e-3, (i === 1 ? 1 : 0.97) * q)); one.root.position.set(x, 0, z); one.root.rotation.y = -x * 0.16;
      one.body.position.y = Math.sin(t * 2.4 + i * 1.7) * 0.008; one.head.rotation.z = Math.sin(t * 1.5 + i * 2) * 0.05;
      if (i === 0) one.wave(k(t, 0.7, 0.4, io) * (1 - k(t, 2.6, 0.4, io)), 0.3 * Math.sin(t * 9));
    });
    const by = k(t, a1 - 0.45, 0.9, io); [0, 2].forEach((i) => { const one = p[i], w = by > 0 && by < 1 ? 1 : 0; if (w) one.walk(t * 9, 0.7); one.root.position.z = mix(0.75, -1.35, by); one.root.position.x = (i ? 1 : -1) * mix(1.16, i ? 2.5 : 1.5, by); one.root.rotation.y = mix(one.root.rotation.y, i ? -0.5 : 0.5, by); if (by === 1) one.wave(k(t, walkFrom - 0.2, 0.4, io), 0.25 * Math.sin(t * 9 + i)); else if (i) one.wave(0, 0); });
    const me = p[1]; me.walk(Math.max(0, t - walkFrom) * 6.4, go); me.hold(k(t, a1 + 0.35, 0.45, io) * (1 - k(t, walkFrom - 0.1, 0.4, io)));
    me.root.position.x = X(t); me.root.position.z = mix(0.95, 0.4, turn); me.root.rotation.y = mix(0, mix(0.75, Math.PI / 2, go), turn);
    const r = t - r0;
    rig.place(ph.o, 101, 226, 0.84 * k(r, 0.2, 0.4, back), cam, 0.13); ph.l.o = cl((r - 0.25) * 6); ph.ok.scale.setScalar(Math.max(1e-3, k(r, 1, 0.3, back)));
    rig.place(st.o, 234, 226, 0.84 * k(r, 1.9, 0.4, back), cam, -0.13); st.l.o = cl((r - 1.95) * 6); st.ok.scale.setScalar(Math.max(1e-3, k(r, 3.5, 0.3, back)));
    rig.place(today, 167.5, 272, k(r, 3.9, 0.5, back), cam, 0, 0); tl.o = cl((r - 3.95) * 6);
    return { ...camAt(t), sun: [-5, 8, 7], sunI: 3.1, sunC: '#fff0d8', skyI: 2.0, skyC: '#e6f0ff', amb: 0.95, soft: 0.05, lens: 0.035 };
  } };
}

// ───────────────────────── 2·3·4 집 안 ─────────────────────────
function room() {
  const scene = new THREE.Scene(), sky = T.skyQuad(scene), L = lights(scene, 10), rig = new Rig(scene), cam = new THREE.PerspectiveCamera(34, SW / SH, 0.1, 200);
  mesh(new THREE.CircleGeometry(90, 64), '#94cf8f', 0, -0.12, 0, scene).rotation.x = -Math.PI / 2;
  const cx = 1.2, x0 = -3, x1 = 5.4, wallH = 5.6, zb = -1.7, zf = 2.3;
  for (const [x, z, s, c, o] of [[-5.2, 0, 2.3, '#6cba7c', true], [7.7, -0.5, 2.5, '#58a76c', true], [-6.8, -4, 2.8, '#8bcb86', false], [9.6, -4, 2.8, '#6cba7c', false]]) T.tree(scene, x, z, s, c, o);
  // 뒷벽(창 자리를 비운다)
  const win = { x: 1.42, y: 4.05, w: 1.75, h: 1.7 }, sh = new THREE.Shape(); sh.moveTo(x0, 0); sh.lineTo(x1, 0); sh.lineTo(x1, wallH); sh.lineTo(x0, wallH); sh.closePath();
  const hole = new THREE.Path(), hx = win.x - win.w / 2, hy = win.y - win.h / 2; hole.moveTo(hx, hy); hole.lineTo(hx, hy + win.h); hole.lineTo(hx + win.w, hy + win.h); hole.lineTo(hx + win.w, hy); hole.closePath(); sh.holes.push(hole);
  const wg = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }); mesh(wg, '#fbe3c4', 0, 0, zb - 0.2, scene);
  mesh(box(x1 - x0, 1.0, 0.08, 0.03), '#f6efe0', cx, 0.5, zb + 0.02, scene); mesh(box(x1 - x0, 0.09, 0.14, 0.03), '#fffaf0', cx, 1.02, zb + 0.05, scene);
  for (const x of [x0 - 0.08, x1 + 0.08]) mesh(box(0.2, wallH, zf - zb + 0.2, 0.04), '#f8d9b6', x, wallH / 2, (zf + zb) / 2 - 0.1, scene);
  for (let i = 0; i < 8; i++) mesh(box(x1 - x0, 0.14, 0.495, 0.02), i % 2 ? '#d9a878' : '#d3a070', cx, -0.07, zb + 0.25 + i * 0.5, scene);
  // 창밖
  const wsky = new THREE.MeshBasicMaterial({ color: '#a9dcf3' }); const wp = mesh(new THREE.PlaneGeometry(3, 3), wsky, win.x, win.y, zb - 1.1, scene); wp.castShadow = wp.receiveShadow = false;
  const sunM = new THREE.MeshBasicMaterial({ color: '#ffd65c' }), sunB = mesh(ball(0.23), sunM, 0, 0, 0, scene), moonB = mesh(ball(0.19), new THREE.MeshBasicMaterial({ color: '#fff6d8' }), 0, 0, 0, scene); sunB.castShadow = moonB.castShadow = false;
  const stars = group(scene, win.x, win.y, zb - 1.0), starM = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true });
  for (const [x, y, r] of [[-0.62, 0.55, 0.026], [-0.25, 0.72, 0.02], [0.55, 0.62, 0.028], [0.2, 0.25, 0.018], [-0.5, 0.1, 0.02], [0.7, 0.12, 0.02]]) mesh(ball(r), starM, x, y, 0, stars).castShadow = false;
  const hillM = new THREE.MeshBasicMaterial({ color: '#86c48d' }); for (const [x, s] of [[-0.5, 0.95], [0.65, 1.1]]) { const h = mesh(ball(s), hillM, win.x + x, win.y - 1.45, zb - 0.75, scene); h.scale.z = 0.2; h.castShadow = false; }
  const fr = '#fffdf6'; for (const s of [-1, 1]) { mesh(box(0.13, win.h + 0.26, 0.16, 0.03), fr, win.x + s * (win.w / 2 + 0.03), win.y, zb + 0.04, scene); mesh(box(win.w + 0.3, 0.13, 0.16, 0.03), fr, win.x, win.y + s * (win.h / 2 + 0.03), zb + 0.04, scene); }
  mesh(box(win.w + 0.5, 0.1, 0.36, 0.04), fr, win.x, hy - 0.08, zb + 0.16, scene);
  for (const s of [-1, 1]) { // 커튼
    const g = group(scene, win.x + s * (win.w / 2 + 0.18), win.y + win.h / 2 + 0.18, zb + 0.2); for (let i = 0; i < 4; i++) mesh(cap(0.075, 1.95), '#f3a99b', s * (i * 0.1 - 0.15), -1.05, (i % 2) * 0.05, g);
  }
  const rod = mesh(cyl(0.035, 0.035, win.w + 1.1), '#b98a5e', win.x, win.y + win.h / 2 + 0.24, zb + 0.24, scene); rod.rotation.z = Math.PI / 2; for (const s of [-1, 1]) mesh(ball(0.075), '#b98a5e', win.x + s * (win.w / 2 + 0.56), win.y + win.h / 2 + 0.24, zb + 0.24, scene);
  // 선반
  mesh(box(1.9, 0.1, 0.42, 0.03), '#c9976a', 4.05, 3.62, zb + 0.24, scene);
  [['#e98a80', 0.55], ['#8492dc', 0.68], ['#f0be6a', 0.5], ['#2ba693', 0.62]].forEach(([c, h], i) => mesh(box(0.15, h, 0.3, 0.02), c, 3.35 + i * 0.17, 3.67 + h / 2, zb + 0.24, scene));
  mesh(cyl(0.17, 0.13, 0.26), '#fffaf0', 4.62, 3.8, zb + 0.26, scene); for (let i = 0; i < 7; i++) { const l = mesh(ball(0.14), i % 2 ? '#69b57b' : '#7fc48a', 4.62 + Math.sin(i * 0.9) * 0.14, 4.06 + (i % 3) * 0.1, zb + 0.26 + Math.cos(i * 0.9) * 0.12, scene); l.scale.set(0.6, 1.1, 0.6); }
  // 책상
  const dy = 1.35; mesh(box(8.0, 0.2, 2.1, 0.07), '#c98f5f', cx, dy - 0.1, 0.45, scene); mesh(box(7.7, 0.32, 0.1, 0.03), '#b97f50', cx, dy - 0.34, 1.35, scene);
  for (const x of [x0 + 0.5, x1 - 0.5]) for (const z of [-0.35, 1.25]) mesh(box(0.2, dy, 0.2, 0.05), '#b97f50', x, dy / 2, z, scene);
  for (let i = 0; i < 3; i++) { mesh(box(1.5, 0.3, 0.06, 0.03), '#d69c6b', cx - 2.3 + i * 2.3, dy - 0.34, 1.41, scene); mesh(ball(0.05), '#fff1d6', cx - 2.3 + i * 2.3, dy - 0.34, 1.47, scene); }
  // 등
  const lamp = group(scene, -2.05, dy, -0.35); mesh(cyl(0.3, 0.34, 0.08), '#fffaf0', 0, 0.04, 0, lamp); mesh(cyl(0.035, 0.035, 1.25), '#d9b98b', 0, 0.65, 0, lamp);
  const shadeM = new THREE.MeshStandardMaterial({ color: '#ffe3b0', roughness: 0.9, emissive: '#ffb85c', emissiveIntensity: 0, side: THREE.DoubleSide }); mesh(new THREE.CylinderGeometry(0.27, 0.46, 0.58, 40, 1, true), shadeM, 0, 1.45, 0, lamp).castShadow = false;
  const bulb = new THREE.PointLight('#ffb765', 0, 9, 1.6); bulb.position.set(-2.05, dy + 1.4, 0.05); scene.add(bulb);
  const mug = group(scene, 1.42, dy, 0.62); mesh(cyl(0.17, 0.15, 0.36), '#f0a08f', 0, 0.18, 0, mug); const mh = mesh(new THREE.TorusGeometry(0.1, 0.03, 12, 30), '#f0a08f', 0.2, 0.19, 0, mug); void mh; mesh(cyl(0.145, 0.145, 0.01), '#7a4e3a', 0, 0.358, 0, mug);
  // 달력
  const cal = group(scene, -1.46, 4.28, zb + 0.14), headM = new THREE.MeshStandardMaterial({ color: RED, roughness: 0.75 });
  mesh(slab(1.66, 1.92, 0.12, 0.13), '#ece4d6', 0, -0.12, -0.02, cal); mesh(slab(1.66, 0.46, 0.14, 0.13, 0.035), headM, 0, 0.62, 0.1, cal);
  for (const x of [-0.46, 0.46]) { const g = mesh(new THREE.TorusGeometry(0.1, 0.026, 12, 30), '#5a6490', x, 0.86, 0.06, cal); g.rotation.y = Math.PI / 2; }
  const headNo = label('cal_no', cal, 0, 0.62, 0.106, 1.5, 0.36), headOk = label('cal_ok', cal, 0, 0.62, 0.106, 1.5, 0.36);
  const c0 = b2 + LEAD[2] + 0.1, okAt = c3 + LEAD[3] + 1.75, again = d4 + 0.55, r4 = d4 + LEAD[4];
  const when = [[0, -99], [1, c0], [2, c0 + 1.68], [3, c0 + 3.36], ['ok', okAt], [1, again], [2, r4 + 0.38], [3, r4 + 0.76], [4, r4 + 1.14], [5, r4 + 1.52]];
  const pages = when.map(([n, at], i) => {
    const piv = group(cal, 0, 0.37, 0.05 + (when.length - i) * 0.006); mesh(slab(1.6, 1.38, 0.02, 0.09, 0.006), '#fffefb', 0, -0.7, 0, piv);
    if (n === 'ok') check(piv, 1.05, TEAL, -0.02, -0.68, 0.06, 0.1); if (n === 0) heart(piv, 0.5, '#f3b1ac', 0, -0.68, 0.03);
    return { piv, at, off: when[i + 1]?.[1] ?? 999, l: typeof n === 'number' && n ? label('day_' + n + (i > 4 ? 'b' : ''), piv, -0.13, -0.68, 0.004, 1.18, 1.0) : null };
  });
  // 휴대폰
  const phone = group(scene, 0, dy + 0.1, 0.35); mesh(box(0.95, 0.12, 0.62, 0.05), '#e7c598', 0, -0.04, 0, phone);
  const pb = group(phone, 0, 0.02, 0); mesh(slab(1.4, 2.72, 0.17, 0.21, 0.05), M(INK, { roughness: 0.38 }), 0, 1.36, 0.085, pb);
  const grad = (a, b, fn) => canvasTex(620, 1240, (g, w, h) => { const q = g.createLinearGradient(0, 0, w * 0.5, h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, w, h); fn && fn(g, w, h); });
  const scrGeo = (() => { const s = new THREE.Shape(), w = 0.63, h = 1.29, r = 0.15; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); const g = new THREE.ShapeGeometry(s, 16), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + w) / (2 * w), (p.getY(i) + h) / (2 * h)); return g; })();
  const screen = (tex, z) => { const m = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: tex, emissiveIntensity: 0.95, roughness: 0.3, transparent: true }); const o = mesh(scrGeo, m, 0, 1.36, 0.0885 + z, pb); o.castShadow = false; return m; };
  const blobs = (g, w, h) => { g.fillStyle = 'rgba(255,255,255,.10)'; for (const [x, y, r] of [[0.85, 0.16, 0.42], [0.1, 0.72, 0.5], [0.8, 0.95, 0.36]]) { g.beginPath(); g.arc(x * w, y * h, r * w, 0, 7); g.fill(); } };
  const sNorm = screen(grad('#5b6ee0', '#a08cf5', blobs), 0), sOk = screen(grad('#0f9484', '#58c9ae', blobs), 0.002);
  const sDead = screen(grad('#2b3042', '#1c202d', (g, w, h) => {
    g.strokeStyle = 'rgba(200,210,235,.75)'; g.lineWidth = 5; g.lineJoin = 'round'; const o = [w * 0.62, h * 0.3];
    for (const pts of [[[0.8, 0.2], [0.78, 0.1], [0.9, 0]], [[0.84, 0.34], [1, 0.31]], [[0.7, 0.45], [0.82, 0.58], [0.76, 0.72], [0.9, 0.88]], [[0.45, 0.4], [0.3, 0.38], [0.14, 0.5], [0, 0.48]], [[0.5, 0.22], [0.34, 0.16], [0.3, 0.04]], [[0.56, 0.42], [0.42, 0.56], [0.46, 0.66]]]) { g.beginPath(); g.moveTo(...o); for (const [x, y] of pts) g.lineTo(x * w, y * h); g.stroke(); }
    g.lineWidth = 3; g.beginPath(); for (const [i, r] of [[0, 0.1], [1.2, 0.13], [2.3, 0.09], [3.5, 0.13], [4.8, 0.1], [6.28, 0.1]]) g.lineTo(o[0] + Math.cos(i) * r * w, o[1] + Math.sin(i) * r * w); g.stroke();
  }), 0.004);
  mesh(slab(0.36, 0.09, 0.02, 0.045, 0.004), '#11141d', 0, 2.52, 0.098, pb).castShadow = false;
  const batt = group(pb, 0, 1.0, 0.1), bm = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#e9edf8', emissiveIntensity: 0.9 }); for (const [w, h, x, y] of [[0.52, 0.035, 0, 0.13], [0.52, 0.035, 0, -0.13], [0.035, 0.29, -0.25, 0], [0.035, 0.29, 0.25, 0], [0.045, 0.12, 0.3, 0]]) mesh(box(w, h, 0.02, 0.008), bm, x, y, 0, batt).castShadow = false;
  const low = mesh(box(0.09, 0.18, 0.02, 0.01), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff6a55', emissiveIntensity: 1.2 }), -0.17, 0, 0.004, batt); low.castShadow = false;
  const bigOk = check(pb, 1.0, '#ffffff', -0.02, 1.42, 0.14, 0.1), waves = [-1, 1].flatMap((s) => [0, 1].map((i) => tube([[s * (0.88 + i * 0.19), 1.0 - i * 0.1, 0.1], [s * (0.96 + i * 0.22), 1.4, 0.1], [s * (0.88 + i * 0.19), 1.8 + i * 0.1, 0.1]], 0.035, INDIGO, pb)));
  // 알림 카드
  const card = group(scene), P = 78, wm = UI; let sheet = mesh(slab(256 / P, 1, 0.14, 0.27, 0.045), wm, 0, 0, 0, card);
  const icB = new THREE.MeshStandardMaterial({ color: '#d5ece6', roughness: 0.6, emissive: '#d5ece6', emissiveIntensity: 0 }); mesh(slab(46 / P, 46 / P, 0.06, 0.17, 0.02), icB, -93 / P, 0, 0.03, card); heart(card, 0.36, RED, -93 / P, 0.01, 0.06).material = UIR;
  const lApp = label('app', card, 30 / P, 11 / P, 0.006, 176 / P, 18 / P, P), lAsk = [1, 2, 3].map((n) => label('ask_' + n, card, 30 / P, -9 / P, 0.006, 176 / P, 26 / P, P));
  const btn = group(card, 0, -61 / P, 0.05); mesh(slab(226 / P, 48 / P, 0.13, 0.19, 0.045), UIB, 0, 0, 0.05, btn); const lBtn = label('ok_btn', btn, -10 / P, 0, 0.056, 150 / P, 36 / P, P);
  const ringM = new THREE.MeshBasicMaterial({ color: '#19a893', transparent: true }), ring = mesh(new THREE.TorusGeometry(1, 0.07, 12, 64), ringM, 0, 0, 0, scene); ring.castShadow = false;
  // 손
  const hand = group(scene), hg = group(hand), sk = new THREE.MeshStandardMaterial({ color: '#f3c39c', roughness: 0.75, emissive: '#e8a878', emissiveIntensity: 0 });
  mesh(cap(0.155, 0.62), sk, 0, -0.42, 0, hg); mesh(cap(0.165, 0.35), sk, 0, -0.95, -0.01, hg); const nail = mesh(ball(0.1), M('#fbdcc8', { roughness: 0.45 }), 0, -0.1, 0.105, hg); nail.scale.set(0.95, 1.25, 0.55);
  mesh(box(0.92, 1.0, 0.5, 0.23), sk, 0.26, -1.55, -0.03, hg); for (const [x, y] of [[0.27, -1.0], [0.5, -1.08], [0.7, -1.2]]) { mesh(ball(0.165), sk, x, y, 0.06, hg); mesh(cap(0.14, 0.2), sk, x, y + 0.02, -0.16, hg); }
  const th = mesh(cap(0.15, 0.5), sk, -0.3, -1.42, -0.12, hg); th.rotation.z = 0.55; mesh(cyl(0.34, 0.38, 0.7), sk, 0.26, -2.2, -0.03, hg).scale.z = 0.8;
  mesh(cyl(0.48, 0.52, 0.34), '#fffaf0', 0.26, -2.5, -0.03, hg).scale.z = 0.85; mesh(cyl(0.52, 0.62, 2.4), '#2ba693', 0.26, -3.8, -0.03, hg).scale.z = 0.85;
  hg.rotation.set(-0.62, 0, 0.42);
  const hearts = [0, 1, 2, 3, 4, 5, 6].map((i) => heart(scene, 0.42 + (i % 3) * 0.12, [RED, '#f2a65a', '#2ba693'][i % 3], 0, 0, 0));
  // 노트북
  const lap = group(scene, 3.55, dy, 0.55); mesh(box(2.96, 0.13, 1.6, 0.06), '#c9cfdf', 0, 0.07, 0, lap); mesh(box(2.6, 0.02, 0.75, 0.01), '#8f97ae', 0, 0.14, -0.2, lap);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 11; c++) mesh(box(0.2, 0.03, 0.19, 0.012), '#eef1f8', -1.15 + c * 0.23, 0.155, -0.44 + r * 0.24, lap); mesh(box(0.85, 0.012, 0.38, 0.005), '#b3bacd', 0, 0.138, 0.5, lap);
  const lid = group(lap, 0, 0.14, -0.76); mesh(slab(2.96, 1.98, 0.1, 0.12, 0.03), '#3b4258', 0, 1.0, 0, lid);
  const scr = mesh(new THREE.PlaneGeometry(2.76, 1.78), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#eef1ff', emissiveIntensity: 0.92, roughness: 0.4 }), 0, 1.0, 0.004, lid); scr.castShadow = false;
  mesh(slab(2.76, 0.36, 0.02, 0.02, 0.004), new THREE.MeshStandardMaterial({ color: INDIGO, emissive: INDIGO, emissiveIntensity: 0.35, roughness: 0.5 }), 0, 1.71, 0.02, lid);
  const lHead = label('mail_head', lid, -0.05, 1.71, 0.024, 2.45, 0.3, 82);
  const mail = group(lid, 0, 0.78, 0.1); mesh(slab(2.36, 1.24, 0.1, 0.13, 0.03), wm, 0, 0, 0, mail); heart(mail, 0.32, RED, -0.88, 0.3, 0.03).material = UIR;
  const lMail = label('mail_ask', mail, 0.24, 0.3, 0.006, 1.72, 0.38, 82); mesh(slab(2.0, 0.46, 0.08, 0.13, 0.03), UIB, 0, -0.26, 0.05, mail); const lMb = label('mail_btn', mail, 0, -0.26, 0.056, 1.8, 0.38, 82);
  const env = T.envelope(scene, 1.0);
  // 인형의 집 앞면과 지붕
  const fz = zf + 0.02, half = (x1 - x0 + 0.36) / 2, wallC = '#fff6e4', facade = [-1, 1].map((s) => {
    const piv = group(scene, s < 0 ? x0 - 0.18 : x1 + 0.18, 0, fz), g = group(piv, (-s * half) / 2, 0, 0.1);
    mesh(box(half - 0.01, wallH, 0.2, 0.03), wallC, 0, wallH / 2, 0, g); mesh(box(half - 0.01, 0.5, 0.26, 0.04), '#dfd2b8', 0, 0.25, 0.01, g);
    if (s > 0) T.door(g, -0.75, 0.05, 0.13, 1.35, 2.6, '#2ba693'); T.windowPane(g, s < 0 ? -0.95 : 1.05, 3.4, 0.12, 1.15, 1.25); if (s < 0) T.windowPane(g, 0.95, 3.4, 0.12, 1.15, 1.25);
    for (let i = 0; i < 5; i++) if (s < 0) mesh(ball(0.32), i % 2 ? '#7fbf7d' : '#93cc8c', -1.5 + i * 0.66, 0.2, 0.35, g); return piv;
  });
  const roof = T.gable(x1 - x0 + 1.0, 2.0, zf - zb + 1.3, '#7fd0c0'); scene.add(roof); const chim = mesh(box(0.7, 1.5, 0.7, 0.06), '#fff6e4', 2.4, 1.6, -0.6, roof); mesh(box(0.86, 0.18, 0.86, 0.05), '#7fd0c0', 0, 0.8, 0, chim);

  const np = chip(rig, 'chip_nophone', { off: true }), ns = chip(rig, 'chip_nosteps', { feet: true, off: true }); rig.seal();
  const railR = rail([
    [b2 - 0.3, [-4.2, 4.6, 31], [cx, 3.1, 0], 34], [b2 + 0.35, [-2.2, 4.6, 28], [cx, 3.3, 0], 34], [b2 + 1.75, [-0.35, 4.0, 13.4], [0, 3.75, 0], 34],
    [c0 + 1.68, [-1.7, 3.7, 12.7], [-0.05, 3.72, 0], 34], [c0 + 3.36, [0.35, 3.8, 12.4], [-0.05, 3.72, 0], 34], [c3 + 0.1, [0.1, 3.9, 12.9], [-0.05, 3.72, 0], 34],
    [c3 + 1.2, [-0.85, 3.5, 12.0], [0.1, 3.5, 0], 34], [c3 + 2.6, [-0.7, 3.5, 11.9], [0.1, 3.5, 0], 34], [c3 + 4.1, [1.6, 4.1, 13.6], [0, 3.8, 0], 34], [d4 + 0.3, [0.2, 4.0, 13.2], [-0.3, 3.75, 0], 34],
    [r4 + 0.3, [-1.3, 3.8, 12.2], [-0.3, 3.72, 0], 34], [r4 + 1.75, [-1.0, 3.8, 12.0], [-0.25, 3.72, 0], 34], [r4 + 3.0, [2.5, 3.7, 11.3], [3.45, 3.35, 0], 34], [e5 - 0.45, [3.25, 3.3, 10.2], [3.5, 3.15, 0], 34], [e5 + 0.5, [2.6, 4.2, 17], [2.2, 3.6, 0], 36],
  ]);
  return { scene, cam, L, rig, span: [b2, e5], focus: () => [cx, 2.5, 0], update(t) {
    const q = t - b2 - LEAD[2], r = t - c3 - LEAD[3], z = t - r4, cyc = 1.68, n = Math.min(2, Math.max(0, Math.floor((q - 0.1) / cyc))), u = q - 0.1 - n * cyc;
    let night = q < 0 ? 0 : n < 2 || u < 1.1 ? k(u, 0.15, 0.5, io) * (1 - (n < 2 ? k(u, 1.4, 0.3, io) : 0)) : 1; if (r > 1.9) night = 1 - k(r, 1.9, 0.9, io);
    let day = cl(r > 0 ? 0.4 : u / cyc);
    if (t > d4) { night = z < 1.9 ? cl(z) * (0.5 - 0.5 * Math.cos((Math.max(0, z) / 1.9) * Math.PI * 8)) * 0.8 : mix(0, 0.7, k(z, 1.9, 0.7, io)); day = cl(((z / 1.9) * 5) % 1); }
    sky(C('#a8dcf4', '#c9c3ec', night), C('#ffeccb', '#ead9ee', night));
    wsky.color.copy(C('#a9dcf3', '#2c3674', night)); hillM.color.copy(C('#86c48d', '#33527a', night)); starM.opacity = night; stars.visible = night > 0.02; sunM.color.copy(C('#ffd65c', '#ff9d5c', night));
    sunB.position.set(win.x - 0.55 + 0.9 * day, win.y + 0.42 - 2.3 * night, zb - 0.95); moonB.position.set(win.x + 0.4, win.y + 0.38 - 2.0 * (1 - night), zb - 0.9);
    shadeM.emissiveIntensity = 0.9 * night; UI.emissiveIntensity = 0.05 + 0.5 * night; sk.emissiveIntensity = 0.3 * night; UIB.emissiveIntensity = UIR.emissiveIntensity = icB.emissiveIntensity = 0.55 * night; bulb.intensity = 9 * night;
    const op = k(t, b2 + 0.25, 1.25, io) * (1 - k(t, e5 - 0.4, 0.9, io)); facade[0].rotation.y = -2.25 * op; facade[1].rotation.y = 2.25 * op;
    const up = k(t, b2 + 0.15, 1.1, (x) => x * x) * (1 - k(t, e5 - 0.45, 0.9, out)); roof.position.set(cx, wallH - 0.02 + 9 * up, (zf + zb) / 2 + 0.1); roof.rotation.z = 0.12 * up; roof.visible = up < 0.995;
    // 달력
    const okq = k(t, okAt, 0.25) * (1 - k(t, again, 0.25)); headM.color.copy(C(RED, '#0a7d70', okq)); headNo.o = cl(1 - okq * 2) * k(t, b2 + 0.9, 0.3); headOk.o = cl(okq * 2 - 1);
    pages.forEach((p) => { const f = k(t, p.off, 0.34, io); p.piv.visible = t > p.at - 0.05 && f < 1; p.piv.rotation.x = -1.75 * f; p.piv.scale.y = Math.max(1e-3, 1 - cl((f - 0.5) * 2)); if (p.l) p.l.o = k(t, p.at + 0.2, 0.12) * (f < 0.5 ? 1 : 0); });
    cal.scale.setScalar(1 + 0.1 * Math.sin(Math.PI * cl((t - okAt) / 0.4)) + 0.09 * Math.sin(Math.PI * cl((z - 1.55) / 0.4)));
    // 휴대폰
    const buzz = q > 0 && u > 0.5 && u < 1.05 && r < 0 ? Math.sin(u * 75) : 0, dead = k(t, d4 + 0.7, 0.3, io), ok = k(r, 1.75, 0.3) * (1 - k(t, d4 + 0.2, 0.3));
    pb.rotation.set(-0.09, 0, buzz * 0.035 - 0.13 * k(t, d4 + 0.62, 0.35, back)); pb.position.y = 0.02 + Math.abs(buzz) * 0.03 + (t > d4 + 0.62 ? 0.03 : 0);
    sNorm.opacity = 1; sOk.opacity = ok; sDead.opacity = dead; batt.visible = dead > 0.5; low.visible = Math.sin(t * 7) > -0.2;
    bigOk.visible = ok > 0.05; bigOk.scale.setScalar(Math.max(1e-3, k(r, 1.9, 0.45, back) * ok)); waves.forEach((w, i) => { w.visible = buzz !== 0 && (i % 2 === 0 || Math.sin(u * 30) > 0); });
    // 알림 카드
    const inn = k(u, 0.45, 0.45, back), leave = n < 2 ? k(u, 1.43, 0.2, io) : 0, done = k(r, 1.78, 0.28, io), sc = q < 0.1 || t > d4 ? 0 : mix(0.2, 1, inn) * (1 - leave) * (1 - done) * (u > 0.44 ? 1 : 0);
    const h = mix(76, 140, k(r, 0.1, 0.35)) / P; sheet.geometry.dispose(); sheet.geometry = slab(256 / P, h, 0.14, 0.27, 0.045); sheet.position.y = 38 / P - h / 2;
    card.visible = sc > 0.01; card.scale.setScalar(Math.max(1e-3, sc)); card.position.set(0, mix(2.6, 3.02, inn) + 0.35 * leave, mix(0.5, 1.75, inn)); card.rotation.set(-0.3 * (1 - inn), 0.06 * Math.sin(t * 1.4), 0);
    const co = card.visible ? cl((sc - 0.55) * 4) : 0; lApp.o = co; lAsk.forEach((l, i) => { l.o = i === n ? co : 0; });
    const rise = k(r, 0.15, 0.4, back), press = Math.sin(Math.PI * cl((r - 1.38) / 0.34)); btn.visible = r > 0.15; btn.scale.setScalar(Math.max(1e-3, rise)); btn.position.z = 0.05 - 0.09 * press; lBtn.o = r > 0.15 ? co * cl((rise - 0.6) * 4) : 0;
    // 손 — 글자를 가리지 않게 단추 오른쪽 끝을 누른다
    const hi = k(r, 0.55, 0.75, io), ha = k(r, 1.95, 0.6, io); hand.visible = hi > 0 && ha < 1; const tip = 1.06; hand.position.set(mix(2.9, tip, hi) + 1.6 * ha, mix(0.2, 3.02 - 61 / P - 0.06, hi) - 3 * ha, mix(3.2, 2.14, hi) - 0.12 * press + 0.8 * ha);
    const rp = cl((r - 1.5) / 0.6); ring.visible = rp > 0 && rp < 1; ring.position.set(tip, 2.25, 1.95); ring.scale.setScalar(0.12 + 0.5 * out(rp)); ringM.opacity = 1 - rp;
    hearts.forEach((m, i) => { const zq = cl((r - 1.95 - i * 0.11) / 2.0); m.visible = zq > 0 && zq < 1; m.position.set(-0.2 + i * 0.4 + Math.sin(zq * 6 + i) * 0.12, 3.0 + 2.35 * out(zq) + (i % 2) * 0.35, 1.1 + (i % 3) * 0.3); m.scale.setScalar(Math.max(1e-3, Math.min(1, zq * 8, (1 - zq) * 4))); m.rotation.y = Math.sin(t * 3 + i) * 0.6; });
    // 노트북
    const lo = k(z, 1.5, 0.95, io); lid.rotation.x = mix(1.545, -0.2, lo); lHead.o = cl((lo - 0.8) * 6); const mq = k(z, 3.2, 0.45, back); mail.visible = z > 3.2; mail.scale.setScalar(Math.max(1e-3, mix(0.3, 1, mq))); mail.position.z = 0.1 + 0.16 * mq; lMail.o = lMb.o = cl((z - 3.35) * 6);
    const ef = k(z, 1.95, 1.2, io), A = [win.x, win.y, zb - 0.3], B = [1.7, 1.9, 4.2], D = [3.5, 2.3, 0.4], at = (i) => (1 - ef) ** 2 * A[i] + 2 * ef * (1 - ef) * B[i] + ef * ef * D[i];
    env.visible = z > 1.95 && z < 3.32; env.position.set(at(0), at(1), at(2)); env.scale.setScalar(Math.max(1e-3, 1.05 * mix(0.45, 1, cl(ef * 2)) * (1 - k(z, 3.08, 0.24, io)))); env.rotation.set(Math.sin(ef * 5) * 0.25, -1.1 + 1.1 * ef + Math.sin(ef * 9) * 0.2, mix(-0.3, 0.06, ef));
    // 표
    const off = 1 - k(t, c0 + 0.25, 0.25), ca = k(t, b2 + 1.0, 0.4, back) * off, cb = k(t, b2 + 1.25, 0.4, back) * off; rig.place(np.o, 101, 424, 0.84 * ca, cam, 0.1); rig.place(ns.o, 234, 424, 0.84 * cb, cam, -0.1); np.l.o = cl((ca - 0.6) * 4); ns.l.o = cl((cb - 0.6) * 4);
    return { ...railR(t), sun: [mix(-4, 4, day), 9, 9], sunI: mix(3.0, 0.8, night), sunC: C('#ffedd2', '#a9b4f4', night), skyI: mix(2.0, 1.35, night), skyC: C('#e9f1ff', '#aab0ee', night), amb: mix(1.0, 0.8, night), soft: 0.06, lens: 0.05 };
  } };
}

// ───────────────────────── 5 마을 ─────────────────────────
function village() {
  const scene = new THREE.Scene(), sky = T.skyQuad(scene), L = lights(scene, 9), rig = new Rig(scene), cam = new THREE.PerspectiveCamera(34, SW / SH, 0.1, 200);
  scene.fog = new THREE.Fog('#ffe3c2', 20, 50);
  mesh(new THREE.CircleGeometry(90, 64), '#94cf8f', 0, 0, 0, scene).rotation.x = -Math.PI / 2;
  for (const [x, z, s, c] of [[-13, -23, 9, '#a9dba4'], [1, -27, 11, '#b6e0ad'], [14, -24, 9, '#a4d8a2']]) mesh(ball(1), c, x, -s * 0.35, z, scene).scale.set(s * 1.5, s * 0.72, s * 0.6);
  const mine = T.house(scene, -1.75, 1.7, 1.12, 0.32, { wall: '#fff6e4', roof: '#7fd0c0', doorColor: '#2ba693' });
  const H3 = [[0.35, -4.5, 1.0, -0.1, { wall: '#fff1dc', roof: '#ee9a8d', doorColor: '#8a5a44' }], [2.75, -2.6, 1.0, -0.35, { wall: '#f2effc', roof: '#8e9be0', doorColor: '#6c4a3a' }], [2.2, 0.75, 1.0, -0.42, { wall: '#fdf0de', roof: '#efb765', doorColor: '#8a5a44' }]], hs = H3.map(([x, z, s, ry, c]) => T.house(scene, x, z, s, ry, c));
  const road = (pts, w) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))), n = 60, v = [], ix = []; for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), d = c.getTangent(i / n); v.push(p.x - d.z * w, 0.015, p.z + d.x * w, p.x + d.z * w, 0.015, p.z - d.x * w); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = M('#f2dfb4', { side: THREE.DoubleSide }); mesh(g, m, 0, 0, 0, scene).castShadow = false; return c; };
  const walkC = road([[1.75, 2.0], [1.0, 2.9], [0.0, 3.25], [-0.75, 2.95]], 0.34); road([[2.35, -1.5], [0.9, -0.6], [0.35, 0.9], [0.0, 3.2]], 0.3); road([[0.75, -3.4], [0.5, -2.2], [0.75, -0.6]], 0.27); road([[0, 3.2], [-0.4, 4.6], [-0.2, 7]], 0.36);
  for (const [x, z, s, c, o] of [[-3.6, 0.2, 1.1, '#6cba7c', true], [-3.0, -2.6, 1.25, '#58a76c', false], [-1.4, -4.2, 1.1, '#8bcb86', true], [-1.0, -1.7, 0.95, '#6cba7c', true], [2.3, -5.4, 1.2, '#58a76c', false], [4.5, -4.2, 1.2, '#6cba7c', true], [4.4, -0.7, 1.05, '#8bcb86', false], [4.0, 2.2, 1.0, '#6cba7c', true], [-3.5, 3.6, 0.9, '#8bcb86', false], [-4.8, -3.5, 1.3, '#8bcb86', true]]) T.tree(scene, x, z, s, c, o);
  for (let i = 0; i < 40; i++) T.flower(scene, -3 + ((i * 47) % 60) / 10, 3.7 + ((i * 31) % 20) / 10, ['#ffffff', '#f7a9a8', '#ffd98a', '#c3b6f2'][i % 4]);
  for (const [x, y, z, s] of [[-6, 8.6, -20, 1.3], [1.5, 10, -21, 1.1], [7.5, 8.2, -19, 1.2]]) T.cloud(scene, x, y, z, s);
  const sunB = mesh(ball(1.1), new THREE.MeshBasicMaterial({ color: '#ffcf63', fog: false }), 0, 0, -24, scene); sunB.castShadow = false;
  // 내가 쓴 글
  const note = group(scene), nm = M('#fffaf0', { emissive: '#fff4de', emissiveIntensity: 0.12 }); mesh(slab(1.5, 1.75, 0.06, 0.1, 0.018), nm, 0, 0, 0, note); const lNote = label('note', note, 0, 0.6, 0.005, 1.25, 0.3, 66);
  label('note_body', note, 0, -0.2, 0.006, 1.26, 1.15, 66).follow = lNote; const lines = [[0.24, 1.15], [-0.02, 0.92], [-0.28, 1.08], [-0.54, 0.6]].map(([y, w]) => { const g = group(note, -0.6, y, 0.01); const m = mesh(box(w, 0.075, 0.03, 0.014), '#a9aebb', w / 2, 0, 0, g); m.visible = false; return g; });
  const envs = [0, 1, 2].map(() => T.envelope(scene, 0.75)), visitor = T.person(scene, { coat: '#8492dc', pants: '#55608f', hair: '#5a3a22', style: 'short' }), hrt = heart(scene, 0.85, RED, 0, 0, 0);
  const tags = ['family', 'friend', 'neighbor'].map((n, i) => { const g = rig.add(); mesh(slab(84 / 75, 32 / 75, 0.11, 0.21, 0.035), UI, 0, 0, 0, g); const tip = mesh(new THREE.ConeGeometry(0.08, 0.12, 20), '#ffffff', 0, -0.26, -0.05, g); tip.rotation.z = Math.PI; void i; return { g, l: label('tag_' + n, g, 0, 0, 0.005, 72 / 75, 0.34) }; });
  const clock = rig.add(); mesh(slab(136 / 75, 42 / 75, 0.13, 0.28, 0.04), UI, 0, 0, 0, clock);
  const face = group(clock, -46 / 75, 0, 0.02); mesh(slab(0.36, 0.36, 0.06, 0.18, 0.02), INDIGO, 0, 0, 0.02, face); mesh(slab(0.28, 0.28, 0.03, 0.14, 0.008), '#ffffff', 0, 0, 0.03, face); for (const [rz, l] of [[0, 0.1], [Math.PI / 2, 0.075]]) { const h = group(face, 0, 0, 0.045); mesh(cap(0.014, l), INDIGO, 0, l / 2, 0, h); h.rotation.z = rz; }
  const lClock = label('clock', clock, 17 / 75, 0, 0.005, 94 / 75, 0.42); rig.seal();
  const r5 = e5 + LEAD[5], railV = rail([[e5 - 0.3, [-2.4, 2.0, 7.0], [-1.75, 1.35, 1.7], 34], [e5 + 0.25, [-2.5, 2.5, 8.6], [-1.6, 1.6, 1.4], 34], [r5 + 0.1, [-2.6, 7.4, 18.2], [0.3, 2.35, -0.6], 34], [r5 + 1.7, [-1.2, 7.8, 18.4], [0.4, 2.35, -0.6], 34], [r5 + 3.4, [2.4, 7.4, 18.0], [0.42, 2.3, -0.6], 34], [r5 + 5.3, [0.2, 6.4, 15.9], [0.3, 2.25, -0.3], 34], [r5 + 6.6, [-0.5, 6.3, 15.6], [0.28, 2.25, -0.3], 34]]);
  return { scene, cam, L, rig, span: [e5, 99], focus: () => [0, 1, -0.5], update(t) {
    UI.emissiveIntensity = 0.05; const r = t - r5, day = k(t, e5, 3.2, out); sky(C('#b9c7f0', '#a5d8f4', day), C('#ffd9c0', '#ffeccb', day)); scene.fog.color.copy(C('#ffd9c0', '#ffeccb', day)); sunB.position.set(-5.2, mix(3.5, 7.6, day), -24);
    const lit = (i) => k(r, 1.85 + i * 0.22 + 0.95, 0.35); hs.forEach((h, i) => { h.lit(lit(i)); h.g.scale.setScalar(1 + 0.07 * Math.sin(Math.PI * cl((r - 2.78 - i * 0.22) / 0.4))); }); mine.lit(k(r, 5.15, 0.4));
    const rise = k(r, 0.35, 0.5, back), gone = k(r, 1.62, 0.35, io), ns = r > 0.33 ? mix(0.15, 1, rise) * (1 - gone) : 0; note.visible = ns > 0.02; note.scale.setScalar(Math.max(1e-3, ns * 1.18)); note.position.set(-1.7, mix(2.0, 3.55, rise), 2.7); note.rotation.set(-0.16, mix(-1.6, -0.1, rise) + gone * 1.4, 0.05); lNote.o = note.visible ? cl((ns - 0.7) * 5) : 0; lines.forEach((l, i) => { const q = k(r, 0.65 + i * 0.16, 0.25); l.scale.x = Math.max(1e-3, q); l.visible = q > 0; });
    envs.forEach((g, i) => { const at = 1.8 + i * 0.22, f = k(r, at, 1.05, io), [hx, hz] = H3[i], A = [-1.7, 3.55, 2.7], D = [hx + 0.05, 1.1, hz + 1.1], B = [(A[0] + D[0]) / 2 + 0.3, 6.0 - i * 0.5, (A[2] + D[2]) / 2 + 1.2], p = (j) => (1 - f) ** 2 * A[j] + 2 * f * (1 - f) * B[j] + f * f * D[j]; g.visible = r > at && f < 0.995; g.position.set(p(0), p(1), p(2)); g.scale.setScalar(0.95 * mix(0.6, 1, cl(f * 3)) * (1 - 0.65 * cl(f * 5 - 4))); g.rotation.set(-0.2 + 0.4 * f, Math.sin(f * 8 + i) * 0.45, mix(0.35, -0.35, f)); });
    const w = cl((r - 3.45) / 1.75), wp = walkC.getPoint(w), wd = walkC.getTangent(Math.min(0.98, w)); visitor.walk(r * 8, w < 1 ? 1 : 0); visitor.root.visible = r > 3.4; const vs = 0.86 * k(r, 3.4, 0.3, back); visitor.root.scale.setScalar(Math.max(1e-3, vs)); visitor.root.position.x = wp.x; visitor.root.position.z = wp.z; visitor.root.rotation.y = mix(Math.atan2(wd.x, wd.z), 3.5, k(r, 5.1, 0.35, io)); if (w >= 1) visitor.wave(k(r, 5.3, 0.4, io), 0.25 * Math.sin(t * 9));
    const beat = k(r, 5.1, 0.5, back); hrt.visible = r > 5.1; hrt.position.set(-1.7, 3.4 + Math.sin(t * 3) * 0.05, 1.7); hrt.scale.setScalar(Math.max(1e-3, beat * (1 + (r > 5.6 ? 0.07 * Math.sin(t * 6) : 0)))); hrt.rotation.y = 0.45 * Math.sin(t * 1.8);
    const v = railV(t); cam.fov = v.fov; cam.position.copy(v.pos); cam.lookAt(v.aim); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    tags.forEach(({ g, l }, i) => { const p = new THREE.Vector3(H3[i][0] + (i === 2 ? 0.15 : 0), [3.05, 3.3, 2.75][i], H3[i][1]).project(cam), q = k(r, 2.8 + i * 0.22, 0.45, back) * (1 - k(r, 4.55, 0.25, io)); rig.place(g, (p.x * 0.5 + 0.5) * SW, (0.5 - p.y * 0.5) * SH, r > 2.8 + i * 0.22 ? q : 0, cam, 0); l.o = cl((q - 0.6) * 4) * (r > 2.8 + i * 0.22 ? 1 : 0); });
    const cq = k(r, 0.1, 0.4, back) * (1 - k(r, 2.45, 0.25, io)); rig.place(clock, 236, 174, r > 0.1 ? cq : 0, cam, -0.08); lClock.o = r > 0.1 ? cl((cq - 0.6) * 4) : 0;
    return { ...v, sun: [mix(-9, -6, day), mix(4, 9, day), 8], sunI: 3.1, sunC: C('#ffd9b0', '#fff0d8', day), skyI: 2.0, skyC: '#e6f0ff', amb: 0.95, soft: 0.05, lens: 0.05 };
  } };
}


export { park, room, village, lights, rail, Rig, UI, W, H, SW, SH, FV, SHIFT, LEN, LEAD, S as STARTS, v3 };
