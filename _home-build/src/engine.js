/* 장면 공통 도구: 수학, 정점색 묶음(Batch), 붉은 실(Thread) */
/* 글자는 모두 $T(언어마다 다른 문장 묶음, 페이지 머리에 있다)에서 꺼낸다 */
const $T = self.$T, $F = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? ''), RTL = document.documentElement.dir === 'rtl';
const A = { make: !!window.THREE, still: matchMedia('(prefers-reduced-motion:reduce)').matches, lite: self.LITE ?? /[?&]lite/.test(location.search) };
A.lod = (n, k = .6, lo = 6) => A.lite ? Math.max(Math.min(n, lo), Math.round(n * k)) : n;
A.cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
A.mix = (a, b, t) => a + (b - a) * t;
A.sm = t => { t = A.cl(t); return t * t * t * (t * (t * 6 - 15) + 10) };
A.seg = (p, a, b) => A.cl((p - a) / (b - a));
// 점들을 지나는 매끄러운 곡선(단조 3차라 넘치지 않는다). stop=1 이면 처음과 끝에서 멈춘다
A.slopes = (x, y, stop) => { const n = x.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i] || 1)); for (let i = 0; i < n; i++) { if (!i || i === n - 1) { m.push(stop ? 0 : d[i ? n - 2 : 0]); continue } const a = d[i - 1], b = d[i], h = x[i] - x[i - 1], k = x[i + 1] - x[i]; m.push(a * b <= 0 ? 0 : 3 * (h + k) / ((2 * k + h) / a + (k + 2 * h) / b)) } return m };
A.herm = (x0, x1, y0, y1, m0, m1, x) => { const h = x1 - x0 || 1, t = A.cl((x - x0) / h), u = t * t, v = u * t; return y0 * (2 * v - 3 * u + 1) + h * m0 * (v - 2 * u + t) + y1 * (3 * u - 2 * v) + h * m1 * (v - u) };
A.curve = (x, y, stop) => { const m = A.slopes(x, y, stop); return t => { let i = 0; while (i < x.length - 2 && t > x[i + 1]) i++; return A.herm(x[i], x[i + 1], y[i], y[i + 1], m[i], m[i + 1], t) } };
A.rng = s => { const f = () => (f.s = (f.s * 16807) % 2147483647) / 2147483647; f.s = s; return f };
// 떨어져 두 번 튀는 높이 (q 0→1, 1이면 바닥)
A.bounce = q => { if (q >= 1) return 0; const n = 7.5625, d = 2.75; let y; if (q < 1 / d) y = n * q * q; else if (q < 2 / d) y = n * (q -= 1.5 / d) * q + .75; else if (q < 2.5 / d) y = n * (q -= 2.25 / d) * q + .9375; else y = n * (q -= 2.625 / d) * q + .984375; return 1 - y };
// 심전도 모양: 중심에서 x만큼 떨어진 곳의 높이
A.ecg = x => { const g = (c, w, h) => h * Math.exp(-(((x - c) / w) ** 2)); return g(-.62, .13, .16) + g(-.13, .05, -.22) + g(0, .065, 1) + g(.14, .06, -.38) + g(.6, .17, .26) };

