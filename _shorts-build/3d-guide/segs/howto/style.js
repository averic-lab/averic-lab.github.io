// 안부 앱 사용법 — 실제 앱 화면을 띄운 폰 두 대(왼쪽 가족 폰 = 청록, 오른쪽 내 폰 = 남색). 한 무대에서 카메라가 오간다.
// 곡 Sports Highlights 125 BPM(실측) — 1박 0.48초. 33마디 = 132박. 시각은 모두 박(b) 단위로 적는다.
// 걸음수 공개 장면(16박)은 코드 만들기(8–28) 뒤에 끼웠다: b(n) 은 28박부터 16박씩 뒤로 민다. 끼운 장면의 시각은 밀지 않는 a(n)(28–44)으로 적는다.
// 곡도 같은 자리에서 4마디를 한 번 되풀이한다(tools/assemble.py).
(function () {
  const B = ANBU.B, INS = 16, mv = (n) => (n >= 28 ? n + INS : n), b = (n) => mv(n) * B, a = (n) => n * B, END = 116;
  // 자막 묶음: [시작박, 끝박, [줄…]] — 한 묶음은 위 구역 한 곳에 쌓인다. ★ = 강조(액션)
  const CAP = [
    [0, 8, [['t1', 0.15, 104, 'slam'], ['t2', 2, 124, 'stamp', '#ffe08a'], ['t3', 4, 60, 'rise']]],
    [8, 18.6, [['c1', 8.3, 66, 'sl', '#a8f5e4'], ['c2', 9.3, 90, 'slam']]],
    [18.6, 28, [['c3', 19.2, 78, 'rise'], ['c4', 20, 132, 'stamp', '#ffe08a']]],
    [28, 33.2, [['d1', 28.4, 66, 'sr', '#c9d3ff'], ['d2', 29.2, 72, 'slam']]],
    [33.2, 41.2, [['d3', 33.6, 96, 'rise']]],
    [41.2, 45, [['d4', 41.5, 118, 'slam']]],
    [45, 48, [['d5', 45.1, 128, 'stamp', '#ffe08a']]],
    [48, 64, [['e1', 48.2, 92, 'slam'], ['e2', 50, 128, 'stamp', '#ffe08a'], ['e3', 58, 56, 'rise']]],
    [64, 75, [['f1', 64.2, 92, 'slam'], ['f2', 66, 128, 'stamp', '#ffe08a']]],
    [75, 84, [['f3', 75.3, 84, 'rise'], ['f4', 76, 108, 'slam']]],
    [84, 95.6, [['g1', 84.2, 84, 'rise'], ['g2', 85, 104, 'slam', '#ffd0ca']]],
    [95.6, 104, [['g3', 96.2, 84, 'rise'], ['g4', 97, 112, 'stamp', '#ffe08a']]],
    [104, 999, [['z1', 104.3, 92, 'rise'], ['z2', 105.5, 150, 'stamp', '#ffe08a']]],
  ];
  // 걸음수 공개 장면의 자막(시각은 a)
  const CAP2 = [
    [28, 31.5, [['k1', 28.2, 84, 'rise'], ['k2', 29, 112, 'slam', '#a8f5e4']]],
    [31.5, 37, [['k3', 31.8, 92, 'rise'], ['k4', 33, 108, 'stamp', '#ffe08a']]],
    [37, 44, [['k5', 37.1, 88, 'rise'], ['k6', 38, 108, 'stamp', '#ffe08a']]],
  ];
  // 위 자막 바탕(역할색): 폰 화면이 밝아도 글자가 읽히게
  const TINT = [[0, 'mix'], [8, 'f'], [28, 'm'], [48, 'mix'], [64, 'm'], [84, 'f'], [95.8, 'm'], [104, 'mix']];
  const RGB = { f: '3,46,41', m: '16,24,78', mix: '8,34,62' };
  registerStyle({
    id: 'howto', name: 'How to use Anbu', duration: b(END), koText: '',
    render: { samples: 32, ...WORLD.RENDER },
    async build(S) {
      const { THREE, camera, scene } = S, L = ANBU.S(), R = await PHONE.rects(), env = WORLD.env(S), st = WORLD.stage(S, env), icon = await ANBU.loadIconImage();
      const names = ['settings', 'settings_dialog', 'home_new', 'home', 'home_sos', 'dash_empty', 'add_0', 'add_c1', 'add_c2', 'add_c3', 'add_c4', 'add_c5', 'add_c6', 'add_c7', 'add_n1', 'add_n2', 'add_n3', 'add_ok', 'dash_new', 'dash_normal', 'dash_caution', 'dash_warning', 'dash_urgent', 'dash_sos', 'dash_steps', 'share_off', 'share_on'].filter((n) => R[n]);
      const X = {}; await Promise.all(names.map(async (n) => { X[n] = await PHONE.shot(n, '6:02'); }));
      const NC = R.add_meta.codeN[0], NN = R.add_meta.nameN[0]; for (let i = 1; i <= NN; i++) if (!X['add_n' + i]) X['add_n' + i] = await PHONE.shot('add_n' + i, '6:02');
      const mid = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];
      // 모든 자리는 그 언어의 캡처(rects.json)에서 — 글이 길어 줄이 늘거나 좌우가 뒤집혀도 맞는다
      const pad = (q, n) => [q[0] - n, q[1] - n, q[2] + 2 * n, q[3] + 2 * n], offB = R.share_off.box, seeTop = offB[1] - 307;
      const r = { gs: R.settings.gs, mk: R.settings_dialog.btn, code: R.home_new.card, add: R.dash_empty.addBox, ok: R.add_ok.ok, card: R.dash_new.card, call: R.dash_caution.callBox, conf: R.dash_caution.confirmBox, sos: R.home.sos, send: R.home_sos.btn, row: R.home_new.row, off: pad(offB, -1), on: pad(R.share_on.box, -1), sw: R.share_off.sw, see: [28, seeTop, 337, 400] };
      const TX = ANBU.RTL() ? 0.2 : 0.8;
      const push = (k) => PHONE.card(icon, { title: L.push[k][0], body: L.push[k][1], app: L.app, now: L.now });
      const T = { sos: 89, send: 93 };
      const fam = PHONE.make(S, { env, ...WORLD.family,
        screens: [[0, PHONE.wall('#1ea18f', '#0b5f56', '6:02'), 'cut'], [b(7.6), X.settings, 'fade', 0.35], [b(14), X.settings_dialog, 'fade', 0.2], [b(18), X.home_new, 'slide', 0.36], [a(31), X.share_off, 'fade', 0.25], [a(37), X.share_on, 'fade', 0.2], [a(43.8), X.home_new, 'fade', 0.2], [b(48), X.home, 'cut'], [b(T.sos), X.home_sos, 'fade', 0.2], [b(T.send), X.home, 'fade', 0.25]],
        lifts: [{ at: b(11), out: b(14.05), press: b(14), tex: X.settings, rect: r.gs, r: 20 }, { at: b(15.4), out: b(18.05), press: b(18), tex: X.settings_dialog, rect: r.mk, r: 32, dim: 0.2 }, { at: a(29.3), out: a(31.05), press: a(31), tex: X.home_new, rect: r.row, r: 14 }, { at: a(32), out: a(37.05), press: a(37), tex: X.share_off, rect: r.off, r: 28 }, { at: a(37.05), out: a(43.8), tex: X.share_on, rect: r.on, r: 28 },
          { at: b(19.6), out: a(28), tex: X.home_new, rect: r.code, r: 20, z: 0.95, grow: 0.1, tilt: [-0.05, 0.12], dim: 0.4 },
          { at: b(86), out: b(T.sos + 0.05), press: b(T.sos), tex: X.home, rect: r.sos, r: 20 }, { at: b(90.6), out: b(T.send + 0.05), press: b(T.send), tex: X.home_sos, rect: r.send, r: 32, dim: 0.2 }],
        taps: [...[[14, r.gs], [18, r.mk], [T.sos, r.sos], [T.send, r.send]].map(([t, q]) => ({ at: b(t), x: q[0] + q[2] * TX, y: q[1] + q[3] * 0.62 })), { at: a(31), x: r.row[0] + r.row[2] * TX, y: r.row[1] + r.row[3] * 0.62 }, { at: a(37), x: r.sw[0] + r.sw[2] / 2, y: r.sw[1] + r.sw[3] / 2 + 8 }] });
      const typed = []; for (let i = 1; i <= NC; i++) typed.push([b(34.5 + (i - 1) * 3 / Math.max(1, NC - 1)), X['add_c' + i], 'cut']); for (let i = 1; i <= NN; i++) typed.push([b(38.4 + (i - 1) * 1.6 / Math.max(1, NN - 1)), X['add_n' + i], 'cut']);
      const mine = PHONE.make(S, { env, ...WORLD.mine,
        screens: [[0, PHONE.wall('#5b6ee0', '#26337f', '6:02'), 'cut'], [b(20), X.dash_empty, 'cut'], [b(32), X.add_0, 'slide', 0.36], ...typed, [b(41), X.add_ok, 'fade', 0.2], [b(44), X.dash_new, 'slide', 0.36], [b(56.2), X.dash_normal, 'fade', 0.3], [b(66.1), X.dash_caution, 'fade', 0.25], [b(69.1), X.dash_warning, 'fade', 0.25], [b(72.1), X.dash_urgent, 'fade', 0.25], [b(81.1), X.dash_normal, 'fade', 0.35], [b(96.2), X.dash_sos, 'fade', 0.25], [b(104), X.dash_normal, 'cut']],
        lifts: [{ at: b(29.6), out: b(32.05), press: b(32), tex: X.dash_empty, rect: r.add, r: 18 }, { at: b(41.6), out: b(44.05), press: b(44), tex: X.add_ok, rect: r.ok, r: 22 }, { at: b(45), out: b(49), tex: X.dash_new, rect: r.card, r: 20, z: 0.8, grow: 0.08, tilt: [-0.04, -0.1], dim: 0.35 },
          { at: b(75.4), out: b(78.4), press: b(77.6), tex: X.dash_urgent, rect: r.call, r: 21 }, { at: b(78.6), out: b(81.05), press: b(81), tex: X.dash_urgent, rect: r.conf, r: 20 }],
        pushes: [{ at: b(56), out: b(64), card: push('ok') }, { at: b(66), out: b(69), card: push('caution'), side: '#f6a609', z: 0.75, s: 1.1 }, { at: b(69), out: b(72), card: push('warning'), side: '#f0701a', z: 0.85, s: 1.12 }, { at: b(72), out: b(75.2), card: push('urgent'), side: '#e02a2a', z: 1.0, s: 1.16 }, { at: b(96), out: b(104), card: push('sos'), side: '#e02a2a', z: 0.9, s: 1.14 }],
        taps: [[32, r.add], [44, r.ok], [77.6, r.call], [81, r.conf]].map(([t, q]) => ({ at: b(t), x: q[0] + q[2] * TX, y: q[1] + q[3] * 0.62 })) });
      const PX = 2.55, PY = 4.95; fam.group.position.set(-PX, PY, 0); mine.group.position.set(PX, PY, 0);
      // 앱 아이콘 타일(두께 있는 실제 아이콘) — 제목에서 두 폰에 내려앉고, 엔딩에서 가운데에
      const iconTile = (s) => { const t = HERO.wingedIcon(S, icon, { size: s, glow: 0.12 }); scene.add(t.group); return t; };
      const i1 = iconTile(1.7), i2 = iconTile(1.7), iz = iconTile(3.1), fly = iconTile(1.25);
      for (const q of [i1, i2, iz]) q.group.children.forEach((c) => { if (c !== q.tile) c.visible = false; });
      // 이름표(가족 폰 / 내 폰): 폰 위에 떠 있는 판
      const tag = (text, color, x) => { const tx = PHONE.tex(720, 180, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); let s = 96; c.font = `900 ${s}px "Noto Sans KR"`; while (c.measureText(text).width > w - 90) { s -= 2; c.font = `900 ${s}px "Noto Sans KR"`; } c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 6); });
        const g = new THREE.Group(), m = new THREE.Mesh(K.roundedRect(2.6, 0.65, 0.32, 16), new THREE.MeshBasicMaterial({ map: tx })); m.position.z = 0.081; const bd = new THREE.Mesh(HERO.slab(THREE, 2.6, 0.65, 0.32, 0.16, 0.04), new THREE.MeshStandardMaterial({ color, roughness: 0.4, envMap: env })); bd.castShadow = true; g.add(bd, m); g.position.set(x, PY - PHONE.PH / 2 - 0.05, 0.75); scene.add(g); return g; };
      const tf = tag(L.who.family, '#00796c', -PX), tm = tag(L.who.mine, '#3a4bb0', PX);
      // 내 폰에서 보이는 카드(앞 = 걸음수 비공개, 뒤 = 공개). 스위치를 켜면 뒤집힌다
      const board = new THREE.Group(), tb = tag(L.who.mine, '#3a4bb0', 0); scene.add(board); board.visible = false;
      { const u = fam.u, face = (tex, rc) => { const g = K.roundedRect(rc[2] * u, rc[3] * u, 20 * u, 14), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (rc[0] + uv.getX(i) * rc[2]) / 393, 1 - (rc[1] + (1 - uv.getY(i)) * rc[3]) / 852); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.3, 1.3, 1.3) })); };
        const w = R.dash_normal.card[2] * u + 0.14, h = R.dash_normal.card[3] * u + 0.14, bd = new THREE.Mesh(HERO.slab(THREE, w, h, 0.26, 0.12, 0.04), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, envMap: env })); bd.castShadow = true;
        const f1 = face(X.dash_normal, R.dash_normal.card), f2 = face(X.dash_steps, R.dash_steps.card); f1.position.z = 0.064; f2.position.z = -0.064; f2.rotation.y = Math.PI; board.add(bd, f1, f2); }
      // 위치 지도 판(긴급 도움 요청 때 알림 아래로 튀어나온다) — 지어낸 지명 없이 길·블록만
      const mapT = PHONE.tex(900, 640, (c, w, h) => { c.fillStyle = '#eef0e4'; c.fillRect(0, 0, w, h); c.fillStyle = '#cfe8c4'; c.beginPath(); c.roundRect(620, 40, 320, 230, 40); c.fill(); c.fillStyle = '#bfe0f2'; c.beginPath(); c.moveTo(0, 520); c.bezierCurveTo(260, 440, 420, 640, 900, 540); c.lineTo(900, 640); c.lineTo(0, 640); c.fill();
        c.fillStyle = '#dfe1d6'; for (const [x, y, a, d] of [[40, 40, 200, 150], [290, 40, 270, 110], [40, 240, 200, 190], [300, 330, 230, 110], [610, 330, 240, 130]]) { c.beginPath(); c.roundRect(x, y, a, d, 14); c.fill(); }
        c.lineCap = 'round'; for (const [col, lw] of [['#d9d3bd', 44], ['#ffffff', 34]]) { c.strokeStyle = col; c.lineWidth = lw; for (const q of [[[0, 212], [900, 290]], [[262, 0], [276, 480]], [[580, 0], [566, 640]], [[0, 470], [900, 500]]]) { c.beginPath(); c.moveTo(...q[0]); c.lineTo(...q[1]); c.stroke(); } } });
      const map = new THREE.Group(); scene.add(map); { const w = 3.5, h = 2.49; const bd = new THREE.Mesh(HERO.slab(THREE, w + 0.16, h + 0.16, 0.36, 0.16, 0.05), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, envMap: env })); bd.castShadow = true; const m = new THREE.Mesh(K.roundedRect(w, h, 0.3, 14), new THREE.MeshBasicMaterial({ map: mapT })); m.position.z = 0.082; map.add(bd, m); }
      const pin = new THREE.Group(); map.add(pin); { const red = new THREE.MeshPhysicalMaterial({ color: '#e5383b', roughness: 0.3, clearcoat: 1, envMap: env }); const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(new THREE.Vector2(0.34 * Math.sin(Math.PI * Math.pow(u, 0.62)) * (u < 0.55 ? 0.35 + u : 1), u)); } const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 30), red); body.position.y = 0.78; const cone = new THREE.Mesh(new THREE.ConeGeometry(0.305, 0.66, 40, 1, true), red); cone.rotation.x = Math.PI; cone.position.y = 0.33; const dot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 18), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.4 })); dot.position.set(0, 0.8, 0.25); pin.add(body, cone, dot); pin.traverse((m) => { m.castShadow = true; }); }
      const wave = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.36, 60), new THREE.MeshBasicMaterial({ color: '#e5383b', transparent: true, opacity: 0, depthWrite: false })); m.position.z = 0.09; map.add(m); return m; });
      fam.group.rotation.y = 0.06; mine.group.rotation.y = -0.06;
      const s = WORLD.shot, f = (q, o) => s(fam, ...mid(q), o), m = (q, o) => s(mine, ...mid(q), o), C = [0, PY, 0], full = [0, 0, 393, 852], pc = [14, 50, 365, 110];
      const both = (o) => s(null, C, 0, { sy: 0.6, w: 10.6, ...o });
      const cam = WORLD.rail([
        [0, s(null, [-0.6, 6.4, 0], 0, { w: 7.4, yaw: -34, pitch: -8, sy: 0.6 })], [1.75, s(null, [-0.3, 6.2, 0], 0, { w: 7.8, yaw: -24, pitch: -6, sy: 0.6 })], [2.6, both({ yaw: 9, pitch: 3 }), 'snap'], [7.2, both({ yaw: -5, pitch: 2 })],
        // 가족 폰: 코드 만들기
        [8.4, f(full, { w: 6.6, yaw: -26, pitch: 5, sy: 0.63 }), 'snap'], [11.4, f(full, { w: 6.0, yaw: -14, pitch: 3, sy: 0.63 })], [12.2, f(r.gs, { w: 4.7, yaw: -9, pitch: -3, sy: 0.53 }), 'snap'], [14.3, f(r.gs, { w: 4.45, yaw: -4, pitch: -1, sy: 0.53 })],
        [15.6, f(r.mk, { w: 4.6, yaw: 8, pitch: 4, sy: 0.55 })], [18.1, f(r.mk, { w: 4.35, yaw: 3, pitch: 2, sy: 0.55 })], [19.3, f(full, { w: 6.8, yaw: 16, pitch: 2, sy: 0.62 }), 'snap'], [19.95, f(full, { w: 6.6, yaw: 14, pitch: 2, sy: 0.62 })],
        [20.8, f(r.code, { w: 5.5, yaw: 20, pitch: 3, sy: 0.52, z: 0.9 }), 'snap'], [27.3, f(r.code, { w: 5.2, yaw: -18, pitch: -3, sy: 0.52, z: 0.9 })],
        // 가족 폰: 걸음수 공개(28.001~ = a 시각은 아래에서 따로 민다)
        ...[[28.35, f(r.row, { w: 6.0, yaw: 20, pitch: 3, sy: 0.55 }), 'snap'], [29.0, f(r.row, { w: 5.6, yaw: 14, pitch: 2, sy: 0.55 })], [29.5, f(r.row, { w: 4.6, yaw: 8, pitch: -2, sy: 0.55 }), 'snap'], [31.1, f(r.row, { w: 4.4, yaw: 3, pitch: 0, sy: 0.55 })],
          [32.1, f(r.see, { w: 5.5, yaw: -16, pitch: 3, sy: 0.58, z: 0.5 }), 'snap'], [36.5, f(r.see, { w: 5.2, yaw: -8, pitch: 1, sy: 0.58, z: 0.5 })], [37.15, f(r.see, { w: 4.75, yaw: 0, pitch: 0, sy: 0.58, z: 0.5 }), 'snap'], [38.4, f(r.see, { w: 5.4, yaw: 15, pitch: 3, sy: 0.58, z: 0.5 }), 'snap'], ...[41, 43.5, 43.6].map((n) => [n, f(r.see, { w: n < 42 ? 5.25 : 5.1, yaw: n < 42 ? 10 : 5, pitch: n < 42 ? 2 : 1, sy: 0.58, z: 0.5 })])].map(([n, ...q]) => [{ a: n }, ...q]),
        // 내 폰: 연결
        [28.3, m(full, { w: 6.6, yaw: 24, pitch: 4, sy: 0.63 }), 'snap'], [29.6, m(full, { w: 6.2, yaw: 16, pitch: 3, sy: 0.63 })], [30.4, m(r.add, { w: 4.8, yaw: 7, pitch: 2, sy: 0.55 }), 'snap'], [32.3, m(r.add, { w: 4.6, yaw: 3, pitch: 1, sy: 0.55 })],
        [33.8, m(R.add_0.code, { w: 4.5, yaw: -10, pitch: 5, sy: 0.55 })], [37.7, m(R.add_0.code, { w: 4.3, yaw: -5, pitch: 3, sy: 0.55 })], [38.5, m(R.add_0.name, { w: 4.3, yaw: 5, pitch: 0, sy: 0.55 })], [40.9, m(R.add_0.name, { w: 4.2, yaw: 8, pitch: 0, sy: 0.55 })],
        [41.9, m(r.ok, { w: 4.6, yaw: 9, pitch: -3, sy: 0.55 }), 'snap'], [44.2, m(r.ok, { w: 4.35, yaw: 4, pitch: 0, sy: 0.55 })], [45.5, m(r.card, { w: 4.9, yaw: -20, pitch: 3, sy: 0.54, z: 0.8 }), 'snap'], [47.8, m(r.card, { w: 4.7, yaw: -10, pitch: 1, sy: 0.54, z: 0.8 })],
        // 하루 한 번 자동
        [48.7, both({ yaw: 6, pitch: 4 }), 'snap'], [50.6, both({ w: 9.8, yaw: 2, pitch: 3 })], [52.6, s(null, [-0.6, 7.2, 1.6], 0, { w: 6.4, yaw: -22, pitch: -5, sy: 0.6 })], [55.2, s(null, [1.5, 7.6, 1.6], 0, { w: 5.6, yaw: -12, pitch: -2, sy: 0.56 })], [56.35, m(pc, { w: 4.7, yaw: -12, pitch: 5, sy: 0.55 }), 'snap'], [59.6, m([14, 200, 365, 110], { w: 5.0, yaw: 6, pitch: 3, sy: 0.6 })], [60.6, both({ w: 10.4, yaw: -6, pitch: 3 }), 'snap'], [63.8, both({ w: 9.9, yaw: 3, pitch: 2 })],
        // 안 오면
        [64.6, m(full, { w: 6.8, yaw: 18, pitch: 2, sy: 0.62 }), 'snap'], [65.9, m(full, { w: 6.4, yaw: 14, pitch: 2, sy: 0.62 })], [66.4, m(pc, { w: 5.2, yaw: 14, pitch: 6, sy: 0.55, z: 0.7 }), 'snap'], [68.9, m(pc, { w: 5.0, yaw: 9, pitch: 5, sy: 0.55, z: 0.7 })], [69.4, m(pc, { w: 5.0, yaw: -16, pitch: -5, sy: 0.55, z: 0.8 }), 'snap'], [71.9, m(pc, { w: 4.8, yaw: -11, pitch: -4, sy: 0.55, z: 0.8 })], [72.35, m(pc, { w: 4.75, yaw: 5, pitch: 2, sy: 0.55, z: 1 }), 'snap'], [74.9, m(pc, { w: 4.55, yaw: 0, pitch: 0, sy: 0.55, z: 1 })],
        [75.8, m(r.card, { w: 5.0, yaw: -14, pitch: 4, sy: 0.55 }), 'snap'], [78, m(r.call, { w: 4.5, yaw: -8, pitch: 2, sy: 0.55 })], [81.1, m(r.conf, { w: 4.4, yaw: 4, pitch: 0, sy: 0.55 })], [82, m(r.card, { w: 5.4, yaw: 12, pitch: 2, sy: 0.56 }), 'snap'], [83.6, m(r.card, { w: 5.2, yaw: 8, pitch: 2, sy: 0.56 })],
        // 급할 때
        [84.4, f(full, { w: 6.6, yaw: -24, pitch: -3, sy: 0.6 }), 'snap'], [86.2, f(full, { w: 6.2, yaw: -14, pitch: -1, sy: 0.6 })], [86.9, f(r.sos, { w: 4.7, yaw: -10, pitch: -2, sy: 0.58 }), 'snap'], [89.2, f(r.sos, { w: 4.45, yaw: -5, pitch: 0, sy: 0.58 })], [90.8, f(r.send, { w: 4.6, yaw: 9, pitch: 4, sy: 0.57 })], [93.3, f(r.send, { w: 4.4, yaw: 3, pitch: 2, sy: 0.57 })], [94.2, f(full, { w: 6.6, yaw: 14, pitch: 2, sy: 0.6 })], [95.6, f(full, { w: 6.8, yaw: 22, pitch: 2, sy: 0.6 })],
        [96.4, m(pc, { w: 5.2, yaw: -14, pitch: 4, sy: 0.5, z: 0.9 }), 'snap'], [97.6, m(pc, { w: 5.0, yaw: -10, pitch: 4, sy: 0.5, z: 0.9 })], [98.4, m([14, 180, 365, 110], { w: 6.0, yaw: 14, pitch: 5, sy: 0.55, z: 0.9 }), 'snap'], [103.6, m([14, 180, 365, 110], { w: 5.7, yaw: -8, pitch: 3, sy: 0.55, z: 0.9 })],
        [104.6, s(null, C, 0, { sy: 0.6, w: 11.4, yaw: -8, pitch: 4 }), 'snap'], [109, s(null, C, 0, { sy: 0.6, w: 11, yaw: 0, pitch: 2 })], [END, s(null, C, 0, { sy: 0.6, w: 10.8, yaw: 3, pitch: 2 })],
      ].map(([n, ...q]) => [n.a ?? mv(n), ...q]), B);
      const HIT = [2, 3, 8.2, 14, 18, 20, 28.1, 32, 44, 45, 48.3, 56, 60.3, 64.2, 66, 69, 72, 77.6, 81, 84.1, 89, 93, 96, 98.4, 105.5].map(b).concat([28.15, 31, 33, 37, 38].map(a)).sort((x, y) => x - y);
      const lay = (C, f) => C.map(([, z, ls]) => ls.map(([k, at, size, kind, color]) => ({ k, at: f(at), out: (z === 28 ? a(28) : f(z)) - 0.12, y: 400, size, kind, color }))), groups = [...lay(CAP, b), ...lay(CAP2, a)];
      const P1 = [-PX, PY + 0.35, PHONE.PD / 2 + 0.35], seg = K.seg, E = K.ease, smooth = K.smooth;
      const tint = (t) => { let i = 0; while (i + 1 < TINT.length && t >= b(TINT[i + 1][0])) i++; const q = seg(t, b(TINT[i][0]), b(TINT[i][0]) + 0.25), a = RGB[(TINT[i - 1] || TINT[i])[1]].split(','), c = RGB[TINT[i][1]].split(','); return a.map((x, k) => Math.round(K.lerp(+x, +c[k], q))).join(','); };
      return {
        update(t) {
          const sway = Math.sin(t * 1.3), turn = 1 - E.outBack(seg(t, b(0.2), b(2.2)), 1.1);
          fam.group.rotation.set(0.012 * Math.sin(t * 1.1), 0.06 + 0.02 * sway + turn * 2.7, 0); mine.group.rotation.set(0.012 * Math.sin(t * 1.0 + 1), -0.06 + 0.02 * Math.sin(t * 1.2 + 2) - turn * 2.7, 0);
          fam.group.position.y = PY + 0.03 * Math.sin(t * 1.5); mine.group.position.y = PY + 0.03 * Math.sin(t * 1.4 + 1.3);
          // 엔딩: 두 폰이 뒤로 벌어지며 물러나고 아이콘이 앞에
          const z = E.inOut(seg(t, b(104), b(105.6))); fam.group.position.x = -PX - 0.35 * z; mine.group.position.x = PX + 0.35 * z; fam.group.position.z = mine.group.position.z = -2.2 * z; fam.group.rotation.y += 0.35 * z; mine.group.rotation.y -= 0.35 * z;
          fam.update(t); mine.update(t);
          for (const [i, at] of [[i1, 2], [i2, 3]]) { const ph = i === i1 ? fam : mine, on = t >= b(at) - 0.28 && t < b(8.2); i.group.visible = on; if (!on) continue; const q = seg(t, b(at) - 0.28, b(at)), bn = t > b(at) ? 0.12 * Math.exp(-(t - b(at)) * 7) * Math.cos((t - b(at)) * 30) : 0, out = E.in(seg(t, b(7.5), b(8.1)));
            i.group.position.set(ph.group.position.x, ph.group.position.y + 0.3 + 5 * (1 - q) * (1 - q), PHONE.PD / 2 + 0.2 + 3.2 * (1 - q)); i.group.rotation.set(0.9 * (1 - q), ph.group.rotation.y, 0.4 * (1 - q)); i.group.scale.set((1 + bn) * (1 - out) + 1e-3, (1 - bn) * (1 - out) + 1e-3, 1 - out + 1e-3); }
          // 날개 달린 안부 아이콘: 가족 폰 → 내 폰
          { const u = seg(t, b(50), b(56)), on = t >= b(49.6) && t < b(56.1); fly.group.visible = on; if (on) { const e = smooth(0, 1, u), pop = E.outBack(seg(t, b(49.6), b(50.6))); const to = [PX, PY + PHONE.SH / 2 - 0.9, 0.5];
            fly.group.position.set(K.lerp(P1[0], to[0], e), K.lerp(P1[1], to[1], e) + 2.1 * Math.sin(Math.PI * e), P1[2] + 0.6 * pop + 1.5 * Math.sin(Math.PI * e)); fly.pose(Math.min(1, seg(t, b(50), b(51.4))), t * 13, 0.55); fly.group.rotation.set(0.12, 0.25 - 0.5 * e, -0.16 * Math.sin(Math.PI * 2 * e)); fly.group.scale.setScalar(Math.max(1e-3, pop * (1 - 0.45 * seg(t, b(55.4), b(56))))); } }
          // 이름표: 두 폰이 함께 보일 때만
          { const v = Math.max(seg(t, b(4), b(4.6)) * (1 - seg(t, b(7.6), b(8))), seg(t, b(48.4), b(49)) * (1 - seg(t, b(51.6), b(52.2))), seg(t, b(60.3), b(60.9)) * (1 - seg(t, b(63.6), b(64)))), e = E.outBack(v); for (const g of [tf, tm]) { g.visible = v > 0.01; g.scale.setScalar(Math.max(1e-3, e)); } }
          // 걸음수 카드: 떠오름 → 스위치와 함께 뒤집힘 → 내려감
          { const on = t >= a(32.3) && t < a(44); board.visible = tb.visible = on; if (on) { const up = K.spring(t - a(32.3), 1.9, 0.6), out = E.in(seg(t, a(43.3), a(43.9))), fl = E.outBack(seg(t, a(37.1), a(38.3)), 1.1), k = Math.max(1e-3, up * (1 - out)), hop = Math.sin(Math.PI * seg(t, a(37.1), a(38.1)));
            const p0 = fam.world(196.5, seeTop + 105, 1.0 + 0.9 * hop), p1 = fam.world(88, seeTop - 26, 1.25); board.position.set(p0[0], p0[1] + 0.03 * Math.sin(t * 2), p0[2]); board.rotation.set(-0.04, fam.group.rotation.y + Math.PI * fl, 0); board.scale.setScalar(k * 1.06);
            tb.position.set(p1[0], p1[1], p1[2]); tb.rotation.y = fam.group.rotation.y; tb.scale.setScalar(Math.max(1e-3, 0.5 * E.outBack(seg(t, a(32.8), a(33.4))) * (1 - out))); } }
          // 지도
          { const e = K.spring(Math.max(0, t - b(98)), 2.0, 0.5), out = E.in(seg(t, b(103.6), b(104))), on = t >= b(98) && t < b(104); map.visible = on; if (on) { const p0 = mine.world(196, 330, 0.9); map.position.set(p0[0], p0[1], p0[2]); map.scale.setScalar(Math.max(1e-3, e * (1 - out))); map.rotation.set(-0.12, mine.group.rotation.y - 0.04, 0);
            const d = E.outBounce(seg(t, b(98.8), b(100.2))); pin.position.set(0.1, -0.1 + 2.2 * (1 - d), 0.1); pin.rotation.x = 0.35; pin.visible = t > b(98.7); wave.forEach((w, i) => { const q = ((t - b(100)) / 1.1 + i * 0.5) % 1, v = t > b(100) ? 1 : 0; w.position.set(0.1, -0.1, 0.09); w.scale.setScalar(0.4 + 2.4 * q); w.material.opacity = v * 0.8 * (1 - q); }); } }
          // 엔딩 아이콘
          { const on = t >= b(104.4); iz.group.visible = on; if (on) { const q = seg(t, b(104.4), b(105.5)), bn = t > b(105.5) ? 0.1 * Math.exp(-(t - b(105.5)) * 6) * Math.cos((t - b(105.5)) * 26) : 0; iz.group.position.set(0, PY - 0.2 + 6 * (1 - q) * (1 - q) + 0.06 * Math.sin(t * 1.8), 2.4); iz.group.rotation.set(1.2 * (1 - q), 0.18 * Math.sin(t * 0.9) + 2 * (1 - q), 0); iz.group.scale.set(1 + bn, 1 - bn, 1); } }
          const alarm = Math.max(...[66, 69, 72].map((a, i) => (t >= b(a) ? (0.35 + 0.28 * i) * (0.55 + 0.45 * Math.exp(-(t - b(a)) * 3)) : 0)) ) * (1 - seg(t, b(80.8), b(81.8))), sosK = seg(t, b(96), b(96.3)) * 0.85 * (1 - seg(t, b(103.5), b(104.2)));
          st.wall.warm.value = Math.max(t < b(84) ? alarm : 0, sosK);
          const c = cam(t), sh = ANBU.shake(t, HIT, 0.055, 8), roll = t >= b(72) && t < b(75.2) ? 0.05 * (1 - seg(t, b(74.8), b(75.2))) : 0;
          ANBU.shoot(camera, c.pos, c.aim, 30, [sh[0], sh[1], sh[2] + roll]); K.focus(camera, c.aim, 0.035);
        },
        overlay(ctx, t, w, h) {
          const g = ctx.createLinearGradient(0, 0, 0, 760), c = tint(t); g.addColorStop(0, `rgba(${c},0.96)`); g.addColorStop(0.62, `rgba(${c},0.86)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, 760);
          for (const it of groups) { if (t < it[0].at - 0.05 || t > it[0].out + 0.3) continue; if (!it._laid) { KINE.layout(ctx, it); it._laid = true; } KINE.draw(ctx, t, w, h, it); }
          if (t < 0.4) KINE.cut(ctx, t, w, h, {}); KINE.fadeOut(ctx, t, w, h, b(END) - 0.5, b(END)); KINE.guides(ctx, w, h);
        },
      };
    },
    sound(k) {
      const p = (n, at, o) => k.play(n, b(at), o);
      p('whoosh', 0.2, { dur: 0.8, gain: 0.8 }); p('thud', 2, { gain: 0.9 }); p('thud', 3, { gain: 0.9, f: 150 }); p('swish', 7.9, { dur: 0.3 });
      for (const n of [11, 15.4, 29.6, 41.6, 75.4, 78.6, 86, 90.6]) p('pop', n, { f: 520, gain: 0.6 });
      for (const n of [14, 18, 32, 44, 77.6, 81, 89, 93]) { p('click', n, { gain: 1.4 }); p('tock', n, { gain: 0.7 }); }
      p('success', 19.7, { gain: 0.7 }); p('stamp', 20, { gain: 0.6 }); p('whoosh', 27.8, { dur: 0.5 });
      for (let i = 0; i < 7; i++) p('key', 34.5 + i * 0.5, { gain: 1.1 }); for (let i = 0; i < 3; i++) p('key', 38.4 + i * 0.8, { gain: 1.1 });
      // 걸음수 공개 장면
      const q = (n, at, o) => k.play(n, a(at), o);
      q('pop', 29.3, { f: 520, gain: 0.6 }); q('click', 31, { gain: 1.4 }); q('tock', 31, { gain: 0.7 }); q('pop', 32.3, { gain: 0.8 }); q('click', 37, { gain: 1.4 }); q('tock', 37, { gain: 0.7 }); q('swish', 37.1, { dur: 0.35, gain: 0.8 }); q('stamp', 38, { gain: 0.6 }); q('sparkle', 38.2, { n: 5, gain: 0.5 }); q('whoosh', 43.8, { dur: 0.5 });
      p('success', 45, { f: 'E6', gain: 0.8 }); p('whoosh', 48, { dur: 0.5 }); p('sparkle', 50, { n: 6, gain: 0.6 }); for (let i = 0; i < 6; i++) p('swish', 51 + i * 0.75, { dur: 0.22, gain: 0.35 }); p('ding', 56, { f: 'E6', gain: 1.0 }); p('ding', 56.25, { f: 'B6', gain: 0.7 });
      p('whoosh', 64, { dur: 0.45 }); p('impact', 66, { gain: 0.6 }); p('ding', 66, { f: 'A5', gain: 0.8 }); p('impact', 69, { gain: 0.75 }); p('ding', 69, { f: 'A5', gain: 0.8 }); p('impact', 72, { gain: 0.95 }); p('buzz', 72.1, { dur: 0.5, gain: 0.8 }); p('success', 81.3, { gain: 0.7 });
      p('whoosh', 83.8, { dur: 0.45 }); p('whoosh', 95.6, { dur: 0.45 }); p('impact', 96, { gain: 0.95 }); p('buzz', 96.1, { dur: 0.5, gain: 0.8 }); p('pop', 98, { gain: 0.8 }); p('tock', 99.6, { gain: 1 }); p('whoosh', 104, { dur: 0.6 }); p('impact', 105.5, { gain: 0.8 }); p('sparkle', 105.7, { n: 8, gain: 0.6 });
    },
  });
})();
