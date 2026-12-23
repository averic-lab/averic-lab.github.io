// 사용설명 3D — 무대. 왼쪽(가족 폰) = 청록, 오른쪽(내 폰) = 남색. 앱 온보딩의 역할색과 같다.
(function () {
  const W = {}; window.WORLD = W;
  W.TEAL = '#00897b'; W.INDIGO = '#4355b9';
  W.env = (S) => K.env(S, { top: '#59616f', horizon: '#2c3340', bottom: '#0d1016', intensity: 1.35, blur: 0.012, panels: [
    { pos: [-17, 9, 9], size: [2.2, 26], color: '#fff3e2', power: 9 }, { pos: [17, 8, 8], size: [1.4, 26], color: '#e4ecff', power: 8 },
    { pos: [-9, 6, -15], size: [1.6, 22], color: '#c9fff2', power: 7 }, { pos: [9, 6, -15], size: [1.6, 22], color: '#ccd6ff', power: 7 },
    { pos: [0, 24, 6], size: [22, 7], color: '#fff8ee', power: 5 }, { pos: [6, 15, 20], size: [9, 1.6], color: '#ffffff', power: 2.2 },
  ] });
  // 배경 벽(역할색이 가운데에서 섞인다) + 옅은 반사 바닥
  W.stage = (S, env, o = {}) => {
    const { THREE, scene } = S;
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), new THREE.ShaderMaterial({ depthWrite: false,
      uniforms: { split: { value: o.split ?? 0 }, warm: { value: 0 }, lum: { value: 1 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec3 vP; uniform float split, warm, lum;
        void main(){ float m = smoothstep(-5.0, 5.0, vP.x - split);
          vec3 lo = mix(vec3(${o.lo0 || '0.004,0.075,0.066'}), vec3(${o.lo1 || '0.018,0.030,0.135'}), m), hi = mix(vec3(${o.hi0 || '0.03,0.50,0.42'}), vec3(${o.hi1 || '0.13,0.21,0.80'}), m);
          float gx = mix(-7.0, 7.0, m), d = length(vec2((vP.x - gx) * 0.8, vP.y - 7.5)) / 15.0; float g = exp(-d * d * 2.2);
          vec3 c = mix(lo, hi, g * 0.85); c = mix(c, vec3(0.62,0.10,0.09) * (0.18 + g), warm); 
          c *= mix(0.16, 1.0, smoothstep(0.0, 8.0, vP.y));
          gl_FragColor = vec4(c * lum, 1.0); }` }));
    wall.position.set(0, 20, -13); scene.add(wall);
    K.mirrorFloor(S, { y: 0, color: o.floor || '#0a1024', roughness: 0.34, surfaceRoughness: 0.5, strength: 0.75, fresnel: true, resolution: 0.5, size: 160, material: { envMap: env, envMapIntensity: 0.12 } });
    K.spot(S, { pos: [-8, 17, 16], target: [0, 4, 0], color: '#fff1dc', power: 1500, angle: 0.6, penumbra: 0.9, soft: 1.2 });
    K.spot(S, { pos: [10, 13, 13], target: [0, 4, 0], color: '#dfe8ff', power: 700, angle: 0.6, penumbra: 1, shadow: false });
    K.skyLight(S, { color: '#cdd8ff', power: 0.7, size: 12, center: [0, 4, 0] });
    return { wall: wall.material.uniforms };
  };
  // 카메라 키: 폰 화면의 한 점(pt)을 화면 높이 sy(0 위~1 아래)에 두고, 가로 w 단위가 보이게. yaw·pitch(도)로 비스듬히
  W.shot = (phone, x, y, { w = 5, yaw = 0, pitch = 0, sy = 0.56, sx = 0.5, fov = 30, z = 0 } = {}) => {
    const T = Array.isArray(x) ? x : phone.world(x, y, z), h = w * 16 / 9, d = h / 2 / Math.tan(fov * Math.PI / 360), a = yaw * Math.PI / 180, b = pitch * Math.PI / 180;
    const aim = [T[0] - (sx - 0.5) * w * Math.cos(a), T[1] + (sy - 0.5) * h, T[2] + (sx - 0.5) * w * Math.sin(a)];
    return { pos: [aim[0] + d * Math.sin(a) * Math.cos(b), Math.max(0.25, aim[1] + d * Math.sin(b)), aim[2] + d * Math.cos(a) * Math.cos(b)], aim };
  };
  // [[박, shot, ease?], …] → (t) => { pos, aim }
  W.rail = (keys, B) => { const p = ANBU.path(keys.map(([t, s, e]) => [t * B, s.pos, e])), a = ANBU.path(keys.map(([t, s, e]) => [t * B, s.aim, e])); return (t) => ({ pos: p(t), aim: a(t) }); };
  W.RENDER = { shutter: 0.45, tone: 'neutral', exposure: 1.0, bloom: 0.18, bloomThreshold: 1.45, vignette: 0.22, grain: 0.006, fov: 30, near: 0.05, far: 300, background: '#0a1024' };
  W.family = { frame: '#c9b89a', back: '#0d7f73', ant: '0.55,0.50,0.42' };
  W.mine = { frame: '#8f97ab', back: '#33438f', ant: '0.36,0.39,0.47' };
})();
