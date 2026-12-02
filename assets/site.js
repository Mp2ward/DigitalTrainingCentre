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

    sounds();
    motion();
  }


  // Soundboard sample, laid out like the real board in the platform: tabs, sound tiles, "Now playing" with a
  // volume for each sound, master volume and Stop all. Nothing loads until a sound is tapped.
  function sounds() {
    var mounts = d.querySelectorAll('[data-soundboard]');
    if (!mounts.length) { return; }
    var CATS = [['all', 'All'], ['general', 'Environment'], ['medical', 'Medical'], ['fire', 'Fire']];
    var LIST = [
      ['rain', 'Rain', 'Weather conditions', '\uD83C\uDF27\uFE0F', 'general'],
      ['wind', 'Wind', 'Outdoor conditions', '\uD83C\uDF2C\uFE0F', 'general'],
      ['heartbeat', 'Heartbeat', 'Cardiac monitor', '\u2764\uFE0F', 'medical'],
      ['ecg-beeps', 'ECG Beeps', 'Heart rhythm monitor', '\uD83D\uDCC8', 'medical'],
      ['wheeze', 'Wheeze', 'Respiratory distress', '\uD83E\uDEC1', 'medical'],
      ['stridor', 'Stridor', 'Upper airway obstruction', '\uD83C\uDF2C\uFE0F', 'medical'],
      ['snoring', 'Snoring', 'Airway obstruction', '\uD83D\uDE34', 'medical'],
      ['coughing', 'Coughing', 'Persistent cough', '\uD83E\uDD27', 'medical'],
      ['fire-alarm', 'Fire Alarm', 'Building alarm', '\uD83D\uDEA8', 'fire'],
      ['crackling-fire', 'Crackling Fire', 'Active fire', '\uD83D\uDD25', 'fire'],
      ['radio-chatter', 'Radio Comms', 'Fire ground radio', '\uD83D\uDCFB', 'fire']
    ];
    var by = {}; LIST.forEach(function (s) { by[s[0]] = s; });
    var playing = {}, master = 0.7, cat = 'all';
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function apply(id) { if (playing[id]) { playing[id].a.volume = Math.min(1, playing[id].v * master / 0.7); } }
    function stop(id) { if (playing[id]) { playing[id].a.pause(); delete playing[id]; } draw(); }
    function stopAll() { Object.keys(playing).forEach(function (id) { playing[id].a.pause(); }); playing = {}; draw(); }
    function start(id) {
      var a = new Audio('assets/sounds/' + id + '.mp3'); a.loop = true;
      playing[id] = { a: a, v: 0.7 }; apply(id);
      var p = a.play(); if (p && p.catch) { p.catch(function () { stop(id); }); }
      draw();
    }
    function draw() {
      var ids = Object.keys(playing);
      mounts.forEach(function (box) {
        var h = '<div class="sbr-top"><label class="sbr-master">Master volume<input type="range" min="0" max="100" value="' + Math.round(master * 100) + '" data-master></label>' +
          '<button class="sbr-stop" type="button" data-stopall' + (ids.length ? '' : ' disabled') + '>\u25A0 Stop all</button></div>';
        if (ids.length) {
          h += '<div class="sbr-now"><div class="sbr-cap">Now playing</div>';
          ids.forEach(function (id) {
            h += '<div class="sbr-row"><span class="sbr-name">' + by[id][3] + ' ' + esc(by[id][1]) + '</span><input type="range" min="0" max="100" value="' + Math.round(playing[id].v * 100) +
              '" data-vol="' + id + '" aria-label="' + esc(by[id][1]) + ' volume"><button class="sbr-ghost" type="button" data-stop="' + id + '">Stop</button></div>';
          });
          h += '</div>';
        }
        h += '<div class="sbr-tabs" role="group" aria-label="Sound types">';
        CATS.forEach(function (c) { h += '<button type="button" class="sbr-tab"' + (cat === c[0] ? ' aria-current="page"' : '') + ' data-cat="' + c[0] + '">' + c[1] + '</button>'; });
        h += '</div>';
        CATS.slice(1).forEach(function (c) {
          if (cat !== 'all' && cat !== c[0]) { return; }
          var items = LIST.filter(function (s) { return s[4] === c[0]; });
          h += '<h3 class="sbr-h">' + c[1] + ' <span>\u00B7 ' + items.length + '</span></h3><div class="sbr-grid">';
          items.forEach(function (s) {
            h += '<button type="button" class="sbr-tile' + (playing[s[0]] ? ' on' : '') + '" aria-pressed="' + (playing[s[0]] ? 'true' : 'false') + '" data-s="' + s[0] + '"><span class="sbr-ic" aria-hidden="true">' + s[3] + '</span><b>' + esc(s[1]) + '</b><small>' + esc(s[2]) + '</small></button>';
          });
          h += '</div>';
        });
        h += '<p class="sbr-note">Tap a sound to start or stop it. This is a sample: the full board has over 100 sounds.</p>';
        box.innerHTML = h;
      });
    }
    mounts.forEach(function (box) {
      box.addEventListener('click', function (e) {
        var t = e.target.closest('[data-s]'); if (t) { var id = t.getAttribute('data-s'); if (playing[id]) { stop(id); } else { start(id); } keep(box, '[data-s="' + id + '"]'); return; }
        t = e.target.closest('[data-stop]'); if (t) { stop(t.getAttribute('data-stop')); return; }
        if (e.target.closest('[data-stopall]')) { stopAll(); return; }
        t = e.target.closest('[data-cat]'); if (t) { cat = t.getAttribute('data-cat'); draw(); keep(box, '[data-cat="' + cat + '"]'); }
      });
      box.addEventListener('input', function (e) {
        var t = e.target;
        if (t.hasAttribute('data-master')) { master = t.value / 100; Object.keys(playing).forEach(apply); }
        else if (t.hasAttribute('data-vol')) { var id = t.getAttribute('data-vol'); if (playing[id]) { playing[id].v = t.value / 100; apply(id); } }
      });
    });
    function keep(box, sel) { var el = box.querySelector(sel); if (el) { el.focus({ preventScroll: true }); } }
    window.addEventListener('pagehide', stopAll);
    draw();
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
