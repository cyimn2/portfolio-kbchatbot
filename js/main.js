(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 모바일 화면: 열 순서대로 stagger
  document.querySelectorAll('.screens__row').forEach(function (row) {
    row.querySelectorAll('.screen').forEach(function (fig, i) {
      fig.classList.add('reveal');
      fig.style.setProperty('--d', i * 90 + 'ms');
    });
  });

  // 전략 영역 태그 stagger
  document.querySelectorAll('.layer__tags').forEach(function (list) {
    list.querySelectorAll('li').forEach(function (li, i) {
      li.style.setProperty('--i', i);
    });
  });

  // 스크롤 진입 시 reveal
  var targets = document.querySelectorAll('.reveal, .reveal-layer');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  }

  // 히어로 패럴랙스
  if (reduceMotion) return;
  var hero = document.getElementById('hero');
  var layers = hero ? hero.querySelectorAll('[data-parallax]') : [];
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY;
    var h = hero.offsetHeight;
    if (y > h) return;
    layers.forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0;
      el.style.transform = 'translate3d(0,' + (y * speed).toFixed(1) + 'px,0)';
    });
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });
})();
