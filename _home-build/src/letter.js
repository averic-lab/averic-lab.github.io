/* 나를 위한 안부: 봉투가 열리고, 써 보고, 하루씩 넘겨 본다. 묻는 날과 문구는 실제 앱의 규칙과 같다 */
(() => {
  const $ = s => document.querySelector(s), { cl, mix, sm, seg } = A, still = A.still;
  /* ---------- 봉투: 재생(0~1)에 따라 열린다 ---------- */
  const env = $('#env'), e = env.querySelector('.e'), flap = env.querySelector('.flap'), sheet = env.querySelector('.sheet'), ad = env.querySelector('.ad'), cord = env.querySelector('.cord');
  let EW = 1, lk = '', AT = 0; A.letterFit = () => { EW = parseFloat(getComputedStyle(e).width) || e.offsetWidth; AT = ad.offsetTop; lk = '' }; A.letter = (q, vh, mob) => {
    const vw = innerWidth, key = q + '|' + vw + '|' + vh + '|' + EW; if (key === lk) return; lk = key; const w = EW, h = EW * .62, cover = Math.max(vw / w, vh / h) * 1.42, out = sm(seg(q, 0, .2)), mv = sm(seg(q, .6, .8));
    const top = 84, mz = mob ? Math.min(.76, (AT - top - 14) / (h * 1.6)) : Math.min(.86, (vh * .64 - top) / (h * 1.1)), my = mob ? Math.max(top + h * mz * 1.1 - vh / 2, Math.min(-vh * .17, AT - 14 - h * mz * .5 - vh / 2)) : vh * .14;
    const z = mix(cover, 1, out) * mix(1, mz, mv), x = mob ? 0 : -vw * .23 * mv, yy = mix(h * .05 * cover * (1 - out), 0, out) + mix(0, my, mv) + seg(q, .4, .56) * (1 - mv) * h * .3;
    e.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${yy.toFixed(1)}px) scale(${z.toFixed(4)})`;
    env.style.setProperty('--cv', (1 - seg(q, .005, .06)).toFixed(3)); const c = seg(q, .2, .36), k = c > 0 ? c * .5 : sm(seg(q, .02, .16)) - 1; cord.style.opacity = (1 - seg(q, .33, .37)).toFixed(2); cord.style.transform = `translateX(${(k * 100 + c * c * 62).toFixed(2)}%)`; cord.firstElementChild.style.transform = `translateX(${(-k * 100).toFixed(2)}%)`;
    const f = sm(seg(q, .36, .5)); flap.style.transform = `rotateX(${(f * 180).toFixed(1)}deg)`; flap.style.zIndex = f > .5 ? 0 : 4; flap.classList.toggle('in', f > .5);
    sheet.style.transform = `translateY(${(-sm(seg(q, .48, .66)) * 60).toFixed(1)}%)`; const a = sm(seg(q, .72, .84)); ad.style.opacity = a.toFixed(3); ad.style.transform = `translateY(${((1 - a) * 34).toFixed(1)}px)`
  };

  /* ---------- 하루씩 넘겨 보기 ---------- */
  const msg = $('#msg'), nick = $('#nick'), days = $('#days'), cal = $('#cal'), dno = $('#dno'), say = $('#dsay'), inb = $('#inb'), nx = $('#nx'), ok = $('#ok'), paper = $('#wf'), fly = $('#fly'), sim = $('#sim');
  let N = 5, d = 0, sent = 0, busy = 0;
  const el = (t, c, x) => { const o = document.createElement(t); if (c) o.className = c; if (x != null) o.textContent = x; return o }, name = () => nick.value.trim() || $T.nick, jump = () => N >= 14 && d === 2;
  // 실제 서버의 pick_message 와 같은 차례
  const on = k => { const t = new Date(); t.setDate(t.getDate() + k); return $F($T.months[t.getMonth()], { d: t.getDate() }) }, P = $T.push, ask = k => { const o = { days: k, date: on(N) }; let a; if (k === 1) a = [P.first, P.first_b]; else if (k === N) a = [P.last, P.last_b]; else if (N >= 5 && k === N - 2) a = [P.notice, P.notice_b]; else { let m = k - 2; if (N >= 5 && k > N - 2) m--; a = m % 2 ? [P.mid2, P.mid2_b] : [k === 2 && P.mid1_two || P.mid1, P.mid1_b] } return a.map(s => $F(s, o)) };
  const M = $T.mail, who = k => ({ name: name(), days: k, date: on(N + 1) });
  const mails = k => N >= 7 ? k > N - 7 : k === N;
  const card = (c, from, t, b, more) => { const o = el('article', 'mc ' + c); o.append(el('small', '', from), el('b', '', t)); if (b) o.append(el('p', '', b)); if (more) o.append(more); inb.prepend(o); while (inb.children.length > (c === 'to' ? 1 : 3)) inb.lastChild.remove(); return o };
  // 실제와 같은 [괜찮아요] 단추: 메일은 서버 self_care_mail.py 의 색, 알림은 앱이 붙이는 글자 단추(self_care_ok_action). 누르면 위의 [괜찮아요]와 같다
  const mok = n => { const b = el('button', n ? 'nok' : 'mok', n ? M.nbtn : M.btn); b.type = 'button'; b.onclick = () => { if (!sent) ok.click() }; return b };
  const dots = () => N <= 7 ? [...Array(N)].map((_, i) => i + 1) : [1, 2, 0, ...[...Array(7)].map((_, i) => N - 6 + i)];
  const paint = () => {
    cal.textContent = ''; for (const k of dots()) { const o = el('i', k ? (k < d ? 'past' : k === d ? 'now' : '') : 'gap' + (d > 2 ? ' past' : ''), k ? k : ''); cal.append(o) } const l = el('i', 'mailday' + (sent ? ' now' : '')); l.append(el('span', '', '✉')); cal.append(l);
    dno.textContent = sent ? $T.t900 : d ? $F($T.day_n, { n: d }) : $T.today; say.textContent = sent ? $T.c_sent : !d ? $T.c_0 : d === N ? $T.c_last : mails(d) ? $T.c_mail : $T.c_push;
    ok.disabled = !d; nx.disabled = !!sent; nx.textContent = sent ? $T.nx_done : d === N ? $T.nx_last : jump() ? $F($T.nx_jump, { n: N - 6 }) : $T.nx; sim.classList.toggle('sent', !!sent)
  };
  const reset = () => { inb.style.minHeight = ''; d = sent = 0; inb.textContent = ''; paper.classList.remove('gone'); paper.getAnimations().forEach(a => a.cancel()); fly.textContent = ''; paint() };
  const letter = () => { const o = el('blockquote', 'pen', msg.value.trim() || $T.msg_0); return o };
  const deliver = () => { sent = 1; paint(); inb.style.minHeight = ''; inb.textContent = ''; card('to', $T.f_contact, $F(M.subj, who(N)), $F(M.intro, who(N)), letter()); busy = 0; paper.getAnimations().forEach(a => a.cancel()); paper.classList.remove('gone'); if (!still && paper.animate) paper.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.16,1,.3,1)' }) };
  // 종이가 봉투에 들어가고, 도장이 찍히고, 떠난다
  const send = async () => {
    busy = 1; inb.style.minHeight = inb.offsetHeight + 'px'; if (still || !paper.animate) { paper.classList.add('gone'); deliver(); return } const B = $('#desk').getBoundingClientRect(), r = paper.getBoundingClientRect(), w = Math.min(330, r.width * .8), v = el('div', 'mini'), away = r.bottom < 260 || r.top > innerHeight - 200, ib = inb.getBoundingClientRect(); v.innerHTML = '<u></u><s></s><em>' + $T.stamp + '</em>'; v.style.cssText = `width:${w}px;left:${r.left - B.left + (r.width - w) / 2}px;top:${away ? ib.top - B.top + 10 : r.top - B.top + r.height * .36}px`; if (away) inb.textContent = ''; fly.textContent = ''; fly.append(v);
    const E = 'cubic-bezier(.16,1,.3,1)', go = (o, k, t) => { const a = o.animate(k, { duration: t, easing: E, fill: 'both' }); return a.finished.catch(() => { }) };
    if (away) paper.classList.add('gone'); else v.style.opacity = 0; if (!away) setTimeout(() => v.style.opacity = 1, 120); if (!away) await go(paper, [{ transform: 'none', opacity: 1 }, { transform: 'perspective(900px) rotateX(46deg) scale(.5,.3)', opacity: 1, offset: .8 }, { transform: 'perspective(900px) rotateX(60deg) scale(.42,.16)', opacity: 0 }], 230); if (!busy) return; paper.classList.add('gone'); v.style.opacity = 1; await go(v, [{ transform: 'translateY(26px) scale(.9)' }, { transform: 'none' }], 120); const m = v.querySelector('em'); m.style.opacity = 1; go(v, [{ translate: '0 0' }, { translate: '0 7px' }, { translate: '0 0' }], 120); await go(m, [{ transform: 'rotate(-9deg) scale(2.3)', opacity: 0 }, { transform: 'rotate(-9deg) scale(.95)', opacity: 1, offset: .6 }, { transform: 'rotate(-9deg) scale(1)', opacity: 1 }], 150); await new Promise(f => setTimeout(f, 180));
    const t = sim.getBoundingClientRect(), dx = innerWidth < 821 ? 0 : t.left + t.width / 2 - (r.left + r.width / 2), dy = away ? 60 : innerWidth < 821 ? t.top + 200 - r.top : -60; await v.animate([{ transform: 'none' }, { transform: `translate(${dx * .35}px,${dy * .3 - 90}px) rotate(-7deg)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) rotate(3deg) scale(.7)`, opacity: 1, offset: .9 }, { transform: `translate(${dx}px,${dy}px) scale(.6)`, opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' }).finished.catch(() => { }); v.remove(); if (busy) deliver()
  };
  const next = () => { if (busy || sent) return; if (d === N) return send(); if (jump()) { d = N - 6; card('me', $T.f_days, $F($T.jump_t, { n: N - 7 }), $T.jump_b) } else d++; const a = ask(d); card('me', $T.f_phone, a[0], a[1], mok(1)); if (mails(d)) card('mail', $T.f_mail, $F(M.ask, who(d)), $F((d === 1 && M.days_one || M.days) + M.sp + (d === N ? M.tom : M.by), who(d)), mok()); paint() };
  [2, 5, 7, 14, 30, 90].forEach((k, j) => { const l = el('label'), i = el('input'); i.type = 'radio'; i.name = 'n'; i.value = k; i.checked = k === N; i.onchange = () => { N = k; busy = 0; reset() }; l.append(i, el('span', '', $T.opts[j])); days.append(l) });
  nx.onclick = next; ok.onclick = () => { busy = 0; reset(); say.textContent = $T.c_ok }; nick.oninput = msg.oninput = () => { if (sent) { const q = inb.querySelector('.to'); q && (q.querySelector('b').textContent = $F(M.subj, who(N)), q.querySelector('p').textContent = $F(M.intro, who(N)), q.querySelector('.pen').textContent = msg.value.trim()) } }; paper.onsubmit = v => v.preventDefault(); paint();
  // 글이 길면 편지지가 줄 단위로 길어진다
  const grow = () => { if ($T.code === 'ko') return; msg.style.height = ''; const n = Math.ceil((msg.scrollHeight - 2) / 46); if (msg.scrollHeight > msg.clientHeight + 2) msg.style.height = n * 46 + 'px' }; msg.addEventListener('input', grow); addEventListener('resize', grow); document.fonts?.ready.then(grow); document.fonts?.addEventListener?.('loadingdone', grow); grow();

  // 문의: 지금까지 쓰던 전송 주소(Web3Forms)와 같은 값으로 보낸다
  { const f = $('#af'), o = f.querySelector('output'), b = f.querySelector('button'); f.onsubmit = async v => { v.preventDefault(); if (f.botcheck.checked) return; const t = b.textContent; b.disabled = true; b.textContent = b.dataset.sending; o.textContent = ''; try { const r = await (await fetch(f.action, { method: 'POST', body: new FormData(f) })).json(); if (!r.success) throw Error(r.message || ''); o.textContent = o.dataset.ok; f.reset() } catch (e) { o.textContent = o.dataset.err } b.disabled = false; b.textContent = t } }

  /* ---------- 아래쪽: 보일 때 한 번씩 ---------- */
  const io = 'IntersectionObserver' in window && !still ? new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) (x.target.closest('.vids') ? [...x.target.parentNode.children] : [x.target]).forEach(o => { o.classList.add('see'); io.unobserve(o) }) }), { rootMargin: '0px 0px -14% 0px' }) : null; if (io) document.querySelectorAll('.facts>div,.vids a,.langs a').forEach((o, i) => { o.classList.add('io'); o.style.setProperty('--n', [...o.parentNode.children].indexOf(o)); io.observe(o) });
})();
