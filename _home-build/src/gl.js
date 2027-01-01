/* 그리기 엔진(WebGL2). 셰이더 한 벌을 #define으로 나눠 쓰고, 물체 하나 = vec4 9개 + 그리기 1번.
   구운 모양은 정점 16바이트(위치 int16·법선 int8·색 uint8)라 그대로 GPU에 올린다 */
A.GL = (cv, { hq } = {}) => {
  const gl = self.GL0; if (!gl) throw 0;
  const T = A.T, G = { info: { render: { calls: 0, triangles: 0, shadow: 0 } } }, FS = 44;
  const HEAD = `#version 300 es
precision highp float;precision highp sampler2DShadow;precision highp sampler2D;
#ifdef SOFT
#define SHT sampler2D
float sT(sampler2D s,vec3 c){ivec2 m=textureSize(s,0);vec2 p=c.xy*vec2(m)-.5,f=fract(p);ivec2 i=ivec2(floor(p)),n=m-1,z=ivec2(0);
#define D(x,y) step(c.z,texelFetch(s,clamp(i+ivec2(x,y),z,n),0).r)
return mix(mix(D(0,0),D(1,0),f.x),mix(D(0,1),D(1,1),f.x),f.y);}
#else
#define SHT sampler2DShadow
#define sT texture
#endif
layout(std140) uniform F{mat4 VP,SM,RM;vec4 cam,sunD,sunC,filD,filC,hemS,hemG,fogC,fogP,lamP,lamC,spoP,spoD,spoC,spoK,misc;};
`;
  const VS = HEAD + `
layout(location=0) in vec4 p;layout(location=1) in vec4 n;layout(location=2) in vec4 c;
uniform vec4 o[9];out vec3 wp;out vec3 vn;out vec3 vc;out vec4 sp;out vec2 uv;
#ifdef SPOT
out vec4 rp;
#endif
layout(location=3) in vec4 ip;layout(location=4) in vec4 iq;layout(location=5) in vec4 ic;
#ifdef THREAD
uniform vec4 pth[15],th[3];
float g(float x,float a,float w,float h){x=(x-a)/w;return h*exp(-x*x);}
vec3 at(float u){float x=u*12.,i=clamp(floor(x),0.,11.),f=x-i;int k=int(i);vec3 A=pth[k].xyz,B=pth[k+1].xyz,C=pth[k+2].xyz,D=pth[k+3].xyz;
vec3 q=.5*(2.*B+(C-A)*f+(2.*A-5.*B+4.*C-D)*f*f+(3.*B-A-3.*C+D)*f*f*f);q.y-=th[0].w*4.*u*(1.-u);
x=(u-th[1].x)/th[1].y;if(abs(x)<1.6)q.y+=th[1].z*(g(x,-.62,.13,.16)+g(x,-.13,.05,-.22)+g(x,0.,.065,1.)+g(x,.14,.06,-.38)+g(x,.6,.17,.26));return q;}
#endif
void main(){
#ifdef THREAD
float i=p.x,N=th[1].w,d=(th[0].y-th[0].x)/N,u=th[0].x+d*i,a=p.y;vec3 P=at(u),t=normalize(at(u+(i<N?d:0.))-at(u-(i>0.?d:0.))),s=normalize(cross(t,abs(t.y)>.96?vec3(0,0,1):vec3(0,1,0))),b=cross(s,t);
vn=s*cos(a)+b*sin(a);wp=P+vn*th[0].z*(i==0.||i==N?.02:1.);vc=o[6].rgb;uv=vec2(0);
#else
vec4 P=vec4(p.xyz,1.);vec3 m=n.xyz;
vec3 q=P.xyz*o[8].xyz*vec3(ip.w,ic.w*8.,ip.w);P.xyz=q+2.*cross(iq.xyz,cross(iq.xyz,q)+iq.w*q);m/=vec3(ip.w,ic.w*8.,ip.w);m+=2.*cross(iq.xyz,cross(iq.xyz,m)+iq.w*m);P.xyz+=ip.xyz;
wp=vec3(dot(o[0],P),dot(o[1],P),dot(o[2],P));vn=vec3(dot(o[3].xyz,m),dot(o[4].xyz,m),dot(o[5].xyz,m));
if(mod(o[7].w,2.)>.5){uv=(c.xy+c.zw*256.)*(255./65535.);vc=o[6].rgb;}else{uv=vec2(0);vc=c.rgb*c.rgb*1.5*o[6].rgb*ic.rgb*ic.rgb;}
#endif
#ifdef DEPTH
gl_Position=VP*vec4(wp,1.);
#else
vn=normalize(vn);vec4 w=vec4(wp+vn*sunD.w,1.);sp=SM*w;
#ifdef SPOT
rp=RM*vec4(wp,1.);
#endif
gl_Position=VP*vec4(wp,1.);
#endif
}`;
  const FRAG = HEAD + `
#ifdef DEPTH
void main(){}
#else
uniform vec4 o[9];in vec3 wp;in vec3 vn;in vec3 vc;in vec4 sp;in vec2 uv;out vec4 F0;uniform SHT sh;
uniform sampler2D tx;
#ifdef SPOT
in vec4 rp;uniform SHT rs;
#endif
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(.41666))-.055,step(.0031308,c));}
float shade(){vec3 c=sp.xyz;c.z+=misc.x;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;float e=misc.y;
#ifdef HQ
float r=sT(sh,c)*2.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)r+=sT(sh,c+vec3(float(i),float(j),0.)*e);return r/11.;
#else
return .25*(sT(sh,c+vec3(-.75*e,-.25*e,0.))+sT(sh,c+vec3(.25*e,-.75*e,0.))+sT(sh,c+vec3(.75*e,.25*e,0.))+sT(sh,c+vec3(-.25*e,.75*e,0.)));
#endif
}
#ifdef HQ
float spec(vec3 N,vec3 V,vec3 L,float nl){float a=max(o[5].w,.0525);a*=a;float a2=a*a;vec3 H=normalize(V+L);float nh=clamp(dot(N,H),0.,1.),nv=clamp(dot(N,V),0.,1.),vh=clamp(dot(V,H),0.,1.),d=nh*nh*(a2-1.)+1.;return nl*a2/(d*d)*(.04+.96*exp2((-5.55473*vh-6.98316)*vh))*.5/max(nl*sqrt(a2+(1.-a2)*nv*nv)+nv*sqrt(a2+(1.-a2)*nl*nl),1e-6);}
#endif
void main(){vec3 C=vc;float al=o[6].a;
vec4 t=texture(tx,uv);C*=t.rgb;al*=t.a;if(o[7].w<1.5){
vec3 N=normalize(vn);if(o[3].w>0.&&!gl_FrontFacing)N=-N;vec3 L=mix(hemG.rgb,hemS.rgb,N.y*.5+.5),S=vec3(0);float d=max(dot(N,sunD.xyz),0.),e=max(dot(N,filD.xyz),0.);if(d>0.&&o[4].w>0.)d*=shade();L+=sunC.rgb*d+filC.rgb*e;
#ifdef HQ
vec3 V=normalize(cam.xyz-wp);S=sunC.rgb*spec(N,V,sunD.xyz,d)+filC.rgb*spec(N,V,filD.xyz,e);
#endif
#ifdef SPOT
vec3 l=lamP.xyz-wp;float r=length(l);L+=lamC.rgb*max(dot(N,l/r),0.)*pow(clamp(1.-r/lamP.w,0.,1.),lamC.w);if(spoC.a>0.){l=spoP.xyz-wp;r=length(l);l/=r;float k=smoothstep(spoK.x,spoK.y,dot(l,spoD.xyz))*clamp(1.-r/spoP.w,0.,1.)*max(dot(N,l),0.);if(k>0.){vec3 q=rp.xyz/rp.w;q.z-=.001;if(o[4].w>0.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.)k*=.25*(sT(rs,q+vec3(-.001,-.0004,0.))+sT(rs,q+vec3(.0004,-.001,0.))+sT(rs,q+vec3(.001,.0004,0.))+sT(rs,q+vec3(-.0004,.001,0.)));L+=spoC.rgb*k;}}
#endif
C=C*L+S+o[7].rgb;}
C=enc(C);if(fogC.w>0.){C=mix(C,fogC.rgb,smoothstep(fogP.x,fogP.y,1./gl_FragCoord.w));}F0=vec4(C,al);}
#endif`;
  const SPV = HEAD + `layout(location=0) in vec2 p;layout(location=3) in vec4 a;layout(location=4) in vec4 b;layout(location=5) in vec4 d;out vec2 q;out vec4 k;void main(){q=p;k=b;vec4 c=VP*vec4(a.xyz,1.);c.xy+=p*.5*vec2(a.w,d.x)*misc.zw;gl_Position=c;}`;
  const SPF = HEAD + `in vec2 q;in vec4 k;out vec4 F0;vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(.41666))-.055,step(.0031308,c));}void main(){float r=length(q);if(r>1.)discard;F0=vec4(enc(k.rgb),k.a*(r<.25?mix(1.,.55,r*4.):mix(.55,0.,(r-.25)/.75)));}`;
  const SKV = HEAD + `layout(location=0) in vec2 p;uniform mat4 o;out vec3 d;void main(){vec4 a=o*vec4(p,1.,1.);d=a.xyz/a.w-cam.xyz;gl_Position=vec4(p,1.,1.);}`;
  const SKF = HEAD + `in vec3 d;uniform vec3 a,b,c;out vec4 F0;vec3 enc(vec3 c){return 1.055*pow(max(c,1e-5),vec3(.41666))-.055;}void main(){vec3 D=normalize(d);float B=dot(cam.xyz,D),t=-B+sqrt(max(B*B-dot(cam.xyz,cam.xyz)+9e4,0.)),h=(cam.y+D.y*t)/300.;F0=vec4(enc(mix(mix(c,b,smoothstep(-.02,.13,h)),a,smoothstep(.1,.5,h))),1.);}`;
  const RNV = HEAD + `layout(location=0) in vec4 p;uniform vec4 o;void main(){float e=float(gl_VertexID&1),y=3.6-fract(p.y+o.x*p.w)*4.1+e*.2;gl_Position=VP*vec4(p.x+y*.05,y,p.z,1.);}`, RNF = HEAD + `uniform vec4 o;out vec4 F0;void main(){F0=vec4(.843,.875,.902,o.y);}`;

  let P = {}, ubo, white, shT, rsT, mesh0, fd = new Float32Array(48 + 64), quad, spB, thVAO, sunN = 0, lost = 0, fence = null, curT = null; /* iOS 시뮬레이터는 하드웨어 그림자 비교가 안 돼 전부 그늘이 된다 → 사파리 계열은 셰이더가 직접 비교 */ const soft = /Apple/.test(navigator.vendor) || /[?&]soft/.test(location.search); const od = new Float32Array(36), SP = [new Float32Array(12 * 96), new Float32Array(12 * 96)], banks = [], texs = new Set(), [par, an] = self.GLX;
  const src = { sprite: [SPV, SPF], sky: [SKV, SKF], rain: [RNV, RNF] };
  // 셰이더: 요청만 해 두고(브라우저가 뒤에서 준비) 처음 쓸 때 확인한다
  const ask = k => { if (P[k]) return P[k]; const [v, f] = src[k] || [VS, FRAG], df = src[k] ? '' : k.split(' ').filter(Boolean).map(d => `#define ${d}\n`).join('') + (hq && !/DEPTH/.test(k) ? '#define HQ\n' : '') + (soft ? '#define SOFT\n' : ''), q = gl.createProgram(), C = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s.replace('\n', '\n' + df)); gl.compileShader(h); gl.attachShader(q, h); return h }; const a = C(gl.VERTEX_SHADER, v), b = C(gl.FRAGMENT_SHADER, f); gl.linkProgram(q); return P[k] = { q, a, b, ok: 0, k } };
  const ready = e => e.ok || (par ? gl.getProgramParameter(e.q, par.COMPLETION_STATUS_KHR) : !fence || gl.getSyncParameter(fence, gl.SYNC_STATUS) === gl.SIGNALED);
  let cur = null; const use = k => { const e = ask(k); if (!e.ok) { if (!gl.getProgramParameter(e.q, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(k + '\n' + gl.getShaderInfoLog(e.a) + gl.getShaderInfoLog(e.b) + gl.getProgramInfoLog(e.q)); e.ok = 1; gl.useProgram(e.q); cur = e; for (const n of ['o', 'a', 'b', 'c', 'pth', 'th']) e['u' + n] = gl.getUniformLocation(e.q, n); const i = gl.getUniformBlockIndex(e.q, 'F'); if (i < 1e6) gl.uniformBlockBinding(e.q, i, 0);['tx', 'sh', 'rs'].forEach((n, j) => { const u = gl.getUniformLocation(e.q, n); u && gl.uniform1i(u, j) }) } if (cur !== e) { gl.useProgram(e.q); cur = e } return e };
  const depth = (s, unit) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, hq ? gl.DEPTH_COMPONENT24 : gl.DEPTH_COMPONENT16, s, s); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, soft ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, soft ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, soft ? gl.NONE : gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, s } };
  const buf = (d, t = gl.ARRAY_BUFFER, u = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, u); return b }, ptr = (i, n, t, nm, st, of, dv) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, nm, st, of); if (dv) gl.vertexAttribDivisor(i, 1) };
  const vao = f => { const v = gl.createVertexArray(); gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v };
  // 묶음 하나(마을/현관/방)를 통째로 올린다
  const up = b => { const v = buf(b.v), x = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, v); base(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib = buf(b.i, gl.ELEMENT_ARRAY_BUFFER)) }); b.vb = v; b.vao = x; b.ivb = b.n.length ? buf(b.n) : null; b.iv = {} };
  const base = () => { ptr(0, 4, gl.SHORT, true, 16, 0); ptr(1, 4, gl.BYTE, true, 16, 8); ptr(2, 4, gl.UNSIGNED_BYTE, true, 16, 12) };
  const instVAO = (b, of) => b.iv[of] ||= vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, b.vb); base(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib); gl.bindBuffer(gl.ARRAY_BUFFER, b.ivb); ptr(3, 4, gl.FLOAT, false, 28, of * 28, 1); ptr(4, 4, gl.SHORT, true, 28, of * 28 + 16, 1); ptr(5, 4, gl.UNSIGNED_BYTE, true, 28, of * 28 + 24, 1) });
  G.load = b => { banks.push(b); up(b) };
  const init = () => {
    P = {}; cur = null; ubo = buf(fd.byteLength, gl.UNIFORM_BUFFER, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo); white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, white); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); shT = depth(hq ? 2048 : 1024, 1); rsT = null;
    const q = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), big = buf(new Float32Array([-1, -1, 3, -1, -1, 3])); quad = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, big); ptr(0, 2, gl.FLOAT, false, 0, 0) }); spB = SP.map(d => { const b = buf(d.byteLength, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW); return { b, v: vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, q); ptr(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 0; i < 3; i++)ptr(3 + i, 4, gl.FLOAT, false, 48, i * 16, 1) }) } });
    // 실: 길이 방향 번호와 둘레 각도만 있는 격자. 모양은 정점 셰이더가 만든다
    thVAO = {}; G.grid = (n, k) => thVAO[n] ||= (() => { const p = [], x = []; for (let i = 0; i <= n; i++)for (let j = 0; j <= k; j++) { p.push(i, j / k * 6.28319); if (i < n && j < k) { const a = i * (k + 1) + j, b = a + k + 1; x.push(a, b, a + 1, b, b + 1, a + 1) } } return { v: vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, buf(new Float32Array(p))); ptr(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf(new Uint16Array(x), gl.ELEMENT_ARRAY_BUFFER)) }), n: x.length } })();
    gl.vertexAttrib4f(3, 0, 0, 0, 1); gl.vertexAttrib4f(4, 0, 0, 0, 1); gl.vertexAttrib4f(5, 1, 1, 1, .125); banks.forEach(up); texs.forEach(t => { t.h = null; t.dirty = 1 }); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); sunN = 0
  };
  const tex = t => { if (!t.h) { texs.add(t); t.h = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t.h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, hq ? 8 : 4); t.dirty = 1 } else gl.bindTexture(gl.TEXTURE_2D, t.h); if (t.dirty) { t.dirty = 0; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, t.image); gl.generateMipmap(gl.TEXTURE_2D) } };

  /* ---- 한 장면 ---- */
  const V = () => new T.Vector3(), a1 = V(), a2 = V(), vp = new T.Matrix4(), lv = new T.Matrix4(), lp = new T.Matrix4(), sm = new T.Matrix4(), rm = new T.Matrix4(), q0 = new T.Quaternion(), one = new T.Vector3(1, 1, 1), BI = new T.Matrix4(), pl = new Float32Array(24); BI.elements = [.5, 0, 0, 0, 0, .5, 0, 0, 0, 0, .5, 0, .5, .5, .5, 1];
  const planes = e => { for (let i = 0; i < 3; i++)for (let s = 0; s < 2; s++) { const k = (i * 2 + s) * 4, g = s ? -1 : 1, a = e[3] + g * e[i], b = e[7] + g * e[4 + i], c = e[11] + g * e[8 + i], d = e[15] + g * e[12 + i], l = 1 / Math.hypot(a, b, c); pl[k] = a * l; pl[k + 1] = b * l; pl[k + 2] = c * l; pl[k + 3] = d * l } }, seen = (x, y, z, r) => { for (let k = 0; k < 24; k += 4) if (pl[k] * x + pl[k + 1] * y + pl[k + 2] * z + pl[k + 3] < -r) return false; return true };
  const list = [], walk = (o, p) => { if (!o.visible) return; o.sync(p); if (o.isMesh || o.isSprite || o.isThread || o.isRain) list.push(o); const c = o.children; for (let i = 0; i < c.length; i++)walk(c[i], o) };
  const col = (i, c, k, w) => { fd[i] = c.r * k; fd[i + 1] = c.g * k; fd[i + 2] = c.b * k; fd[i + 3] = w }, vec = (i, v, w) => { fd[i] = v.x; fd[i + 1] = v.y; fd[i + 2] = v.z; fd[i + 3] = w };
  const send = () => { gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, fd) };
  // 물체 하나의 값 채우기: 행렬에 (구울 때 줄인) 크기·위치를 미리 곱해 둔다
  const fill = (o, q, m) => { const e = o.matrixWorld.elements, s = q ? q.s : one, c = q ? q.c : null; for (let r = 0; r < 3; r++) { const a = e[r], b = e[4 + r], d = e[8 + r]; od[r * 4] = a * s.x; od[r * 4 + 1] = b * s.y; od[r * 4 + 2] = d * s.z; od[r * 4 + 3] = e[12 + r] + (c ? a * c.x + b * c.y + d * c.z : 0) } const X = e[0] * e[0] + e[1] * e[1] + e[2] * e[2] || 1, Y = e[4] * e[4] + e[5] * e[5] + e[6] * e[6] || 1, Z = e[8] * e[8] + e[9] * e[9] + e[10] * e[10] || 1; for (let r = 0; r < 3; r++) { od[12 + r * 4] = e[r] / X; od[13 + r * 4] = e[4 + r] / Y; od[14 + r * 4] = e[8 + r] / Z } od[15] = m.side === 2 ? 1 : 0; od[19] = o.receiveShadow ? 1 : 0; od[23] = m.roughness; od[24] = m.color.r; od[25] = m.color.g; od[26] = m.color.b; od[27] = m.transparent ? m.opacity : 1; const k = m.emissiveIntensity; od[28] = m.emissive.r * k; od[29] = m.emissive.g * k; od[30] = m.emissive.b * k; od[31] = (m.map ? 1 : 0) + (m.unlit ? 2 : 0); od[32] = od[33] = od[34] = 1 };
  let vbound = null; const bind = v => { if (vbound !== v) gl.bindVertexArray(vbound = v) }; let side = -1; const cull = k => { if (side === k) return; side = k; if (k === 2) gl.disable(gl.CULL_FACE); else { gl.enable(gl.CULL_FACE); gl.cullFace(k ? gl.FRONT : gl.BACK) } };
  const R = G.info.render, zc = { x: 0, y: 0, z: 0 };
  const thread = (o, t, k) => { const e = use(k); fill(o, null, t.m); gl.uniform4fv(e.uo, od); gl.uniform4fv(e.upth, t.pth); gl.uniform4fv(e.uth, t.th()); const g = G.grid(t.n, hq ? 7 : 5); bind(g.v); cull(2); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); R.calls++; R.triangles += g.n / 3 };
  const draw = (o, q, k, d) => { const m = o.material, b = o.geometry.b; cull(m.side === 2 ? 2 : d ? 1 : 0); if (q.dyn) { const e = use(k); fill(o, null, m); gl.uniform4fv(e.uo, od); dyn(o.geometry); gl.drawElements(gl.TRIANGLES, o.geometry.x.length, gl.UNSIGNED_SHORT, 0); R.calls++; R.triangles += o.geometry.x.length / 3; return } const e = use(k); fill(o, q.cnt ? null : q, m); if (q.cnt) { od[32] = q.s.x; od[33] = q.s.y; od[34] = q.s.z } gl.uniform4fv(e.uo, od); if (q.cnt) { bind(instVAO(b, q.of)); gl.drawElementsInstanced(gl.TRIANGLES, q.n, gl.UNSIGNED_INT, q.i * 4, q.cnt) } else { bind(b.vao); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_INT, q.i * 4) } R.calls++; R.triangles += q.n / 3 * (q.cnt || 1) };
  const dyn = g => { if (!g.h || g.h.P !== P) { const b = gl.createBuffer(); g.h = { P, b, v: vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, b); ptr(0, 3, gl.FLOAT, false, 36, 0); ptr(1, 3, gl.FLOAT, false, 36, 12); ptr(2, 3, gl.FLOAT, false, 36, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf(new Uint16Array(g.x), gl.ELEMENT_ARRAY_BUFFER)) }) }; g.dirty = 1; vbound = null } if (g.dirty) { g.dirty = 0; gl.bindBuffer(gl.ARRAY_BUFFER, g.h.b); gl.bufferData(gl.ARRAY_BUFFER, g.d, gl.DYNAMIC_DRAW) } bind(g.h.v) };
  const parts = (o, far) => o.geometry.parts || (o.geometry.lod ? o.geometry.lod[far ? 1 : 0] : []);
  const shadow = (L, t, M, persp) => { planes(M.elements); fd.set(M.elements, 0); send(); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, t.s, t.s); gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false); const c0 = R.calls, t0 = R.triangles; for (const o of L) { if (!o.castShadow) continue; if (o.isThread) { thread(o, o.t, 'DEPTH THREAD'); continue } if (!o.isMesh) continue; const P = parts(o, !hq); for (const q of P) { if (!q.dyn) { a1.copy(q.c).applyMatrix4(o.matrixWorld); if (!seen(a1.x, a1.y, a1.z, q.r * big(o))) continue } draw(o, q, 'DEPTH', 1) } } gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); R.shadow = R.triangles - t0; R.calls = c0; R.triangles = t0 };
  const big = o => { const e = o.matrixWorld.elements; return Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])) };
  const ops = [], trs = [], pool = []; let pn = 0; const item = (o, q, d, t) => { const i = pool[pn] ||= {}; pn++; i.o = o; i.q = q; i.d = d; i.t = t; return i };

  // rect = [x0,y0,x1,y1] (-1~1): 그 네모 안에만 그린다
  G.draw = (S, C, rect, opt = {}) => {
    const L = S.L, w = cv.width, h = cv.height; list.length = 0; walk(S, null); vbound = null; side = -1; gl.bindVertexArray(null); R.calls = R.triangles = 0; gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
    // 그림자
    const s = L.sun, sc = s.shadow.camera; if (opt.shadow !== false || S.sm !== sunN) { T.look(q0, s.position, s.target.position); lv.compose(s.position, q0, one); lp.rigid(lv); lv.ortho(sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far).multiply(lp); sm.copy(lv); shadow(list, shT, sm); (S.M ||= new T.Matrix4()).multiplyMatrices(BI, sm); S.sm = ++sunN }
    const sp = L.spot; if (sp && sp.intensity > 0) { rsT ||= depth(1024, 2); T.look(q0, sp.position, sp.target.position); lv.compose(sp.position, q0, one); lp.rigid(lv); const k = .5 * Math.tan(sp.angle); lv.frustum(-k, k, k, -k, .5, sp.distance).multiply(lp); rm.copy(lv); if (S.sk !== S.skey) { S.sk = S.skey; shadow(list, rsT, rm) } }
    // 화면
    if (rect) { const x = (rect[0] + 1) / 2 * w, y = (rect[1] + 1) / 2 * h; gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, Math.max(1, (rect[2] - rect[0]) / 2 * w), Math.max(1, (rect[3] - rect[1]) / 2 * h)) }
    gl.viewport(0, 0, w, h); const bg = S.background; gl.clearColor(bg ? bg.r : 0, bg ? bg.g : 0, bg ? bg.b : 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    vp.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse); planes(vp.elements); fd.set(vp.elements, 0); fd.set(S.M.elements, 16); if (sp) fd.set(lv.multiplyMatrices(BI, rm).elements, 32); let i = 48; vec(i, C.position, 1); a1.copy(s.position).sub(s.target.position).normalize(); vec(i += 4, a1, s.shadow.normalBias); col(i += 4, s.color, s.intensity, 0); const f = L.fill; if (f) { a1.copy(f.position).normalize(); vec(i += 4, a1, 0); col(i += 4, f.color, f.intensity, 0) } else { fd.fill(0, i + 4, i + 12); i += 8 } col(i += 4, L.hemi.color, L.hemi.intensity, 0); col(i += 4, L.hemi.groundColor, L.hemi.intensity, 0); const g = S.fog; i += 4; if (g) { fd[i] = g.color.r; fd[i + 1] = g.color.g; fd[i + 2] = g.color.b; fd[i + 3] = 1; fd[i + 4] = g.near; fd[i + 5] = g.far } else fd[i + 3] = 0; i += 4; const l = L.lamp; if (l) { vec(i += 4, l.position, l.distance); col(i += 4, l.color, l.intensity, l.decay); vec(i += 4, sp.position, sp.distance); a1.copy(sp.position).sub(sp.target.position).normalize(); vec(i += 4, a1, 0); col(i += 4, sp.color, sp.intensity, sp.intensity > 0 ? 1 : 0); i += 4; fd[i] = Math.cos(sp.angle); fd[i + 1] = Math.cos(sp.angle * (1 - sp.penumbra)) } else i += 24; i += 4; fd[i] = s.shadow.bias; fd[i + 1] = 1 / shT.s; fd[i + 2] = C.projectionMatrix.elements[0]; fd[i + 3] = C.projectionMatrix.elements[5]; send(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shT.t); if (rsT) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, rsT.t) } gl.activeTexture(gl.TEXTURE0);
    const Z = vp.elements, zf = (x, y, z) => Z[3] * x + Z[7] * y + Z[11] * z + Z[15], lit = l ? 'SPOT' : ''; ops.length = trs.length = pn = 0; const sn = [0, 0];
    for (const o of list) {
      if (o.isSprite) { const m = o.material; if (m.opacity < .004) continue; const e = o.matrixWorld.elements; if (!seen(e[12], e[13], e[14], o.scale.y)) continue; const k = m.blending === 2 ? 1 : 0, d = SP[k], j = sn[k]++ * 12; if (j >= d.length) continue; d[j] = e[12]; d[j + 1] = e[13]; d[j + 2] = e[14]; d[j + 3] = o.scale.x; d[j + 4] = m.color.r; d[j + 5] = m.color.g; d[j + 6] = m.color.b; d[j + 7] = m.opacity; d[j + 8] = o.scale.y; continue }
      if (o.isThread) { ops.push(item(o, null, 1e3, 'T')); continue } if (o.isRain) { trs.push(item(o, null, 0, 'R')); continue }
      const m = o.material, tr = m.transparent; if (tr && m.opacity < .004) continue; const b = o.geometry.ball; let fa = false; if (b) { a1.copy(b.c).applyMatrix4(o.matrixWorld); fa = zf(a1.x, a1.y, a1.z) > 30 }
      for (const q of parts(o, fa)) { let d = 50; if (!q.dyn) { a1.copy(q.c).applyMatrix4(o.matrixWorld); const r = q.r * big(o); if (!seen(a1.x, a1.y, a1.z, r)) continue; d = zf(a1.x, a1.y, a1.z); if (o.geometry.lod && d > 27 + r && !q.far) { const u = o.geometry.lod[1][o.geometry.lod[0].indexOf(q)]; (tr ? trs : ops).push(item(o, u, d, m)); continue } d -= tr ? 0 : r } (tr ? trs : ops).push(item(o, q, d, m)) }
    }
    ops.sort((a, b) => a.d - b.d); trs.sort((a, b) => b.d - a.d);
    curT = null; gl.bindTexture(gl.TEXTURE_2D, white); const go = i => { const m = i.t, t = m.map || null; if (t !== curT || t && t.dirty) { curT = t; t ? tex(t) : gl.bindTexture(gl.TEXTURE_2D, white) } draw(i.o, i.q, lit) };
    for (const i of ops) if (i.t === 'T') { if (curT) { curT = null; gl.bindTexture(gl.TEXTURE_2D, white) } thread(i.o, i.o.t, (lit + ' THREAD').trim()) } else go(i);
    if (S.sky) { const e = use('sky'); bind(quad); cull(2); lv.copy(C.matrixWorld); const pe = C.projectionMatrix.elements; lp.elements = [1 / pe[0], 0, 0, 0, 0, 1 / pe[5], 0, 0, 0, 0, 0, 0, pe[8] / pe[0], pe[9] / pe[5], -1, 1]; lv.multiply(lp); gl.uniformMatrix4fv(e.uo, false, lv.elements); for (const k of 'abc') { const c = S.sky[k]; gl.uniform3f(e['u' + k], c.r, c.g, c.b) } gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); R.calls++ }
    gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const i of trs) { if (i.t === 'R') { const o = i.o, e = use('rain'); if (!o.h || o.h.P !== P) o.h = { P, v: vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, buf(o.d)); ptr(0, 4, gl.FLOAT, false, 0, 0) }) }; vbound = null; bind(o.h.v); gl.uniform4f(e.uo, o.ph % 1e4, o.op, 0, 0); gl.drawArrays(gl.LINES, 0, o.d.length / 4); R.calls++ } else { gl.depthMask(i.t.depthWrite !== false); go(i); gl.depthMask(false) } }
    for (let k = 0; k < 2; k++) if (sn[k]) { use('sprite'); cull(2); gl.bindBuffer(gl.ARRAY_BUFFER, spB[k].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, SP[k], 0, Math.min(96, sn[k]) * 12); bind(spB[k].v); if (k) gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.min(96, sn[k])); R.calls++ }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); bind(null)
  };
  G.warm = ks => { ks.forEach(ask); fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush() }; G.ready = ks => ks.every(k => ready(ask(k))); G.tex = tex; G.size = (w, h) => { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } }; G.gl = gl; G.cv = cv;
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = 1 }); cv.addEventListener('webglcontextrestored', () => { lost = 0; gl.getExtension('KHR_parallel_shader_compile'); gl.getExtension('EXT_texture_filter_anisotropic'); init(); G.onback?.() }); G.lost = () => lost; init(); return G
};
