/* KB국민은행 고객용 챗봇 상담 Agent 구축 — stage scaling + scroll motion
   - stage: 우아한형제들 / 롯데호텔 퍼블리싱과 같은 1920 고정 캔버스
   - text : 롯데호텔 블러 텍스트 (chars / lines / items / self)
   - block: 우아한형제들 scroll reveal */
(function () {
  'use strict';

  var root = document.documentElement;
  var BASE_W = 1920;
  root.classList.add('js');

  /* ---------- 1. 1920 stage: 1920에서 1:1, 넓으면 가운데, 좁으면 축소 ---------- */
  function fit() {
    var s = Math.min(1, window.innerWidth / BASE_W);
    root.style.setProperty('--s', s.toFixed(5));
  }
  fit();
  window.addEventListener('resize', fit, { passive: true });

  /* ---------- 2. 텍스트를 블러 조각(.bp)으로 분할 ----------
     이미 그려진 요소에 .bp(숨김)를 붙일 때 transition 이 걸리지 않도록 잠시 끔 */
  root.classList.add('prep');
  function splitChars(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var text = child.textContent.replace(/\s*\n\s*/g, '');
          if (!text) { child.remove(); return; }
          var frag = document.createDocumentFragment();
          Array.from(text).forEach(function (c) {
            var sp = document.createElement('span');
            sp.className = 'ch bp';
            sp.textContent = c;
            sp.style.setProperty('--i', i++);
            frag.appendChild(sp);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    })(el);
    return i;
  }

  document.querySelectorAll('[data-split]').forEach(function (el) {
    var mode = el.getAttribute('data-split');
    var n = 1;
    if (mode === 'chars') n = splitChars(el);
    else if (mode === 'lines') {
      var lines = el.querySelectorAll('.ln');
      lines.forEach(function (l, i) { l.classList.add('bp'); l.style.setProperty('--i', i); });
      n = lines.length;
    } else if (mode === 'items') {
      Array.prototype.forEach.call(el.children, function (c, i) { c.classList.add('bp'); c.style.setProperty('--i', i); });
      n = el.children.length;
    } else if (mode === 'self') el.classList.add('bp');
    el.dataset.pieces = n;
  });

  /* ---------- 3. 모바일 화면: 열 순서대로 stagger ---------- */
  document.querySelectorAll('.row').forEach(function (row) {
    row.querySelectorAll('.shot').forEach(function (fig, i) { fig.style.setProperty('--d', (i * 0.09).toFixed(2) + 's'); });
  });

  /* ---------- 4. 뷰포트 진입 시 재생 ---------- */
  function secs(v, fallback) { var n = parseFloat(v); return isNaN(n) ? fallback : n; }

  function play(el) {
    el.classList.add('is-in');
    var cs = getComputedStyle(el);
    if (el.classList.contains('anim')) {
      // 마지막 조각이 끝나면 filter/transform 을 걷어 텍스트를 선명하게 유지
      var total = secs(cs.getPropertyValue('--d'), 0) +
                  (+el.dataset.pieces || 1) * secs(cs.getPropertyValue('--stg'), 0.04) + 1.4;
      setTimeout(function () { el.classList.add('is-done'); }, total * 1000);
    } else {
      el.addEventListener('transitionend', function done(ev) {
        if (ev.target !== el || ev.propertyName !== 'translate') return;
        el.classList.add('is-done');
        el.removeEventListener('transitionend', done);
      });
    }
  }

  var items = document.querySelectorAll('.reveal, .anim');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in', 'is-done'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { play(e.target); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });

  // 빠르게 스크롤해 지나친 요소도 놓치지 않도록 보조 체크
  var pending = Array.prototype.slice.call(items);
  var ticking = false;
  function sweep() {
    ticking = false;
    var limit = window.innerHeight * 0.9;
    pending = pending.filter(function (el) {
      if (el.classList.contains('is-in')) return false;
      if (el.getBoundingClientRect().top < limit) { play(el); io.unobserve(el); return false; }
      return true;
    });
  }

  // 숨김 상태를 먼저 확정(style flush)한 뒤 transition 을 다시 켬
  void document.body.offsetHeight;
  root.classList.remove('prep');

  // 폰트 로드 후 시작 (대체 글꼴이 번쩍이지 않도록)
  var start = function () {
    items.forEach(function (el) { io.observe(el); });
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(sweep); }
    }, { passive: true });
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
