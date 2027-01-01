/* 굽는 쪽·보는 쪽 공통 */
A.T = A.make ? THREE : A.mini(); A.V = (x, y, z) => new A.T.Vector3(x, y, z);
A.pose = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1, sy, sz) => { const T = A.T, m = new T.Matrix4(), q = new T.Quaternion(); q.euler ? q.euler(rx, ry, rz, 1) : q.setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')); return m.compose(A.V(x, y, z), q, A.V(s, sy ?? s, sz ?? s)) };

/* ---- 구워 둔 모양 꺼내기 ----
   장면 코드는 굽는 쪽(make)과 보는 쪽이 같다. geo()·skip()을 부르는 차례가 곧 번호라서, 굽는 쪽은 적어 두고 보는 쪽은 차례대로 꺼낸다 */
A.banks = {}; let bank = null;
A.bank = k => { bank = A.banks[k] ||= { geo: [], rng: [] }; bank.gi = bank.ri = 0; return bank };
A.geo = (f, uv) => { if (A.make) { const g = f(); g.uv2 = !!uv; bank.geo.push(g); return g } const g = bank.geo[bank.gi++]; if (!g) throw Error('모양이 모자랍니다'); return g };
A.skip = (r, f) => { if (A.make) { f(); bank.rng.push(r.s) } else r.s = bank.rng[bank.ri++] };
if (!A.make) {
  const n = A.T.nul, B = () => { }; for (const k of ['box', 'rbox', 'cyl', 'sph', 'cone', 'tor', 'ext', 'tube', 'inst']) A[k] = () => n; const I = new A.T.Matrix4(); A.at = () => I;
  A.Batch = class { constructor() { this.st = [I]; this.i = [] } push() { return this } pop() { return this } add() { return this } cells() { return this.mesh(A.clay) } mesh(m, cast = true) { const o = new A.T.Mesh(A.geo(), m || A.clay); o.castShadow = cast; o.receiveShadow = true; return o } };
  // 이진 파일: [머리말 길이][머리말 JSON][정점 16바이트씩][번호 uint16][찍어 내는 것 28바이트씩]
  A.open = (buf, G) => {
    const H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, new Uint32Array(buf, 0, 1)[0]))), V = A.V;
    // 바이트 자리별로 모아 차이만 적어 둔 것을 되돌린다
    const [L, n, ip, m] = H['']; delete H['']; const src = new Uint8Array(buf, L, n * 16), all = new Uint8Array(n * 16), w = new Int16Array(all.buffer), ix = new Uint16Array(m), sb = new Uint8Array(buf, ip, m * 2); for (let a = 0; a < 3; a++) { let q = 0, lo = a * 2 * n, hi = lo + n; for (let j = 0, o = a; j < n; j++, o += 8) { const z = src[lo + j] | src[hi + j] << 8; q = q + (z >> 1 ^ -(z & 1)) | 0; w[o] = q } } for (let a = 8; a < 16; a++) { let q = 0, p = a * n; for (let j = 0, o = a; j < n; j++, o += 16) { q = q + src[p + j] & 255; all[o] = q } } { let q = 0; for (let j = 0; j < m; j++) { const z = sb[j] | sb[m + j] << 8; q = q + (z >> 1 ^ -(z & 1)) & 65535; ix[j] = q } }
    for (const k in H) {
      const h = H[k], v = all.subarray(h.v[0], h.v[0] + h.v[1]), s = ix.subarray(h.i[0], h.i[0] + h.i[1]), i = new Uint32Array(s.length), b = { v, i, n: new Uint8Array(buf, h.n[0], h.n[1]) };
      // 여기서 const [a, b, …] = 배열 을 쓰지 말 것: iOS 18 사파리가 처음 열 때 가끔(세 번에 한 번꼴) 이 줄에서 오류를 낸다
      const part = a => { const at = a[0], n = a[1], bv = a[2]; for (let j = at; j < at + n; j++)i[j] = s[j] + bv; return { i: at, n, c: V(a[3], a[4], a[5]), s: V(a[6], a[7], a[8]), r: a[9], of: a[10], cnt: a[11] } };
      const t = A.banks[k] = { geo: h.g.map(g => g.lod ? { b, lod: g.lod.map(l => l.map(part)) } : { b, parts: g.p.map(part) }), rng: h.r, gi: 0, ri: 0 }; G.load(b)
    }
  };
  const U = {}; A.fetch = k => U[k] ||= (async () => { const name = `${k}-${A.lite ? 'lite' : 'full'}`; if (!window.DecompressionStream) throw Error('풀 수 없는 브라우저 — 글만 보인다'); const r = await (k === 'village' && self.V0 || fetch(`/home/bin/${name}.bin?v=${$T.v}`)); if (!r.ok) throw Error(name); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() })()
}
{
  const T = A.T;
  A.clay = new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, side: 2 });
  A.mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .8, ...o });
  // 글자가 들어가는 그림은 그 자리에서 그린다(20개 언어)
  A.tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); return { image: c, dirty: 1, redraw(g) { x.clearRect(0, 0, w, h); g(x, w, h); this.dirty = 1 } } };
  // 그림 속 글자 한 덩이. mw 를 주면 그 너비에 맞춘다: 조금 길면 줄이고, 더 길면 lines 줄까지 나눈다. 못 맞추면 A.over 에 남긴다(시험용)
  A.over = []; A.write = (x, t, a, b, f, c = '#2a211d', al = 'left', mw = 0, lines = 1) => {
    const px = +/(\d+)px/.exec(f)[1], set = k => { x.font = f.replace(/\d+px/, (px * k).toFixed(1) + 'px') }, W = s => x.measureText(s).width; let L = t.split('\n'), k = 1; set(1); x.fillStyle = c; x.textAlign = al; x.direction = RTL ? 'rtl' : 'ltr'; const wide = () => Math.max(...L.map(W));
    if (mw && wide() > mw) { k = mw / wide(); if (k < .84 && lines > L.length) { const U = window.Intl?.Segmenter ? [...new Intl.Segmenter(document.documentElement.lang, { granularity: 'word' }).segment(t)].map(g => g.segment) : t.split(/(?<= )/); for (k = .94; k > .4; k -= .04) { set(k); L = ['']; for (const u of U) { const i = L.length - 1; if (L[i] && W((L[i] + u).trim()) > mw) L.push(u.trimStart()); else L[i] += u } L = L.map(s => s.trim()); if (L.length <= lines && wide() <= mw) break } } k = Math.max(.42, k); set(k); if (wide() > mw + 1 || k < .5) A.over.push([t, Math.round(wide()), mw, +k.toFixed(2)]) }
    const lh = px * k * 1.2; L.forEach((s, i) => x.fillText(s, a, b + (i - (L.length - 1) / 2) * lh + (L.length > 1 ? px * k * .06 : 0))); return wide()
  };
  A.glow = (c, s, o = 1) => { const m = new T.Sprite(new T.SpriteMaterial({ color: c, transparent: true, opacity: o, blending: 2 })); m.scale.setScalar(s); return m };
  A.puff = c => new T.Sprite(new T.SpriteMaterial({ color: c, transparent: true, opacity: 0 }));
  // 정점을 매번 바꾸는 모양(잎): 위치3 법선3 색3
  A.dyn = (n, x) => { return { d: new Float32Array(n * 9), x, dirty: 1, parts: [{ dyn: 1 }] } };

  /* 붉은 실. path(u, out)는 모양만 정한다. 굵기·박동·처짐·그려진 길이는 정점 셰이더가 계산하므로 매 장면 계산이 없다 */
  A.Thread = class {
    constructor(path, { r = .07, n = 220 } = {}) {
      this.path = path; this.r = r; this.n = n; this.draw = 1; this.from = 0; this.slack = 0; this.beats = []; this.amp = 1; this.w = .05; this.m = new T.MeshStandardMaterial({ color: '#dd231c', roughness: .6, emissive: '#d3140e', emissiveIntensity: .1, side: 0 }); this.hot = new T.Color('#dd231c'); this.cold = new T.Color('#8d8488'); const o = this.o = new T.Object3D(); o.isThread = true; o.t = this; o.castShadow = true; this.u = new Float32Array(12);
      const q = [...Array(13)].map((_, i) => { const w = A.V(); path(i / 12, w); return w }), e = (a, b, c) => a.clone().multiplyScalar(3).addScaledVector(b, -3).add(c), all = [e(q[0], q[1], q[2]), ...q, e(q[12], q[11], q[10])]; this.pth = new Float32Array(60); all.forEach((v, i) => this.pth.set([v.x, v.y, v.z, 0], i * 4))
    }
    at(u, v = A.V()) { this.path(u, v); v.y -= this.slack * 4 * u * (1 - u); for (const b of this.beats) { const x = (u - b.u) / this.w; if (x > -1.6 && x < 1.6) v.y += A.ecg(x) * this.amp * (b.a ?? 1) } return v }
    th() { const u = this.u, b = this.beats[0]; u[0] = this.from; u[1] = Math.max(this.from + 1e-4, this.draw); u[2] = this.r; u[3] = this.slack; u[4] = b ? b.u : -9; u[5] = this.w; u[6] = this.amp; u[7] = this.n; return u }
    heat(h) { this.m.color.copy(this.cold).lerp(this.hot, h); this.m.emissive.copy(this.hot); this.m.emissiveIntensity = (this.em ?? .1) * h }
  };
  // 두 점 사이에 걸린 실
  A.span = (a, b, sag) => (u, v) => { v.lerpVectors(a, b, u); v.y -= sag * 4 * u * (1 - u) };
}
