// 사용설명 3D — 실제 폰처럼 보이는 폰 한 대(두 편 공용).
// 화면 = 실제 앱 화면 캡처(shots/<언어>/*.png, 393×852pt ×3). 자리(rects.json)로 줌·탭·떠오름 위치를 계산한다.
// 화면 비율은 캡처와 같다(0.4613). 특정 회사 폰을 흉내 내지 않는 일반형: 금속 테두리·안테나 선·버튼 틈·
// 펀치홀·수화구·충전 단자·뒷면 카메라 섬. 화면 위에는 유리 반사층을 더한다.
(function () {
  const PH = {}; window.PHONE = PH;
  const PT = [393, 852], SW = 3.86, SH = SW * PT[1] / PT[0], SR = 0.5;
  const PW = SW + 0.32, PHH = SH + 0.32, PD = 0.4, PR = 0.66, FZ = PD / 2 + 0.012;
  Object.assign(PH, { PT, SW, SH, PW, PH: PHH, PD });
  const F = '"Noto Sans KR"';
  const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('img ' + src)); i.src = src; });
  PH.img = img;
  // 상태 표시줄(시각·신호·배터리)을 화면 위 44pt 에 그린다
  const status = (c, time, ink) => {
    c.save(); c.scale(3, 3); c.fillStyle = ink; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = `700 15.5px ${F}`; c.fillText(time, 30, 24);
    for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(309 + i * 4.6, 28.5 - (3.5 + i * 2.6), 3.1, 3.5 + i * 2.6, 0.9); c.fill(); }
    c.beginPath(); c.roundRect(336, 17.5, 22, 11.5, 3.6); c.lineWidth = 1.1; c.globalAlpha = 0.45; c.strokeStyle = ink; c.stroke(); c.globalAlpha = 1;
    c.beginPath(); c.roundRect(337.9, 19.4, 15.5, 7.7, 2); c.fill(); c.globalAlpha = 0.45; c.beginPath(); c.roundRect(359.2, 21, 1.6, 4.5, 0.8); c.fill();
    c.restore();
  };
  PH.tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
  // 앱 화면 한 장 → 텍스처
  PH.shot = async (name, time = '6:02', ink = '#1a1c1c') => { const i = await img(`shots/${window.LANG}/${name}.png`); const t = PH.tex(1179, 2556, (c) => { c.drawImage(i, 0, 0); status(c, time, ink); }); t.userData = { img: i }; return t; };
  PH.wall = (a, b, time) => PH.tex(1179, 2556, (c, w, h) => { const g = c.createLinearGradient(0, 0, w * 0.6, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.10)'; for (const [x, y, r] of [[0.9, 0.12, 0.45], [0.05, 0.62, 0.5], [0.85, 0.92, 0.4]]) { c.beginPath(); c.arc(x * w, y * h, r * w, 0, 7); c.fill(); } status(c, time, '#ffffff'); });
  // 알림 카드(앱 이름·지금·제목·본문은 실제 문구) → { tex, h(pt) }
  PH.card = (icon, { title, body, app, now }) => {
    const W = 365, c0 = document.createElement('canvas').getContext('2d'); c0.font = `500 45px ${F}`; const lines = ANBU.wrap(c0, body, (W - 78) * 3); c0.font = `800 48px ${F}`; const tl = ANBU.wrap(c0, title, (W - 78) * 3);
    const h = 40 + tl.length * 21 + lines.length * 20 + 14;
    const tex = PH.tex(W * 3, Math.round(h * 3), (c) => {
      c.scale(3, 3); c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, h);
      const rtl = ANBU.RTL(), ix = rtl ? W - 50 : 14, x = rtl ? W - 62 : 62;
      c.save(); c.beginPath(); c.roundRect(ix, 15, 36, 36, 9); c.clip(); c.drawImage(icon, ix, 15, 36, 36); c.restore();
      c.textBaseline = 'middle'; c.textAlign = rtl ? 'right' : 'left';
      c.fillStyle = '#6b6f76'; c.font = `600 12.5px ${F}`; c.fillText(`${app} · ${now}`, x, 23);
      c.fillStyle = '#14161a'; c.font = `800 16px ${F}`; tl.forEach((l, i) => c.fillText(l, x, 44 + i * 21));
      c.fillStyle = '#33373e'; c.font = `500 15px ${F}`; lines.forEach((l, i) => c.fillText(l, x, 44 + tl.length * 21 + i * 20));
    });
    return { tex, w: W, h };
  };
  const glsl = (x) => (Number.isInteger(x) ? x.toFixed(1) : String(x));
  // 금속 테두리: 안테나 선·버튼 둘레 틈·아래 충전 단자와 스피커 구멍을 재질 안에서 그린다
  const frameMat = (o) => {
    const m = new THREE.MeshStandardMaterial({ color: o.frame, roughness: 0.27, metalness: 1, envMap: o.env, envMapIntensity: 1.15 });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vO;
        float rr(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
        float hsh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`)
        .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        { vec3 p = vO; float hw = ${glsl(PW / 2)}, hh = ${glsl(PHH / 2)};
          roughnessFactor += 0.05 * (hsh(floor(vec2(p.x + p.y, p.z * 3.0) * 160.0)) - 0.5);
          float side = step(hw - 0.3, abs(p.x)), cap = step(hh - 0.3, abs(p.y));
          float ant = max(side * (1.0 - smoothstep(0.022, 0.028, abs(abs(p.y) - (hh - 1.0)))), cap * (1.0 - smoothstep(0.022, 0.028, abs(abs(p.x) - (hw - 0.92)))));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${o.ant || '0.62,0.63,0.66'}), ant); metalnessFactor = mix(metalnessFactor, 0.0, ant); roughnessFactor = mix(roughnessFactor, 0.6, ant);
          float dark = 0.0;
          if (p.y < -hh + 0.06) { dark = max(dark, 1.0 - smoothstep(-0.008, 0.008, rr(p.xz, vec2(0.27, 0.075), 0.075)));
            for (int i = 0; i < 5; i++) { float x = 0.56 + float(i) * 0.15; dark = max(dark, 1.0 - smoothstep(0.036, 0.046, length(vec2(abs(p.x) - x, p.z)))); } }
          if (abs(p.x) > hw - 0.05) { vec2 q = p.yz; float d = p.x > 0.0 ? rr(q - vec2(1.35, 0.0), vec2(0.58, 0.115), 0.115) : min(rr(q - vec2(1.98, 0.0), vec2(0.4, 0.115), 0.115), rr(q - vec2(1.02, 0.0), vec2(0.4, 0.115), 0.115));
            dark = max(dark, 1.0 - smoothstep(-0.006, 0.006, d)); }
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.008), dark); metalnessFactor = mix(metalnessFactor, 0.0, dark); roughnessFactor = mix(roughnessFactor, 0.85, dark);
        }`);
    };
    return m;
  };
  // 화면(발광): 두 장 사이 전환(slide·fade·up) + 어둡게(dim)
  const screenMat = () => new THREE.ShaderMaterial({
    uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 }, mode: { value: 0 }, gain: { value: 1.24 }, dim: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D a, b; uniform float k, gain, dim; uniform int mode;
      void main(){ vec2 u = vUv; vec3 c;
        if (k <= 0.0) c = texture2D(a, u).rgb; else if (k >= 1.0) c = texture2D(b, u).rgb;
        else if (mode == 1) { float e = 1.0 - k; if (u.x > e) c = texture2D(b, vec2(u.x - e, u.y)).rgb; else c = texture2D(a, vec2(u.x + 0.3 * k, u.y)).rgb * (1.0 - 0.35 * k); float s = smoothstep(0.0, 0.06, e - u.x); if (u.x < e) c *= 0.75 + 0.25 * s; }
        else c = mix(texture2D(a, u).rgb, texture2D(b, u).rgb, k);
        gl_FragColor = vec4(c * gain * (1.0 - dim), 1.0); }`,
  });
  const clip = (g) => { g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); };
  // o: { env, frame, back, screens:[[초, 텍스처, 'slide'|'fade'|'cut', 길이]], lifts, taps, pushes }
  PH.make = (S, o) => {
    const g = new THREE.Group(); S.scene.add(g);
    const add = (geo, mat, x = 0, y = 0, z = 0, p = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
    const metal = frameMat(o), plain = new THREE.MeshStandardMaterial({ color: o.frame, roughness: 0.25, metalness: 1, envMap: o.env, envMapIntensity: 1.15 });
    const black = new THREE.MeshPhysicalMaterial({ color: '#020203', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMap: o.env, envMapIntensity: 0.9 });
    add(HERO.slab(THREE, PW, PHH, PR, PD, 0.075, 48), metal);
    add(HERO.slab(THREE, PW - 0.1, PHH - 0.1, PR - 0.05, 0.06, 0.028, 48), black, 0, 0, FZ - 0.03 - 0.001);
    // 버튼: 오른쪽 전원, 왼쪽 음량 둘
    add(K.roundedBox(0.1, 1.08, 0.17, 0.045, 5), plain, PW / 2 + 0.004, 1.35, 0); for (const y of [1.98, 1.02]) add(K.roundedBox(0.1, 0.72, 0.17, 0.045, 5), plain, -PW / 2 - 0.004, y, 0);
    // 화면
    const sm = screenMat(), scr = add(K.roundedRect(SW, SH, SR, 24), sm, 0, 0, FZ + 0.001);
    // 펀치홀(렌즈 고리)·수화구
    const hy = SH / 2 - 22 / PT[1] * SH; add(new THREE.CircleGeometry(0.088, 40), new THREE.MeshBasicMaterial({ color: '#030304' }), 0, hy, FZ + 0.0016);
    add(new THREE.RingGeometry(0.044, 0.054, 40), new THREE.MeshBasicMaterial({ color: '#1b2436' }), 0, hy, FZ + 0.002); add(new THREE.CircleGeometry(0.026, 30), new THREE.MeshBasicMaterial({ color: '#0e1a3c' }), 0, hy, FZ + 0.002); add(new THREE.CircleGeometry(0.009, 16), new THREE.MeshBasicMaterial({ color: '#9fb6ff' }), 0.012, hy + 0.012, FZ + 0.0024);
    add(K.roundedRect(0.62, 0.03, 0.015, 8), new THREE.MeshBasicMaterial({ color: '#16181c' }), 0, SH / 2 + 0.062, FZ + 0.0012);
    // 유리 반사층
    const refl = add(K.roundedRect(PW - 0.17, PHH - 0.17, PR - 0.085, 24), new THREE.MeshPhysicalMaterial({ color: '#000000', roughness: 0.07, clearcoat: 0.6, clearcoatRoughness: 0.02, envMap: o.env, envMapIntensity: o.refl ?? 0.55, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, FZ + 0.003);
    // 뒷면: 무광 유리 + 카메라 섬
    const bm = new THREE.MeshPhysicalMaterial({ color: o.back, roughness: 0.42, metalness: 0.15, clearcoat: 0.35, clearcoatRoughness: 0.35, envMap: o.env });
    add(HERO.slab(THREE, PW - 0.1, PHH - 0.1, PR - 0.05, 0.06, 0.028, 48), bm, 0, 0, -FZ + 0.031);
    const isl = new THREE.Group(); isl.position.set(PW / 2 - 1.18, PHH / 2 - 1.18, -PD / 2 - 0.05); g.add(isl);
    add(HERO.slab(THREE, 1.82, 1.82, 0.52, 0.12, 0.045, 32), bm, 0, 0, 0, isl);
    const lensG = new THREE.MeshPhysicalMaterial({ color: '#05060c', roughness: 0.03, clearcoat: 1, envMap: o.env, envMapIntensity: 1.6 });
    for (const [x, y] of [[0.42, 0.42], [0.42, -0.42], [-0.42, 0]]) {
      const l = new THREE.Group(); l.position.set(x, y, -0.06); l.rotation.y = Math.PI; isl.add(l);
      const ring = add(new THREE.CylinderGeometry(0.355, 0.37, 0.13, 56), plain, 0, 0, 0.05, l); ring.rotation.x = Math.PI / 2;
      const gl = add(new THREE.CylinderGeometry(0.305, 0.305, 0.02, 56), lensG, 0, 0, 0.115, l); gl.rotation.x = Math.PI / 2;
      add(new THREE.RingGeometry(0.17, 0.2, 48), new THREE.MeshStandardMaterial({ color: '#2a2f3c', roughness: 0.3, metalness: 1, envMap: o.env }), 0, 0, 0.127, l); add(new THREE.CircleGeometry(0.12, 40), new THREE.MeshPhysicalMaterial({ color: '#0c1230', roughness: 0.05, clearcoat: 1, envMap: o.env, envMapIntensity: 2 }), 0, 0, 0.127, l);
    }
    const fl = add(new THREE.CircleGeometry(0.12, 32), new THREE.MeshStandardMaterial({ color: '#fff3d6', roughness: 0.3, emissive: '#fff3d6', emissiveIntensity: 0.25 }), -0.45, 0.55, -0.0615, isl); fl.rotation.y = Math.PI;
    clip(g); scr.castShadow = refl.castShadow = false;
    const px = (x) => (x / PT[0] - 0.5) * SW, py = (y) => (0.5 - y / PT[1]) * SH, u = SW / PT[0];
    const shadowT = PH.tex(256, 256, (c) => { c.filter = 'blur(26px)'; c.fillStyle = 'rgba(10,14,30,1)'; c.beginPath(); c.roundRect(52, 52, 152, 152, 24); c.fill(); });
    const shadow = (w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.0 + 0.95, h + 0.95), new THREE.MeshBasicMaterial({ map: shadowT, transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = 2; g.add(m); return m; };
    // 떠오르는 조각: 화면의 rect(pt) 부분을 잘라 두께 있는 판으로. at~out 동안 뜨고 press 에 눌린다
    const piece = (tex, rect, r, map, color) => {
      const [x, y, w, h] = rect, geo = K.roundedRect(w * u, h * u, r * u, 14), uv = geo.attributes.uv;
      if (map) for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i) * w) / PT[0], 1 - (y + (1 - uv.getY(i)) * h) / PT[1]);
      const p = new THREE.Group(); g.add(p);
      const side = new THREE.Mesh(HERO.slab(THREE, w * u + (color ? 0.09 : 0), h * u + (color ? 0.09 : 0), r * u + (color ? 0.045 : 0), 0.07, 0.02, 14), new THREE.MeshStandardMaterial({ color: color || '#f3ead2', emissive: color || '#000000', emissiveIntensity: color ? 0.45 : 0, roughness: 0.6, envMap: o.env, envMapIntensity: 0.5 })); side.position.z = -0.036; side.castShadow = true; p.add(side);
      const face = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.3, 1.3, 1.3) })); face.position.z = 0.002; p.add(face);
      p.position.set(px(x + w / 2), py(y + h / 2), 0); return { p, face, sh: shadow(w * u, h * u), w: w * u, h: h * u };
    };
    const lifts = (o.lifts || []).map((l) => ({ ...l, ...piece(l.tex, l.rect, l.r ?? 16, true) }));
    const pushes = (o.pushes || []).map((q) => ({ ...q, ...piece(q.card.tex, [14, q.y || 50, q.card.w, q.card.h], 22, false, q.side) }));
    // 손가락 자리 표시: 흰 원 + 퍼지는 고리
    const tapG = new THREE.Group(); g.add(tapG);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.27, 48), new THREE.MeshBasicMaterial({ color: '#1a2350', transparent: true, opacity: 0, depthWrite: false })), rim = new THREE.Mesh(new THREE.RingGeometry(0.27, 0.315, 56), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })), rip = new THREE.Mesh(new THREE.RingGeometry(0.29, 0.33, 56), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
    for (const m of [dot, rim, rip]) { m.renderOrder = 6; tapG.add(m); }
    const E = K.ease, seg = K.seg;
    return {
      group: g, px, py, u, scr: sm, lifts, pushes,
      world(x, y, z = 0) { g.updateMatrixWorld(true); const v = new THREE.Vector3(px(x), py(y), FZ + z).applyMatrix4(g.matrixWorld); return [v.x, v.y, v.z]; },
      at(rect, z) { return this.world(rect[0] + rect[2] / 2, rect[1] + rect[3] / 2, z); },
      update(t) {
        // 화면 전환
        const sc = o.screens; let i = 0; while (i + 1 < sc.length && t >= sc[i + 1][0]) i++;
        const cur = sc[i], prev = sc[i - 1]; const len = cur[3] || 0.32, kk = cur[2] === 'cut' || !prev ? 1 : E.inOut ? E.inOut(seg(t, cur[0], cur[0] + len)) : seg(t, cur[0], cur[0] + len);
        sm.uniforms.a.value = (prev || cur)[1]; sm.uniforms.b.value = cur[1]; sm.uniforms.k.value = Math.max(1e-6, kk); sm.uniforms.mode.value = cur[2] === 'slide' ? 1 : 0;
        let dim = 0;
        for (const l of lifts) {
          const up = E.outBack(seg(t, l.at, l.at + 0.4)) * (1 - E.in(seg(t, l.out - 0.16, l.out))), on = t >= l.at && t < l.out; l.p.visible = l.sh.visible = on && up > 0.002; if (!on) continue;
          const pr = l.press == null ? 0 : seg(t, l.press - 0.1, l.press) * (1 - seg(t, l.press + 0.05, l.press + 0.22)), z = (l.z ?? 0.34) * up * (1 - 0.82 * pr);
          l.p.position.z = FZ + 0.045 + z; const s = 1 + (l.grow ?? 0.05) * up * (1 - 0.6 * pr); l.p.scale.setScalar(s); l.p.rotation.set(l.tilt ? l.tilt[0] * up : 0, l.tilt ? l.tilt[1] * up : 0, 0);
          l.sh.position.set(l.p.position.x + 0.05 * up, l.p.position.y - 0.14 * up, FZ + 0.004); l.sh.material.opacity = 0.5 * Math.min(1, up); dim = Math.max(dim, (l.dim ?? 0.15) * Math.min(1, up));
        }
        for (const q of pushes) {
          const on = t >= q.at && (q.out == null || t < q.out); q.p.visible = q.sh.visible = on; if (!on) continue;
          const up = K.spring(t - q.at, 2.1, 0.55), gone = q.out == null ? 0 : E.in(seg(t, q.out - 0.2, q.out)); const y0 = py((q.y || 50) + q.card.h / 2);
          q.p.position.set(0, y0 + (1 - up) * 1.5 + gone * 1.6, FZ + 0.05 + (q.z ?? 0.42) * Math.min(1.15, up) * (1 - gone)); q.p.scale.setScalar((q.s ?? 1.04) * (0.6 + 0.4 * Math.min(1.1, up)) * (1 - 0.3 * gone)); q.p.rotation.x = 0.5 * (1 - up);
          q.sh.position.set(0.05, q.p.position.y - 0.2, FZ + 0.004); q.sh.material.opacity = 0.55 * Math.min(1, up) * (1 - gone); dim = Math.max(dim, (q.dim ?? 0.13) * Math.min(1, up) * (1 - gone));
        }
        sm.uniforms.dim.value = dim;
        // 탭
        let any = false;
        for (const p of o.taps || []) { const d = t - p.at; if (d < -0.42 || d > 0.5) continue; any = true;
          const come = E.out(seg(d, -0.42, -0.1)), pr = seg(d, -0.1, 0) * (1 - seg(d, 0.05, 0.2)), go = seg(d, 0.12, 0.4);
          tapG.position.set(px(p.x) + (1 - come) * 0.5, py(p.y) - (1 - come) * 0.7, FZ + 0.62 - 0.12 * pr); const s = 1.35 - 0.35 * come - 0.2 * pr; dot.scale.setScalar(s); rim.scale.setScalar(s);
          dot.material.opacity = 0.38 * come * (1 - go); rim.material.opacity = 0.95 * come * (1 - go); const q = seg(d, 0, 0.45); rip.scale.setScalar(1 + 2.4 * E.out(q)); rip.material.opacity = d < 0 ? 0 : 0.95 * (1 - q); }
        tapG.visible = any;
      },
    };
  };
  PH.rects = async () => (await fetch(`shots/${window.LANG}/rects.json?v=` + Date.now())).json();
})();
