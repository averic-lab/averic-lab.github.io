/* 굽는 쪽에서만 쓰는 모양 도구(three.js). 페이지에는 실리지 않는다 */
{
  const T = A.T; T.ColorManagement.enabled = true;
  const M4 = T.Matrix4, V3 = T.Vector3;
  
  A.at = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1, sy, sz) => new M4().compose(new V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new V3(s, sy ?? s, sz ?? s));
  // 정점색 하나로 전부 합친다 → 그리기 호출 1번. shade=[아래 밝기, 위 밝기]
  A.Batch = class {
    constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.st = [new M4()] }
    push(m) { this.st.push(this.st.at(-1).clone().multiply(m)); return this }
    pop() { this.st.pop(); return this }
    add(g, col, m, shade) {
      const M = m ? this.st.at(-1).clone().multiply(m) : this.st.at(-1), N = new T.Matrix3().getNormalMatrix(M), c = new T.Color(col), P = g.attributes.position, Q = g.attributes.normal, b = this.p.length / 3, v = new V3(); let lo = 1e9, hi = -1e9;
      if (shade) for (let k = 0; k < P.count; k++) { const y = P.getY(k); lo = Math.min(lo, y); hi = Math.max(hi, y) }
      for (let k = 0; k < P.count; k++) {
        v.fromBufferAttribute(P, k); const f = shade ? A.mix(shade[0], shade[1], (v.y - lo) / (hi - lo || 1)) : 1; v.applyMatrix4(M); this.p.push(v.x, v.y, v.z);
        v.fromBufferAttribute(Q, k).applyMatrix3(N).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c.r * f, c.g * f, c.b * f)
      }
      if (g.index) for (let k = 0; k < g.index.count; k++) this.i.push(b + g.index.getX(k)); else for (let k = 0; k < P.count; k++) this.i.push(b + k);
      return this
    }
    // 넓은 땅 위의 것들을 칸으로 나눈다 → 화면 밖 칸은 그리지 않는다
    cells(size, mat) { const { p, i } = this, G = new Map(); for (let k = 0; k < i.length; k += 3) { const a = i[k] * 3, q = Math.floor(p[a] / size) + ',' + Math.floor(p[a + 2] / size); if (!G.has(q)) G.set(q, []); G.get(q).push(i[k], i[k + 1], i[k + 2]) } const o = this.mesh(mat || A.clay); o.geometry.cells = [...G.values()]; return o }
    mesh(mat, cast = true) {
      const g = A.geo(() => { const g = new T.BufferGeometry(), F = (a, k) => new T.Float32BufferAttribute(a, k); g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('color', F(this.c, 3)); g.setIndex(this.i); return g });
      const o = new T.Mesh(g, mat || A.clay); o.castShadow = cast; o.receiveShadow = true; return o
    }
  };
  const gc = {}; const G = (k, f) => gc[k] ||= f();
  A.box = (w, h, d) => G('b' + [w, h, d], () => new T.BoxGeometry(w, h, d));
  // 모서리를 둥글린 상자
  A.rbox = (w, h, d, r = .06, s = 2) => A.far && Math.min(w, h, d) < .24 ? A.box(w, h, d) : G('r' + [w, h, d, r, s, A.far], () => {
    const sh = new T.Shape(), x = w / 2 - r, y = h / 2 - r, q = r * .999; sh.moveTo(-x, -y - q); sh.lineTo(x, -y - q); sh.absarc(x, -y, q, -Math.PI / 2, 0); sh.lineTo(x + q, y); sh.absarc(x, y, q, 0, Math.PI / 2); sh.lineTo(-x, y + q); sh.absarc(-x, y, q, Math.PI / 2, Math.PI); sh.lineTo(-x - q, -y); sh.absarc(-x, -y, q, Math.PI, Math.PI * 1.5);
    const b = Math.min(r * .8, d * .45), g = new T.ExtrudeGeometry(sh, { depth: d - b * 2, bevelEnabled: true, bevelSize: 0, bevelOffset: -b * .0, bevelThickness: b, bevelSegments: 1, curveSegments: A.far ? 1 : A.lite || Math.min(w, h, d) < .24 ? 2 : 3 + s }); g.translate(0, 0, -(d - b * 2) / 2);
    // 앞뒤 모서리도 살짝 줄인다
    const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i); if (Math.abs(z) > d / 2 - 1e-4) { P.setX(i, P.getX(i) * (1 - b / w * 1.2)); P.setY(i, P.getY(i) * (1 - b / h * 1.2)) } } g.computeVertexNormals(); return g
  });
  A.cyl = (a, b, h, n = 20, open) => G('c' + [a, b, h, n, open], () => new T.CylinderGeometry(a, b, h, n >= 24 ? n : A.lod(n, .65), 1, !!open));
  A.sph = (r, n = 18, m = 12) => G('s' + [r, n, m], () => new T.SphereGeometry(r, A.lod(n, .62), A.lod(m, .62, 5)));
  A.cone = (r, h, n = 14) => G('k' + [r, h, n], () => new T.ConeGeometry(r, h, n));
  A.tor = (r, t, arc = 6.2832) => G('t' + [r, t, arc], () => new T.TorusGeometry(r, t, A.lod(10, .6), A.lod(36, .6), arc));
  A.ext = (pts, d, bev = 0) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2 }) };
  A.tube = (pts, r, n = 60, k = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new V3(...p))), n, r, k);
  // 같은 모양을 많이 찍는 것(잎·풀·꽃): prims=[가까이서, 멀리서], list=[[행렬, 색]]
  A.inst = (prims, list, size) => { const g = new T.BufferGeometry(), G = new Map(), p = new V3(), q = new T.Quaternion(), s = new V3(), c = new T.Color(); for (const [m, col] of list) { m.decompose(p, q, s); c.set(col); const k = Math.floor(p.x / size) + ',' + Math.floor(p.z / size); if (!G.has(k)) G.set(k, []); G.get(k).push([p.x, p.y, p.z, s.x, q.x, q.y, q.z, q.w, c.r, c.g, c.b, s.y]) } g.inst = { prims, cells: [...G.values()] }; return g };
  A.merge = L => { const b = new A.Batch(); for (const [g, m, t] of L) b.add(g, '#fff', m, t); const g = new T.BufferGeometry(), F = a => new T.Float32BufferAttribute(a, 3); g.setAttribute('position', F(b.p)); g.setAttribute('normal', F(b.n)); g.setAttribute('color', F(b.c)); g.setIndex(b.i); return g };
}
