/* Digital Training Centre website: mobile menu, the "Book a demo" panel and a little motion. No libraries. */
(function () {
  var d = document;
  d.documentElement.classList.add('js');

  function init() {
    var btn = d.querySelector('[data-menu]');
    var nav = d.getElementById('site-nav');
    function setMenu(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('open', open);
    }
    if (btn && nav) {
      btn.addEventListener('click', function () {
        setMenu(btn.getAttribute('aria-expanded') !== 'true');
      });
    }

    var panel = d.getElementById('demo');
    var last = null;
    function openPanel(e) {
      last = e.currentTarget;
      if (panel.showModal) { panel.showModal(); } else { panel.setAttribute('open', ''); }
    }
    function closePanel() {
      if (panel.close) { panel.close(); } else { panel.removeAttribute('open'); }
      if (last) { last.focus(); }
    }
    if (panel) {
      d.querySelectorAll('[data-demo]').forEach(function (b) { b.addEventListener('click', openPanel); });
      panel.addEventListener('click', function (e) {
        if (e.target === panel || e.target.hasAttribute('data-close')) { closePanel(); }
      });
    }

    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') { return; }
      if (panel && panel.hasAttribute('open')) { closePanel(); return; }
      if (btn && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); }
    });

    motion();
  }

  // Motion is extra: the page is complete without it, and it stays off when the visitor asks for less motion.
  function motion() {
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) { return; }

    // Sections rise a few pixels, once, when they come into view.
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      d.querySelectorAll('main > section:not(.hero):not(.head), main .rowpair, main > .block, main > .wrap > .next').forEach(function (el) {
        if (el.getBoundingClientRect().top > window.innerHeight * 0.9) { el.classList.add('rv'); io.observe(el); }
      });
    }

    // Home hero: the photo, the laptop and the phone drift apart by a few pixels as you scroll.
    var scene = d.querySelector('.scene');
    if (!scene) { return; }
    var layers = [].slice.call(scene.querySelectorAll('[data-depth]'));
    var rate = { far: 0.006, mid: -0.012, close: -0.03 };
    var waiting = false;
    function shift() {
      waiting = false;
      var y = Math.min(window.scrollY || 0, 500);
      layers.forEach(function (l) {
        l.style.setProperty('--py', (y * rate[l.getAttribute('data-depth')]).toFixed(1) + 'px');
      });
    }
    window.addEventListener('scroll', function () {
      if (!waiting) { waiting = true; window.requestAnimationFrame(shift); }
    }, { passive: true });
  }

  if (d.readyState === 'loading') { d.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
