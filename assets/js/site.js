/* BestHomePlus website helpers */
(function () {
  var header = document.getElementById('header');
  var toTop = document.querySelector('.back-to-top');

  // Header turns solid on scroll; back-to-top button appears
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 60);
    if (toTop) toTop.classList.toggle('show', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Highlight the menu item for the section on screen
  var links = document.querySelectorAll('.navbar > a[href^="#"]');
  var sections = Array.prototype.map.call(links, function (a) { return document.querySelector(a.getAttribute('href')); });
  window.addEventListener('scroll', function () {
    var pos = window.scrollY + 120, current = 0;
    sections.forEach(function (s, i) { if (s && s.offsetTop <= pos) current = i; });
    links.forEach(function (a, i) { a.classList.toggle('active', i === current); });
  }, { passive: true });

  // Mobile menu
  var toggle = document.querySelector('.mobile-toggle');
  var nav = document.getElementById('navbar');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    toggle.setAttribute('aria-expanded', open);
    toggle.innerHTML = open ? '<i class="bi bi-x-lg"></i>' : '<i class="bi bi-list"></i>';
  }
  toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.querySelectorAll('a[href]:not([href="#"])').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  // Fade-in on scroll
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Count-up numbers
  var counters = document.querySelectorAll('[data-count]');
  function countUp(el) {
    var end = +el.getAttribute('data-count'), start = +(el.getAttribute('data-from') || 0), t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / 1400, 1);
      el.textContent = Math.round(start + (end - start) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  // Project filters (All / Residential / Commercial)
  var buttons = document.querySelectorAll('.filters button');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      buttons.forEach(function (b) { b.classList.toggle('active', b === btn); });
      document.querySelectorAll('#project-grid .project').forEach(function (card) {
        card.classList.toggle('hidden', f !== 'all' && card.getAttribute('data-cat') !== f);
      });
    });
  });

  // Photo galleries and service videos
  if (window.GLightbox) { GLightbox({ selector: '.glightbox', loop: true, descPosition: 'bottom' }); }
})();
