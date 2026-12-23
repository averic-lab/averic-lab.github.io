// 나를 위한 안부 서비스 — 뒷부분(11마디): 실제 앱 화면으로 보는 등록 4단계 + 스토어 검색. 곡 111.98 BPM, 1박 = 0.5358초
(function () {
  const B = ANBU.B, b = (n) => n * B, END = 48, Y = '#ffe08a', PK = '#ffd2c4';
  const CAP = [[0, 4, [['g1', 0.15, 84, 'slam'], ['g2', 1.2, 124, 'stamp', Y]]], [4, 10.3, [['h0', 4.2, 58, 'sl', PK], ['h1', 4.7, 88, 'slam']]], [10.3, 18.3, [['i0', 10.5, 58, 'sl', PK], ['i1', 11, 88, 'slam']]], [18.3, 25.3, [['j0', 18.5, 58, 'sl', PK], ['j1', 19, 96, 'slam']]], [25.3, 30.3, [['k0', 25.5, 58, 'sl', PK], ['k1', 26, 108, 'slam']]], [30.3, 36, [['l1', 30.6, 90, 'stamp', Y]]], [36, 999, [['z1', 36.3, 92, 'rise'], ['z2', 37.5, 150, 'stamp', Y]]]];
  registerStyle({ id: 'careB', name: 'Care setup', duration: b(END), koText: '', render: { samples: 32, ...WORLD.RENDER },
    async build(S) {
      const { THREE, camera, scene } = S, L = ANBU.S(), R = await PHONE.rects(), env = WORLD.env(S);
      WORLD.stage(S, env, { lo0: '0.260,0.050,0.045', lo1: '0.170,0.035,0.095', hi0: '1.0,0.36,0.22', hi1: '0.90,0.24,0.34', floor: '#1c0a14' });
      const X = {}; await Promise.all(['dash_empty', 'care_1a', 'care_1b', 'care_2a', 'care_2b', 'care_2c', 'care_3a', 'care_3b', 'care_4a', 'care_4b', 'care_5'].map(async (n) => { X[n] = await PHONE.shot(n, '6:02'); }));
      const letter = R.dash_empty.letter, day = R.care_1a.d5, d5 = R.care_1b.d5box; void day;
      const ok = { 1: R.care_1b.ok, 2: R.care_2c.ok, 3: R.care_3b.ok, 4: R.care_4b.ok }, trim = (q) => [q[0], q[1] + 8, q[2], 64];
      const contact = R.care_2c.contact, mail = [28, R.care_2b.mailText[1] - 16, 337, 57], msg = [28, R.care_3b.msg[1] - 13, 337, R.care_3b.msg[3] + 28], agree = R.care_4a.agree;
      const RT = ANBU.RTL(), tap = (n, q, fx0 = 0.8, fy = 0.62, fx = RT ? 1 - fx0 : fx0) => ({ at: b(n), x: q[0] + q[2] * fx, y: q[1] + q[3] * fy });
      const ph = PHONE.make(S, { env, frame: '#d8b9a6', back: '#c65b4a', ant: '0.60,0.50,0.44',
        screens: [[0, X.dash_empty, 'cut'], [b(3.6), X.care_1a, 'slide', 0.34], [b(6.5), X.care_1b, 'fade', 0.15], [b(10), X.care_2a, 'slide', 0.34], [b(12), X.care_2b, 'fade', 0.2], [b(14.2), X.care_2c, 'fade', 0.2], [b(18), X.care_3a, 'slide', 0.34], [b(19.4), X.care_3b, 'fade', 0.2], [b(25), X.care_4a, 'slide', 0.34], [b(27.6), X.care_4b, 'fade', 0.12], [b(30), X.care_5, 'fade', 0.3]],
        lifts: [{ at: b(0.5), out: b(3.65), press: b(3.6), tex: X.dash_empty, rect: letter, r: 14, z: 0.6, grow: 0.07, tilt: [-0.04, 0.06] },
          { at: b(6.5), out: b(9.0), tex: X.care_1b, rect: d5, r: 14, z: 0.4, dim: 0.12 }, { at: b(9.0), out: b(10.05), press: b(10), tex: X.care_1b, rect: trim(ok[1]), r: 18, dim: 0.12 },
          { at: b(12), out: b(14.2), tex: X.care_2b, rect: mail, r: 14, z: 0.45 }, { at: b(14.4), out: b(17), tex: X.care_2c, rect: contact, r: 14, z: 0.5 }, { at: b(17), out: b(18.05), press: b(18), tex: X.care_2c, rect: trim(ok[2]), r: 18, dim: 0.15 },
          { at: b(19.6), out: b(24), tex: X.care_3b, rect: msg, r: 14, z: 0.6, grow: 0.07, tilt: [-0.03, -0.06] }, { at: b(24), out: b(25.05), press: b(25), tex: X.care_3b, rect: trim(ok[3]), r: 18, dim: 0.15 },
          { at: b(29), out: b(30.05), press: b(30), tex: X.care_4b, rect: trim(ok[4]), r: 18, dim: 0.15 }],
        taps: [tap(3.6, R.dash_empty.letterStart, 0.9, 0.8), tap(6.4, d5, 0.75, 0.75), tap(10, trim(ok[1])), tap(18, trim(ok[2])), tap(25, trim(ok[3])), tap(27.5, agree, 0.055, 15.7 / agree[3]), tap(30, trim(ok[4]))] });
      const PY = 4.95; ph.group.position.set(0, PY, 0);
      const icon = await ANBU.loadIconImage(), iz = HERO.wingedIcon(S, icon, { size: 3.1, glow: 0.12 }); scene.add(iz.group); iz.group.children.forEach((c) => { if (c !== iz.tile) c.visible = false; });
      // 시작한 순간 떠오르는 하트들(시작 = 응원)
      const hs = new THREE.Shape(); hs.moveTo(0, -0.42); hs.bezierCurveTo(-0.62, 0.02, -0.5, 0.5, -0.2, 0.46); hs.bezierCurveTo(-0.08, 0.44, 0, 0.34, 0, 0.26); hs.bezierCurveTo(0, 0.34, 0.08, 0.44, 0.2, 0.46); hs.bezierCurveTo(0.5, 0.5, 0.62, 0.02, 0, -0.42);
      const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.14, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5, curveSegments: 24 }), hearts = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(hg, new THREE.MeshPhysicalMaterial({ color: ['#ff6b78', '#ffb25a', '#27b59f', '#7c8cf0'][i % 4], roughness: 0.35, clearcoat: 0.6, envMap: env })); m.castShadow = true; scene.add(m); return m; });
      const s = WORLD.shot, m = (q, o) => s(ph, q[0] + q[2] / 2, q[1] + q[3] / 2, o), full = [0, 0, 393, 852], C = [0, PY, 0];
      const cam = WORLD.rail([
        [0, m(full, { w: 7.4, yaw: 30, pitch: 4, sy: 0.62 })], [0.9, m(letter, { w: 5.6, yaw: 16, pitch: 4, sy: 0.55, z: 0.5 }), 'snap'], [3.3, m(letter, { w: 5.1, yaw: 6, pitch: 2, sy: 0.55, z: 0.5 })],
        [4.4, m([28, 90, 337, 250], { w: 5.6, yaw: -16, pitch: 4, sy: 0.55 }), 'snap'], [6.3, m([28, 150, 337, 150], { w: 5.0, yaw: -9, pitch: 2, sy: 0.55 })], [6.9, m([28, 190, 300, 100], { w: 4.5, yaw: 6, pitch: 3, sy: 0.53, z: 0.3 }), 'snap'], [8.8, m([28, 190, 300, 100], { w: 4.7, yaw: 9, pitch: 3, sy: 0.53 })], [9.5, m(ok[1], { w: 4.8, yaw: 2, pitch: 0, sy: 0.58 })], [10.2, m(ok[1], { w: 4.7, yaw: 1, pitch: 0, sy: 0.58 })],
        [10.7, m([28, 90, 337, 250], { w: 5.8, yaw: 18, pitch: 3, sy: 0.55 }), 'snap'], [11.8, m(mail, { w: 5.0, yaw: 10, pitch: 2, sy: 0.55 })], [14, m(mail, { w: 4.7, yaw: 4, pitch: 2, sy: 0.55 })], [14.9, m(contact, { w: 4.7, yaw: -13, pitch: 3, sy: 0.55, z: 0.4 }), 'snap'], [16.9, m(contact, { w: 4.6, yaw: -7, pitch: 2, sy: 0.55 })], [17.5, m(ok[2], { w: 4.9, yaw: -2, pitch: 0, sy: 0.6 })], [18.2, m(ok[2], { w: 4.8, yaw: -1, pitch: 0, sy: 0.6 })],
        [18.7, m([28, 180, 337, 250], { w: 5.8, yaw: -18, pitch: 3, sy: 0.55 }), 'snap'], [19.6, m([28, 300, 337, 250], { w: 5.4, yaw: -10, pitch: 3, sy: 0.55 })], [20.4, m(msg, { w: 5.0, yaw: 14, pitch: 4, sy: 0.54, z: 0.5 }), 'snap'], [23.8, m(msg, { w: 4.7, yaw: 5, pitch: 2, sy: 0.54, z: 0.5 })], [24.6, m(ok[3], { w: 4.9, yaw: 1, pitch: 0, sy: 0.6 })], [25.2, m(ok[3], { w: 4.8, yaw: 0, pitch: 0, sy: 0.6 })],
        [25.7, m([28, 90, 337, 330], { w: 6.0, yaw: 16, pitch: 3, sy: 0.56 }), 'snap'], [27.1, m([28, 300, 337, 200], { w: 5.2, yaw: 6, pitch: 2, sy: 0.56 })], [28.6, m([28, 380, 337, 200], { w: 5.0, yaw: -3, pitch: 1, sy: 0.56 })], [29.4, m(ok[4], { w: 4.8, yaw: -5, pitch: 0, sy: 0.6 })], [30.2, m(ok[4], { w: 4.7, yaw: -4, pitch: 0, sy: 0.6 })],
        [30.8, m([28, 130, 337, 260], { w: 6.4, yaw: -14, pitch: 3, sy: 0.57 }), 'snap'], [35.8, m([28, 160, 337, 260], { w: 6.0, yaw: 10, pitch: 2, sy: 0.57 })], [36.6, s(null, C, 0, { sy: 0.6, w: 9.4, yaw: -8, pitch: 4 }), 'snap'], [41, s(null, C, 0, { sy: 0.6, w: 9, yaw: 0, pitch: 2 })], [END, s(null, C, 0, { sy: 0.6, w: 8.8, yaw: 3, pitch: 2 })],
      ], B);
      const groups = CAP.map(([a, z, ls]) => ls.map(([k, at, size, kind, color]) => ({ k, text: (L.care.cap[k] || L.cap[k]), at: b(at), out: b(z) - 0.12, y: 400, size, kind, color }))), HIT = [1.2, 3.6, 6.4, 10, 14.4, 18, 20, 25, 27.5, 30, 37.5].map(b), E = K.ease, seg = K.seg;
      return {
        update(t) {
          const z = E.inOut(seg(t, b(36), b(37.6))); ph.group.rotation.set(0.012 * Math.sin(t * 1.1), 0.02 * Math.sin(t * 1.3) + 0.32 * z, 0); ph.group.position.set(0 * z, PY + 0.03 * Math.sin(t * 1.5), -2.4 * z); ph.update(t);
          hearts.forEach((h, i) => { const q = seg(t, b(30.1) + i * 0.07, b(30.1) + i * 0.07 + 2.4), on = q > 0 && q < 1; h.visible = on; if (!on) return; const a = (i / 12) * 6.283; h.position.set(Math.cos(a) * (2.2 + 1.3 * E.out(q)), PY - 0.6 + Math.sin(a) * 3.2 * E.out(q) + 2.6 * q, 0.7 + 1.1 * E.out(q)); h.scale.setScalar(0.8 * Math.min(1, q * 7, (1 - q) * 4)); h.rotation.set(0, Math.sin(t * 3 + i) * 0.7, Math.sin(t * 2 + i) * 0.3); });
          const on = t >= b(36.4); iz.group.visible = on; if (on) { const q = seg(t, b(36.4), b(37.5)), bn = t > b(37.5) ? 0.1 * Math.exp(-(t - b(37.5)) * 6) * Math.cos((t - b(37.5)) * 26) : 0; iz.group.position.set(0.0, PY - 0.2 + 6 * (1 - q) * (1 - q) + 0.06 * Math.sin(t * 1.8), 2.4); iz.group.rotation.set(1.2 * (1 - q), 0.18 * Math.sin(t * 0.9) + 2 * (1 - q), 0); iz.group.scale.set(1 + bn, 1 - bn, 1); }
          const c = cam(t), sh = ANBU.shake(t, HIT, 0.05, 8); ANBU.shoot(camera, c.pos, c.aim, 30, sh); K.focus(camera, c.aim, 0.035);
        },
        overlay(ctx, t, w, h) {
          const g = ctx.createLinearGradient(0, 0, 0, 760), c = '112,30,48'; g.addColorStop(0, `rgba(${c},0.96)`); g.addColorStop(0.62, `rgba(${c},0.86)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, 760);
          for (const it of groups) { if (t < it[0].at - 0.05 || t > it[0].out + 0.3) continue; if (!it._laid) { KINE.layout(ctx, it); it._laid = true; } KINE.draw(ctx, t, w, h, it); }
          KINE.cut(ctx, t, w, h, {}); KINE.fadeOut(ctx, t, w, h, b(END) - 0.5, b(END)); KINE.guides(ctx, w, h);
        } };
    },
    sound(k) {
      const p = (n, at, o) => k.play(n, b(at), o);
      p('pop', 0.5, { gain: 0.8 }); p('stamp', 1.2, { gain: 0.6 }); for (const n of [3.6, 6.4, 10, 18, 25, 27.5, 30]) { p('click', n, { gain: 1.4 }); p('tock', n, { gain: 0.7 }); } for (const n of [6.6, 9, 12, 14.4, 17, 19.6, 24, 29]) p('pop', n, { f: 540, gain: 0.55 });
      for (const n of [4, 10.4, 18.4, 25.4]) p('whoosh', n, { dur: 0.35, gain: 0.6 }); p('typing', 19.3, { n: 7, rate: 0.07, gain: 0.8 }); p('success', 30.3, { f: 'E6', gain: 0.9 }); p('sparkle', 30.6, { n: 8, gain: 0.6 }); p('whoosh', 36, { dur: 0.6 }); p('impact', 37.5, { gain: 0.8 }); p('sparkle', 37.7, { n: 8, gain: 0.6 });
    } });
})();
