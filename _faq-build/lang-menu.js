// ----- 언어 드롭다운 -----
// 홈은 site.js 가 하지만 이 페이지들은 site.js 를 불러오지 않는다(인라인 전용).
// 여닫기와 언어 기억 둘 다 홈과 같은 동작이어야 한다.
(function(){
  var t = document.getElementById('langToggle');
  var m = document.getElementById('langMenu');
  if (!t || !m) return;   // 언어가 하나뿐이면 switcher() 가 아무것도 내보내지 않는다
  function close(){
    m.setAttribute('data-open','false');
    m.setAttribute('aria-hidden','true');
    t.setAttribute('aria-expanded','false');
  }
  t.addEventListener('click', function(e){
    e.stopPropagation();
    if (m.getAttribute('data-open') === 'true') { close(); return; }
    m.setAttribute('data-open','true');
    m.setAttribute('aria-hidden','false');
    t.setAttribute('aria-expanded','true');
  });
  document.addEventListener('click', function(e){
    if (m.getAttribute('data-open') !== 'true') return;
    if (m.contains(e.target) || t.contains(e.target)) return;
    close();
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') close();
  });

  // 고른 언어를 기억해 두면 루트(averic.co.kr/)의 라우터가 다음 방문에 그리로 보낸다.
  // 키와 형식은 라우터(index.html)와 같아야 한다 — t 가 없으면 90일 만료 판정이
  // 안 돼 그 브라우저에서 영원히 이 언어로 열린다.
  m.querySelectorAll('.lang-option').forEach(function(opt){
    opt.addEventListener('click', function(){
      var code = opt.getAttribute('data-lang');
      if (!code) return;
      try {
        localStorage.setItem('anbu.lang', JSON.stringify({ code: code, t: Date.now() }));
      } catch (e) {}
    });
  });
})();
