/* KB국민은행 고객용 챗봇 상담 Agent 구축 — stage scaling + scroll reveal
   (우아한형제들 채용시스템 구축 퍼블리싱과 같은 방식) */
(function () {
  'use strict';

  var root = document.documentElement;
  var BASE_W = 1920;

  root.classList.add('js');

  /* keep the 1920 composition: 1:1 at 1920, centred on wide monitors, scaled down below 1920 */
  function fit() {
    var s = Math.min(1, window.innerWidth / BASE_W);
    root.style.setProperty('--s', s.toFixed(5));
    /* 1920보다 넓을 때 가운데 정렬된 스테이지 바깥 한쪽 여백 (히어로 폰 이미지 우측 정렬용) */
    var gut = Math.max(0, (root.clientWidth - BASE_W) / 2);
    root.style.setProperty('--gut', gut.toFixed(1) + 'px');
  }
  fit();
  window.addEventListener('resize', fit, { passive: true });

  /* mobile screens: one column after another */
  document.querySelectorAll('.row').forEach(function (row) {
    row.querySelectorAll('.shot').forEach(function (fig, i) {
      fig.style.setProperty('--d', (i * 0.08).toFixed(2) + 's');
    });
  });

  /* reveal elements as they enter the viewport */
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }

  function play(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    io.unobserve(el);
    el.addEventListener('transitionend', function done(ev) {
      if (ev.target !== el || ev.propertyName !== 'translate') return;
      el.classList.add('is-done');
      el.removeEventListener('transitionend', done);
    });
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) play(e.target); });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
  items.forEach(function (el) { io.observe(el); });

  /* safety net: anything already scrolled past (fast wheel / jump) still plays */
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var limit = window.innerHeight * 0.88;
      items.forEach(function (el) {
        if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < limit) play(el);
      });
    });
  }, { passive: true });
})();
