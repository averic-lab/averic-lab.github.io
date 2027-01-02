/* 재생: 한 번 밀면 한 장면. 이야기 구간은 문서를 스크롤하지 않고 시간이 위치(y)를 정한다.
   문서가 실제로 스크롤되는 곳은 봉투가 열린 뒤(편지 써 보기)부터다. */
A.Player = ({ Y, blocked, still }) => {
  // [구간, 멈추는 진행, 이어질 때 머무는 시간(ms, 0이면 여기서 멈춘다), 가는 길: [구간, 진행, 걸리는 시간]…]
  const B = [
    ['hero', 0, 0, []],
    ['day', .8, 3000, [['day', .14, 750], ['day', .8, 1500]]],
    ['cup', .31, 0, [['cup', .12, 650], ['cup', .31, 950]]],
    ['come', .56, 0, [['cup', .56, 700], ['cup', .98, 1250], ['come', .12, 300], ['come', .56, 700]]],
    ['lvl', .5, 0, [['lvl', .12, 650], ['lvl', .5, 700]]],
    ['line', .5, 0, [['line', .12, 650], ['line', .5, 850]]],
    ['none', .5, 0, [['none', .14, 850], ['none', .5, 1050]]],
    ['d1', .58, 2300, [['none', .8, 600], ['none', 1, 500], ['d1', .36, 700], ['d1', .58, 900]]],
    ['d2', .86, 2700, [['d1', 1, 850], ['d2', .14, 350], ['d2', .86, 1700]]],
    ['d3', .8, 0, [['d3', .3, 500], ['d3', .8, 1000]]],
    ['rew', .78, 1500, [['rew', .1, 350], ['rew', .78, 1700]]],
    ['eve', .72, 0, [['eve', .34, 700], ['eve', .72, 900]]],
    ['visit', .94, 500, [['visit', .14, 350], ['visit', .94, 1750]]],
    ['open', .62, 0, [['open', .2, 650], ['open', .62, 1350]]],
    ['five', .5, 0, [['open', 1, 800], ['five', .12, 450], ['five', .5, 1100]]],
    ['how0', .7, 2800, [['five', .84, 750], ['five', 1, 500], ['how0', .7, 900]]],
    ['inst', .9, 0, [['how0', 1, 250], ['inst', .25, 500], ['inst', .9, 2300]]],
    ['how1', .88, 0, [['inst', 1, 150], ['how1', .3, 650], ['how1', .88, 1300]]],
    ['how2', .645, 0, [['how1', 1, 150], ['how2', .22, 650], ['how2', .645, 1300]]],
    ['how3', .6, 0, [['how2', 1, 900], ['how3', .3, 750], ['how3', .6, 300]]],
    ['whatif', .6, 0, [['how3', 1, 250], ['whatif', .6, 500]]],
    ['play', .3, 0, [['whatif', 1, 200], ['play', .1, 400], ['play', .3, 250]]],
    ['loc', .74, 0, [['play', .9, 200], ['play', 1, 650], ['loc', .12, 450], ['loc', .74, 1350]]],
    ['sos', .7, 0, [['loc', 1, 250], ['sos', .7, 1000]]],
    ['isle', .5, 0, [['isle', .18, 950], ['isle', .5, 850]]],
    ['env', 1, 0, [['isle', .6, 250], ['isle', 1, 1150], ['env', .22, 600], ['env', .36, 500], ['env', .66, 850], ['env', 1, 750]]]
  ].map(([s, p, hold, path]) => ({ s, p, hold, path })), LAST = B.length - 1;
  const at = b => Y(b.s, b.p), S = { y: 0, i: 0, run: null, hold: 0, rest: 0, last: LAST, B };
  const head = (pts, dir) => { const c = A.curve(pts.map(q => q[0]), pts.map(q => q[1]), 1); S.run = { c, T: pts[pts.length - 1][0], t: 0, k: 1, kk: 1, dir }; S.hold = S.rest = 0 };
  const fwd = i => { S.i = i; const b = B[i]; if (still) { S.y = at(b); S.run = null; S.hold = S.rest = 0; return } const pts = [[0, S.y]]; let t = 0; for (const [s, p, ms] of b.path) { const y = Y(s, p); if (y > S.y + 1) pts.push([t += ms / 1000, y]) } if (pts.length < 2) { S.y = at(b); S.run = null; return } head(pts, 1) };
  const back = i => { S.i = i; const y = at(B[i]); if (still) { S.y = y; S.run = null; S.hold = S.rest = 0; return } head([[0, S.y], [.62, y]], -1) };
  // 돌려주는 값: 이 밀기를 우리가 썼는가(아니면 브라우저가 스크롤한다)
  S.idle = () => !S.run && !S.hold;
  S.next = () => { if (S.run && S.run.dir > 0) { const r = S.run; r.kk = Math.max(3, (r.T - r.t) / .32); return true } if (S.i >= LAST) return false; fwd(S.i + 1); return true };
  S.prev = () => { if (S.i <= 0) { if (S.run && S.run.dir < 0) return true; return false } back(S.i - 1); return true };
  S.jump = (s, p = 0) => { const i = B.findIndex(b => b.s === s); S.y = Y(s, p); S.run = null; fwd(i) };
  S.set = i => { S.i = i; S.y = at(B[i]); S.run = null; S.hold = 0 };
  // 진행바의 원을 끄는 동안: 위치만 따라가고, 놓으면 가장 가까운 장면에 선다
  S.scrub = y => { S.y = y; S.run = null; S.hold = S.rest = 0 };
  S.settle = () => { let i = 0; B.forEach((b, j) => { if (Math.abs(at(b) - S.y) < Math.abs(at(B[i]) - S.y)) i = j }); while (i && blocked(at(B[i]))) i--; back(i) };
  S.step = dt => {
    const r = S.run; if (r) { r.k += (r.kk - r.k) * (1 - Math.exp(-dt * 14)); const t = Math.min(r.T, r.t + dt * r.k), y = r.c(t); if (r.dir > 0 && blocked(y)) return; r.t = t; S.y = y; if (t >= r.T) { S.y = at(B[S.i]); S.run = null; if (r.dir > 0 && B[S.i].hold) S.hold = B[S.i].hold / 1000 } }
    else if (S.hold) { S.hold -= dt; if (S.hold <= 0) { S.hold = 0; fwd(S.i + 1) } } else S.rest += dt
  };
  return S
};
/* 밀기 알아듣기: 살짝 밀든 세게 밀든 한 번에 한 장면. top() = 문서가 맨 위(이야기 구간)인가, free(d) = 브라우저에 맡길 것인가 */
A.gesture = ({ top, free, fire }) => {
  let T = null; const zoomed = () => (self.visualViewport?.scale || 1) > 1.01, O = { passive: false };
  const menu = e => e.target.closest?.('#lm,#hd nav,#kn'), start = e => { const t = e.touches[0]; T = e.touches.length > 1 || zoomed() || menu(e) ? null : { x: t.clientX, y: t.clientY, at: e.timeStamp, top: top(), m: 0, done: 0, d: 0 } };
  const move = e => { if (!T || !T.top) return; if (e.touches.length > 1) { T = null; return } const t = e.touches[0], dy = T.y - t.clientY, dx = T.x - t.clientX; T.d = dy; if (!T.m) { if (!dy && !dx) return; T.m = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : free(Math.sign(dy)) ? 'n' : 's' } if (T.m === 'n') return; if (e.cancelable) e.preventDefault(); if (T.m === 's' && !T.done && Math.abs(dy) > 28) { T.done = 1; fire(Math.sign(dy)) } };
  const end = e => { if (T && T.m === 's' && !T.done && Math.abs(T.d) > 10 && e.timeStamp - T.at < 260) fire(Math.sign(T.d)); T = null };
  // 바퀴·트랙패드: 손을 뗀 뒤 이어지는 관성은 같은 밀기로 본다
  let wt = -1e4, lock = 0, acc = 0, pv = 0, ft = -1e4;
  const wheel = e => {
    if (e.ctrlKey || zoomed() || menu(e)) return; const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), t = e.timeStamp, a = Math.abs(d), gap = t - wt; if (Math.abs(e.deltaX) > a) return; wt = t;
    if (gap > 160) lock = acc = pv = 0; else if (lock && t - ft > 380 && a > pv * 1.6 + 14) lock = acc = 0; pv = Math.max(a, pv * .82);
    if (!top()) { lock = 1; ft = t; return } const s = Math.sign(d); if (!s) return; if (!lock && free(s)) return; e.preventDefault(); if (lock) return; acc += d; if (Math.abs(acc) >= 12) { lock = 1; ft = t; fire(Math.sign(acc)) }
  };
  addEventListener('touchstart', start, { passive: true }); addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', () => { T = null }, { passive: true }); addEventListener('wheel', wheel, O);
  addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey || !top()) return; const g = e.target, k = e.key; if (g.matches?.('input,textarea,select') || g.closest?.('#lm')) return; if ((k === ' ' || k === 'Enter') && g.matches?.('a,button,summary')) return; const d = k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey) ? 1 : k === 'ArrowUp' || k === 'PageUp' || k === ' ' ? -1 : 0; if (!d || free(d)) return; e.preventDefault(); if (!e.repeat) fire(d) });
  // 자유 스크롤 구간에서는 손가락 움직임을 듣지 않아 스크롤이 매끄럽다
  let on = 0; return v => { if (v === on) return; on = v; v ? addEventListener('touchmove', move, O) : removeEventListener('touchmove', move, O) }
};
