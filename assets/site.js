/* Digital Training Centre website: mobile menu, the "Book a demo" day and time picker, the home page tile chooser, the soundboard and day planner samples, the patient monitor frame, and a little motion. No libraries. */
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
    // A menu link to a place on the page already open (Contact on the Licence page) closes the menu.
    if (nav) { nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a') && btn) { setMenu(false); } }); }

    // "Book a demo" opens the day and time picker (see demo() below).
    d.querySelectorAll('[data-demo]').forEach(function (b) { b.addEventListener('click', function () { demo(b); }); });
    d.querySelectorAll('[data-message]').forEach(function (b) { b.addEventListener('click', function () { demo(b, b.getAttribute('data-message') || true); }); });

    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') { return; }
      if (btn && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); }
    });

    enquire();
    suiteCalc();
    below();
    volumes();
    panes();
    // E-learning page: on a phone, a switch shows one of the two options at a time.
    d.querySelectorAll('.el-two').forEach(function (two) {
      var ways = [].slice.call(two.querySelectorAll('.el-way'));
      if (ways.length !== 2) { return; }
      var sw = d.createElement('div');
      sw.className = 'el-switch'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Choose an option');
      ['Connect what you use', 'Build your own'].forEach(function (t, i) {
        var b = d.createElement('button');
        b.type = 'button'; b.textContent = t;
        b.addEventListener('click', function () { pickWay(i); });
        sw.appendChild(b);
      });
      function pickWay(i) {
        ways.forEach(function (w, n) { w.classList.toggle('on', n === i); });
        [].forEach.call(sw.children, function (b, n) { b.setAttribute('aria-pressed', n === i ? 'true' : 'false'); });
      }
      two.parentNode.insertBefore(sw, two);
      two.classList.add('tabs');
      pickWay(0);
    });
    // Soundboard clips: our own play button starts the video and then hands over to the normal controls.
    d.querySelectorAll('.clip').forEach(function (c) {
      var v = c.querySelector('video'), b = c.querySelector('.clip-play');
      if (!v || !b) { return; }
      b.addEventListener('click', function () {
        d.querySelectorAll('.clip video').forEach(function (o) { if (o !== v) { o.pause(); } });
        c.classList.add('playing'); v.controls = true; v.play();
      });
    });
    // The feature tabs stay in view under the top bar: tell the page how tall the top bar is.
    var bar = d.querySelector('.hdr');
    var sub = d.querySelector('.subnav');
    function barH() {
      if (!bar) { return; }
      d.documentElement.style.setProperty('--hdr-h', bar.offsetHeight + 'px');
      d.documentElement.style.setProperty('--sub-b', (bar.offsetHeight + (sub ? sub.offsetHeight : 0)) + 'px');   // where a page's own bar (.jump-bar) sticks
    }
    barH(); window.addEventListener('resize', barH);
    d.querySelectorAll('.flip').forEach(function (b) {
      b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
    });
    pick();
    sounds();
    planner();
    monitor();
    motion();
  }


  // The platform's own enquiry form. FORM is the public key in the form's link, not a secret.
  var FORM = 'b412e83882a554de564fa7e4296cf787f9bbef718f5e9d5f';
  var APP = 'https://digitaltrainingcentre.app';
  // Facebook, Instagram and LinkedIn's own browsers can leave an embedded form blank: there, open it as a page.
  var IN_APP = /FBAN|FBAV|FB_IAB|Instagram|LinkedInApp/i.test(navigator.userAgent || '');
  function formUrl(message) {
    return APP + '/enq/' + FORM + '?embed=1&p=' + encodeURIComponent(location.origin + location.pathname) + (message ? '&m=' + encodeURIComponent(message) : '');
  }
  // The Licence page has the form in the page itself: a link to #enquiry or #contact scrolls to it.
  function enquire() {
    // The form itself: loaded straight away (not "lazy"), because some in-app browsers, such as
    // Facebook's, never load a lazy frame and leave an empty box. It tells us its height.
    var here = d.querySelector('[data-enquiry-here]');
    // Inside the Facebook, Instagram or LinkedIn app the embedded form can stay blank, so there it is a
    // button that opens the same form on its own page.
    if (here && IN_APP) {
      here.parentNode.classList.remove('lic-embed');
      here.innerHTML = '<h2>Get in touch</h2><p>Tell us about your organisation and what you would like: a demo, or a licence. We will reply by email.</p>' +
        '<p><a class="btn" href="' + formUrl('').replace('embed=1&', '') + '" target="_blank" rel="noopener">Open the enquiry form</a></p>';
      var alt = d.querySelector('.lic-open'); if (alt) { alt.remove(); }
      here = null;
    }
    if (here) {
      var fr = d.createElement('iframe');
      fr.title = 'Get in touch'; fr.src = formUrl(''); fr.style.height = '640px';
      fr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      here.appendChild(fr);
      window.addEventListener('message', function (e) {
        var f = d.querySelector('.lic-embed iframe');
        if (!f || e.source !== f.contentWindow || e.origin !== APP || !e.data || e.data.type !== 'dtc-enquiry:height') { return; }
        var h = Number(e.data.height);
        if (isFinite(h)) { f.style.height = Math.max(120, Math.min(6000, Math.round(h))) + 'px'; }
      });
    }
    var form = d.querySelector('.lic-form');
    if (form && location.hash === '#enquiry') { setTimeout(function () { form.scrollIntoView({ block: 'start' }); }, 60); }
    var contact = d.getElementById('contact');
    if (contact && location.hash === '#contact') { setTimeout(function () { contact.scrollIntoView({ block: 'start' }); }, 60); }
  }

  // A page with "jump" boxes under its heading shows one part at a time: the part for the chosen box.
  // Everything between one part's section and the next belongs to that part.
  function panes() {
    var jump = d.querySelector('main .jump'), main = d.getElementById('main');
    if (!jump || !main) { return; }
    var links = [].slice.call(jump.querySelectorAll('a[href^="#"]')), ids = links.map(function (a) { return a.getAttribute('href').slice(1); });
    if (ids.length < 2) { return; }
    var groups = {}, cur = ids[0], on = false;
    [].forEach.call(main.children, function (el) {
      if (el.contains(jump)) { on = true; return; }
      if (!on || el.querySelector('.next')) { on = on && !el.querySelector('.next'); return; }
      if (ids.indexOf(el.id) >= 0) { cur = el.id; }
      (groups[cur] = groups[cur] || []).push(el);
    });
    function show(id) {
      ids.forEach(function (k, n) {
        (groups[k] || []).forEach(function (el) { el.hidden = k !== id; });
        if (k === id) { links[n].setAttribute('aria-current', 'true'); } else { links[n].removeAttribute('aria-current'); }
      });
    }
    function fromHash() { var h = location.hash.slice(1); return ids.indexOf(h) >= 0 ? h : ''; }
    links.forEach(function (a, n) {
      a.addEventListener('click', function (e) {
        e.preventDefault(); show(ids[n]);
        window.scrollTo(0, 0);   // each part starts at its heading, just under the buttons
        try { history.replaceState(null, '', '#' + ids[n]); } catch (err) { /* the address stays as it was */ }
      });
    });
    window.addEventListener('hashchange', function () { var h = fromHash(); if (h) { show(h); window.scrollTo(0, 0); setTimeout(function () { window.scrollTo(0, 0); }, 80); } });
    var first = fromHash();
    show(first || ids[0]);
    if (first) {   // opened at #part: show it from its heading (the browser would jump past it)
      window.scrollTo(0, 0);
      setTimeout(function () { window.scrollTo(0, 0); }, 80);
      window.addEventListener('load', function () { setTimeout(function () { window.scrollTo(0, 0); }, 80); });
    }
  }

  // Licence page: the Practical Suite price for a number of users (per user per month, including VAT).
  function suiteCalc() {
    var box = d.querySelector('[data-suite-calc]');
    if (!box) { return; }
    var r = box.querySelector('input[type=range]');
    function each(n) { return n >= 11 ? 7.5 : n >= 6 ? 12.5 : n >= 2 ? 15 : 25; }
    function gbp(v) { return '£' + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
    function set() {
      var n = Number(r.value) || 1, e = each(n), m = n * e;
      box.querySelector('[data-users]').textContent = n === Number(r.max) ? n + '+' : n;
      box.querySelector('[data-total]').textContent = gbp(m);
      box.querySelector('[data-each]').textContent = gbp(e) + ' per user';
      box.querySelector('[data-year]').textContent = gbp(m * 12) + ' a year, including VAT';
      var tier = n >= 11 ? '11' : n >= 6 ? '6' : n >= 2 ? '2' : '1';
      box.querySelectorAll('[data-tier]').forEach(function (li) { li.classList.toggle('on', li.getAttribute('data-tier') === tier); });
      r.setAttribute('aria-valuetext', n + (n === 1 ? ' user' : ' users') + ', ' + gbp(m) + ' a month');
      r.style.setProperty('--fill', ((n - 1) / (Number(r.max) - 1) * 100) + '%');
    }
    r.addEventListener('input', set);
    set();
  }

  // Licence page: choosing a band of instructors starts the enquiry form's message with it.
  function volumes() {
    var box = d.querySelector('[data-vol]');
    if (!box) { return; }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-band]');
      if (!b) { return; }
      box.querySelectorAll('[data-band]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      var msg = 'Quote request. Instructors and educators: ' + b.getAttribute('data-band');
      var tries = 0;
      (function set() {
        var f = d.querySelector('.lic-embed iframe'), a = d.querySelector('[data-enquiry-here] a.btn');
        if (a) { a.href = formUrl(msg).replace('embed=1&', ''); return; }
        if (f) { f.src = formUrl(msg); box.querySelector('[data-vol-note]').textContent = 'Added to your enquiry: ' + b.getAttribute('data-band') + ' instructors and educators. Add your details below.'; }
        else if (tries++ < 10) { setTimeout(set, 500); }
      })();
    });
  }

  // Book a demo: pick any day and a time between 08:00 and 18:00 (UK time, at least four hours from now), then fill
  // in the platform's enquiry form, which starts with the chosen time. It is a request: we confirm by email.
  var NOTICE = 4 * 60, HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function ukNow() {
    var o = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false })
        .formatToParts(new Date()).forEach(function (p) { o[p.type] = parseInt(p.value, 10); });
    } catch (e) { var n = new Date(); o = { year: n.getFullYear(), month: n.getMonth() + 1, day: n.getDate(), hour: n.getHours(), minute: n.getMinutes() }; }
    return o;
  }
  function demo(from, ask) {              // ask: open straight on the message form, no day and time
    var dlg = d.createElement('dialog');
    if (!dlg.showModal) { location.href = 'licence.html#enquiry'; return; }
    dlg.className = 'bk'; dlg.setAttribute('aria-labelledby', 'bk-title');
    var now = ukNow(), nowMin = (now.hour % 24) * 60 + now.minute, days = [], day = null, hour = null;
    for (var i = 0; days.length < 14 && i < 21; i++) {
      var t = new Date(Date.UTC(now.year, now.month - 1, now.day + i));
      var open = HOURS.filter(function (h) { return i * 1440 + h * 60 - nowMin >= NOTICE; });
      if (open.length) { days.push({ i: i, open: open, label: DAYS[t.getUTCDay()] + ' ' + t.getUTCDate() + ' ' + MONTHS[t.getUTCMonth()], full: DAYS[t.getUTCDay()] + ' ' + t.getUTCDate() + ' ' + MONTHS[t.getUTCMonth()] + ' ' + t.getUTCFullYear() }); }
    }
    function two(n) { return (n < 10 ? '0' : '') + n; }
    function pickView() {
      var h = '<button type="button" class="bk-x" data-x aria-label="Close">Close</button><h2 id="bk-title">Book a demo</h2>' +
        '<p class="bk-lead"><b>Free, no obligation demo before you buy.</b> Choose any day and a time between 08:00 and 18:00 (UK time). We will confirm by email.</p>' +
        '<p class="bk-cap" id="bk-d">Day</p><div class="bk-days" role="group" aria-labelledby="bk-d">';
      days.forEach(function (x, n) { h += '<button type="button" class="bk-b" data-day="' + n + '" aria-pressed="' + (day === n ? 'true' : 'false') + '">' + x.label + '</button>'; });
      h += '</div><p class="bk-cap" id="bk-t">Time</p><div class="bk-times" role="group" aria-labelledby="bk-t">';
      HOURS.forEach(function (hr) {
        var ok = day !== null && days[day].open.indexOf(hr) >= 0;
        h += '<button type="button" class="bk-b" data-hour="' + hr + '"' + (ok ? '' : ' disabled') + ' aria-pressed="' + (ok && hour === hr ? 'true' : 'false') + '">' + two(hr) + ':00</button>';
      });
      h += '</div><p class="bk-note">' + (day === null ? 'Pick a day to see the times.' : 'Demos need at least four hours\' notice.') + '</p>' +
        '<div class="bk-acts"><button type="button" class="btn" data-go' + (day !== null && hour !== null ? '' : ' disabled') + '>Continue</button>' +
        '<button type="button" class="bk-link" data-ask>Just ask a question</button></div>';
      dlg.innerHTML = h;
    }
    function formView(message, plain) {      // plain: a message with no day and time to go back and change
      if (IN_APP) {
        dlg.innerHTML = '<button type="button" class="bk-x" data-x aria-label="Close">Close</button>' +
          (message && !plain ? '<p class="bk-chosen"><b>' + message.replace('Demo requested: ', '') + '</b><button type="button" class="bk-link" data-back>Change</button></p>' : '<h2 id="bk-title">Ask a question</h2>') +
          '<p class="bk-lead">Add your details on the next page and we will confirm by email.</p>' +
          '<div class="bk-acts"><a class="btn" href="' + formUrl(message).replace('embed=1&', '') + '" target="_blank" rel="noopener">Continue to your details</a></div>';
        return;
      }
      dlg.innerHTML = '<button type="button" class="bk-x" data-x aria-label="Close">Close</button>' +
        (message && !plain ? '<p class="bk-chosen"><b>' + message.replace('Demo requested: ', '') + '</b><button type="button" class="bk-link" data-back>Change</button></p>' : '') +
        '<iframe class="bk-frame" title="Your details" src="' + formUrl(message) + '"></iframe>';
    }
    function onMsg(e) {
      var f = dlg.querySelector('.bk-frame');
      if (!f || e.source !== f.contentWindow || e.origin !== APP || !e.data || e.data.type !== 'dtc-enquiry:height') { return; }
      var hgt = Number(e.data.height);
      if (isFinite(hgt)) { f.style.height = Math.max(200, Math.min(hgt, window.innerHeight * 0.92 - 110)) + 'px'; }
    }
    dlg.addEventListener('click', function (e) {
      var t = e.target;
      if (t === dlg || t.hasAttribute('data-x')) { dlg.close(); return; }
      if (t.hasAttribute('data-day')) { day = Number(t.getAttribute('data-day')); if (hour !== null && days[day].open.indexOf(hour) < 0) { hour = null; } pickView(); return; }
      if (t.hasAttribute('data-hour')) { hour = Number(t.getAttribute('data-hour')); pickView(); return; }
      if (t.hasAttribute('data-go')) { formView('Demo requested: ' + days[day].full + ' at ' + two(hour) + ':00 (UK time)'); return; }
      if (t.hasAttribute('data-ask')) { formView(''); return; }
      if (t.hasAttribute('data-back')) { pickView(); }
    });
    dlg.addEventListener('close', function () { window.removeEventListener('message', onMsg); dlg.remove(); if (from && from.focus) { from.focus(); } });
    window.addEventListener('message', onMsg);
    if (ask) { formView(ask === true ? '' : ask, true); } else { pickView(); }
    d.body.appendChild(dlg);
    dlg.showModal();
  }

  // The fade along the bottom of the window: shown while there is more page below, gone at the end.
  function below() {
    var f = d.createElement('div');
    f.className = 'more-below'; f.setAttribute('aria-hidden', 'true');
    d.body.appendChild(f);
    function set() {
      var e = d.documentElement;
      f.classList.toggle('end', e.scrollHeight - (window.scrollY + window.innerHeight) < 140);
    }
    window.addEventListener('scroll', set, { passive: true });
    window.addEventListener('resize', set);
    set();
  }

  // Home page "What it does": the seven tiles are plain links in the page. Here they become buttons that choose
  // which area the preview shows. All seven previews share one grid cell, so the section never changes height.
  // A screenshot is only fetched when its tile is picked (or about to be).
  function pick() {
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var side = window.matchMedia ? window.matchMedia('(min-width:980px)') : { matches: true };
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    d.querySelectorAll('[data-pick]').forEach(function (box, k) {
      var links = [].slice.call(box.querySelectorAll('a.tile'));
      var list = box.querySelector('.tiles');
      if (!links.length || !list) { return; }
      var pv = d.createElement('section'), h = '', btns = [];
      pv.className = 'pv'; pv.id = 'pv-' + k; pv.setAttribute('aria-label', 'Preview');
      links.forEach(function (a, i) {
        var name = a.querySelector('b').textContent, names = a.getAttribute('data-names');
        h += '<div class="pv-one" id="pv-' + k + '-' + i + '">';
        if (names) {
          h += '<ul class="pv-shot pv-names" aria-label="Connections">' + names.split('|').map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>';
        } else {
          h += '<figure class="pv-shot"><img width="1600" height="1000" decoding="async" data-src="' + esc(a.getAttribute('data-img')) + '" alt="' + esc(a.getAttribute('data-alt') || '') + '"></figure>';
        }
        h += '<div class="pv-text"><h3>' + esc(a.getAttribute('data-head')) + '</h3><p>' + esc(a.getAttribute('data-say')) + '</p>' +
          '<a class="btn small" href="' + esc(a.getAttribute('href')) + '">See ' + esc(name) + '</a></div></div>';
        var b = d.createElement('button');
        b.type = 'button'; b.className = a.className; b.innerHTML = a.innerHTML;
        b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-controls', pv.id);
        a.parentNode.setAttribute('role', 'presentation');
        a.parentNode.replaceChild(b, a);
        btns.push(b);
      });
      pv.innerHTML = h;
      list.setAttribute('role', 'group'); list.setAttribute('aria-label', 'Areas of the system');
      box.appendChild(pv);
      var ones = [].slice.call(pv.children);
      function load(i) { var img = ones[i].querySelector('img[data-src]'); if (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); } }
      function choose(i, tapped) {
        load(i);
        btns.forEach(function (b, n) { b.setAttribute('aria-pressed', n === i ? 'true' : 'false'); });
        ones.forEach(function (o, n) { o.classList.toggle('on', n === i); });
        if (tapped && !side.matches) { pv.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }
      }
      btns.forEach(function (b, i) {
        b.addEventListener('click', function () { choose(i, true); });
        b.addEventListener('pointerenter', function () { load(i); });
        b.addEventListener('focus', function () { load(i); });
        b.addEventListener('keydown', function (e) {
          var step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
          if (step) { e.preventDefault(); btns[(i + step + btns.length) % btns.length].focus(); }
        });
      });
      choose(0, false);
    });
  }

  // The patient monitor from the platform, shown in a frame. Nothing is fetched from the platform until the
  // visitor presses Start (or picks a patient). The patients and screen styles are the platform's own names.
  function monitor() {
    var PATIENTS = [['normal', 'Normal adult'], ['sepsis', 'Sepsis'], ['stemi', 'Heart attack (anterior STEMI)'], ['vf', 'VF arrest']];
    var SKINS = [['classic', 'Classic'], ['tiles', 'Tiles'], ['touch', 'Touch'], ['rescue', 'Rescue'], ['s3', 'Navy'], ['clear', 'Clear']];
    // The platform only lets this website show the monitor in a frame.
    var home = /(^|\.)digitaltrainingcentre\.com$/.test(location.hostname);
    d.querySelectorAll('[data-monitor]').forEach(function (box, k) {
      var frame = box.querySelector('.mn-frame'), base = box.getAttribute('data-url');
      if (!frame || !base) { return; }
      var patient = 'normal', skin = 'classic', started = false, timer = 0, ifr = null;
      var goFull = frame.requestFullscreen || frame.webkitRequestFullscreen;
      var canFull = !!goFull && (d.fullscreenEnabled || d.webkitFullscreenEnabled);
      function url() { return base + '?patient=' + patient + '&skin=' + skin; }

      var plain = frame.querySelector('a');
      var go = d.createElement('button');
      go.type = 'button'; go.className = 'btn mn-go'; go.textContent = 'Start the monitor';
      if (plain) { frame.replaceChild(go, plain); } else { frame.appendChild(go); }
      var msg = d.createElement('div');
      msg.className = 'mn-msg'; msg.setAttribute('role', 'status'); msg.hidden = true;
      frame.appendChild(msg);

      var sid = 'mn-skin-' + k;
      var h = '<p class="mn-cap" id="mn-pt-' + k + '">Choose a patient</p><div class="mn-pts" role="group" aria-labelledby="mn-pt-' + k + '">';
      PATIENTS.forEach(function (p) { h += '<button type="button" class="mn-btn" aria-pressed="' + (p[0] === patient ? 'true' : 'false') + '" data-p="' + p[0] + '">' + p[1] + '</button>'; });
      h += '</div><label class="mn-cap" for="' + sid + '">Screen style</label><select class="mn-sel" id="' + sid + '">';
      SKINS.forEach(function (s) { h += '<option value="' + s[0] + '">' + s[1] + '</option>'; });
      h += '</select>' + (canFull ? '<div class="mn-acts"><button type="button" class="mn-btn" data-full>Full screen</button></div>' : '');
      var sidePanel = d.createElement('div');
      sidePanel.className = 'mn-side'; sidePanel.innerHTML = h;
      box.appendChild(sidePanel);
      box.classList.add('on');

      function fail() {
        msg.innerHTML = '<b>The monitor did not load in this page.</b><a class="btn small" target="_blank" rel="noopener" href="' + url() + '">Open in a new tab</a>';
        msg.hidden = false;
      }
      // A fresh frame each time, so the browser's Back button is left alone.
      function run() {
        var ok = false;
        started = true;
        clearTimeout(timer);
        msg.hidden = true;
        frame.classList.add('live');
        if (ifr) { frame.removeChild(ifr); }
        ifr = d.createElement('iframe');
        ifr.title = 'Patient monitor';
        ifr.setAttribute('loading', 'lazy');
        ifr.setAttribute('allow', 'fullscreen; autoplay');
        ifr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        // A refused frame still reports that it loaded, so the report is only believed on this website's own address.
        ifr.addEventListener('load', function () { ok = home; });
        ifr.src = url();
        frame.insertBefore(ifr, msg);
        timer = setTimeout(function () { if (!ok) { fail(); } }, 8000);
      }
      function sync() {
        sidePanel.querySelectorAll('[data-p]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-p') === patient ? 'true' : 'false'); });
      }
      go.addEventListener('click', function () { run(); if (ifr) { ifr.focus(); } });
      sidePanel.addEventListener('click', function (e) {
        var t = e.target.closest('[data-p]');
        if (t) { patient = t.getAttribute('data-p'); sync(); run(); return; }
        if (e.target.closest('[data-full]')) {
          if (!started) { run(); }
          var p = goFull.call(frame);
          if (p && p.catch) { p.catch(function () {}); }
        }
      });
      sidePanel.querySelector('select').addEventListener('change', function (e) {
        skin = e.target.value; sync();
        if (started) { run(); }
      });
    });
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

  // Day planner sample, laid out like the planner in the platform: a day of lesson tiles, morning and afternoon.
  // A tile opens the side board with that lesson's aim and, for five lessons, four of its slides.
  // No slide picture is fetched until its lesson is opened.
  function planner() {
    var mounts = d.querySelectorAll('[data-planner]');
    if (!mounts.length) { return; }
    // id, start, title, minutes, afternoon, taught, aim, outcomes (lessons with slides), slide descriptions
    var DAY = [
      ['intro', '09:00', 'Welcome, housekeeping, course overview and assessment methods', 20, 0, 1,
        'Learners know what the three days involve, how they will be assessed and what is expected of them.'],
      ['role', '09:20', 'Role and responsibilities of a first aider, infection control and consent', 35, 0, 1,
        'Learners understand the role and responsibilities of a workplace first aider, how to prevent infection and when consent is needed.',
        ['Identify the role and responsibilities of a first aider.', 'Identify how to minimise the risk of infection to themselves and others.', 'Identify the need for consent to provide first aid.'],
        ['Cover slide: Role and responsibilities of a first aider, infection control and consent, with the training company’s name and logo',
          'Slide: What does a first aider do? A numbered list of seven duties, from assessing an incident safely to dealing with post-incident stress',
          'Slide: Staying safe from infection, in five steps from covering your own cuts to washing your hands again',
          'Check question: When is consent implied? Answer: when the casualty is unresponsive and cannot give consent']],
      ['scene', '09:55', 'Scene survey, primary survey and summoning help', 45, 0, 1,
        'Learners can assess an emergency situation safely: conduct a scene survey, a primary survey of a casualty and summon help.',
        ['Conduct a scene survey.', 'Conduct a primary survey of a casualty using DR C ABCDE.', 'Summon appropriate assistance when necessary.'],
        ['Cover slide: Scene survey, primary survey and summoning help, with the training company’s name and logo',
          'Slide: DR C ABCDE, the primary survey, with one line for each letter from Danger to Exposure',
          'Slide: Calling for help, five points including calling 999 or 112 on speakerphone',
          'Check question: What details do you give the call handler? Answer: where you are, what happened, the number of casualties and what is wrong with them, and your phone number']],
      ['', '10:40', 'Break', 15, 0, 1],
      ['cpr', '10:55', 'CPR and safe use of an AED', 70, 0, 0,
        'Learners can recognise when CPR is needed and demonstrate adult CPR with an AED on a manikin.',
        ['Identify when to administer CPR.', 'Demonstrate adult CPR on a manikin: 30 compressions, then 2 breaths.', 'Place AED pads correctly and follow the AED’s instructions.'],
        ['Cover slide: CPR and safe use of an AED, with the training company’s name and logo',
          'Slide: 30 : 2 in large figures. 30 chest compressions then 2 rescue breaths',
          'Slide: Using an AED, in five steps from switching it on to restarting CPR when told',
          'Check question: How deep and how fast are adult compressions? Answer: 5 to 6 cm deep at 100 to 120 compressions a minute']],
      ['', '12:05', 'Lunch', 30, 1, 0],
      ['recovery', '12:35', 'Unconscious casualty: the recovery position and monitoring breathing', 40, 1, 0,
        'Learners can identify when to use the recovery position, place a casualty in it and keep monitoring their breathing.',
        ['Identify when a casualty should be placed in the recovery position.', 'Demonstrate placing a casualty into the recovery position.', 'Demonstrate continual monitoring of breathing.'],
        ['Cover slide: Unconscious casualty: the recovery position and monitoring breathing, with the training company’s name and logo',
          'Slide: The recovery position: when? Five points, starting with a lowered level of response',
          'Slide: Placing a casualty in the recovery position, in six steps',
          'Check question: When would you put a casualty in the recovery position? Answer: when they have lowered response levels, are breathing normally, do not need CPR and are uninjured, or the airway is at risk']],
      ['seizures', '13:15', 'Seizures', 15, 1, 0,
        'Learners can identify how to give first aid to a casualty having a generalised seizure.'],
      ['choking', '13:30', 'Choking', 35, 1, 0,
        'Learners can recognise when a casualty is choking and demonstrate first aid for a choking adult using a training device.',
        ['Identify mild and severe choking.', 'Demonstrate encouraging to cough, up to 5 back blows and up to 5 abdominal thrusts.', 'Say when to call 999 or 112 and start CPR.'],
        ['Cover slide: Choking, with the training company’s name and logo',
          'Slide: Mild or severe choking? The signs of each',
          'Slide: Severe choking in an adult, in six steps from encouraging a cough to starting CPR',
          'Check question: How many back blows and abdominal thrusts? Answer: up to 5 back blows then up to 5 abdominal thrusts']],
      ['', '14:05', 'Break', 10, 1, 0],
      ['bleeding', '14:15', 'Wounds and external bleeding', 50, 1, 0,
        'Learners can identify life-threatening bleeding and give first aid to a casualty with external bleeding.'],
      ['shock', '15:05', 'Shock', 20, 1, 0,
        'Learners know how to recognise and give first aid to a casualty suffering from shock.'],
      ['minor', '15:25', 'Minor injuries, nosebleeds and minor burns and scalds', 30, 1, 0,
        'Learners know how to give first aid for minor injuries: small cuts, grazes, bruises, splinters, nosebleeds, and minor burns and scalds.'],
      ['practice', '15:55', 'Practical assessments: Unit 1 skills', 30, 1, 0,
        'Learners complete any Unit 1 practical assessments still to be observed.'],
      ['paper', '16:25', 'Unit 1 invigilated multiple choice paper (15 questions, 25 minutes)', 25, 1, 0,
        'Learners sit the Unit 1 multiple choice paper under examination conditions.']
    ];
    var by = {}; DAY.forEach(function (l) { if (l[0]) { by[l[0]] = l; } });
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var side = window.matchMedia ? window.matchMedia('(min-width:980px)') : { matches: true };
    var cols = window.matchMedia ? window.matchMedia('(min-width:700px)') : { matches: true };
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function src(id, n) { return 'assets/img/planner/' + id + '-' + (n + 1) + '.webp'; }

    mounts.forEach(function (box, k) {
      var bid = 'pl-board-' + k, open = '', at = 0;
      var h = '<div class="pl-wrap"><div class="pl-plan"><button type="button" class="pl-head" aria-expanded="false"><b>First Aid at Work · Day 1</b><span>09:00 to 16:50 · 7h 50m</span><i class="pl-open">Open the day</i></button>' +
        '<p class="pl-hint">Tap a lesson to open it. Five have sample slides.</p><div class="pl-cols">';
      [0, 1].forEach(function (pm) {
        h += '<div class="pl-half"><p class="pl-ampm" aria-hidden="true">' + (pm ? 'PM' : 'AM') + '</p><ol aria-label="' + (pm ? 'Afternoon' : 'Morning') + '">';
        DAY.forEach(function (l) {
          if (l[4] !== pm) { return; }
          var inner = '<span class="pl-grip" aria-hidden="true"></span><span class="pl-time">' + l[1] + '</span><span class="pl-body"><span class="pl-title">' + esc(l[2]) + '</span>' +
            '<span class="pl-meta">' + l[3] + ' min' + (l[8] ? ' <span class="pl-chip">Slides</span>' : '') + '</span></span>';
          if (!l[0]) { h += '<li><div class="pl-tile rest' + (l[5] ? ' done' : '') + '">' + inner + '</div></li>'; return; }
          h += '<li><button type="button" class="pl-tile' + (l[5] ? ' done' : '') + '" aria-expanded="false" aria-controls="' + bid + '" data-l="' + l[0] + '">' + inner +
            '<span class="pl-tick" aria-hidden="true">✓</span></button></li>';
        });
        h += '</ol></div>';
      });
      h += '</div></div><section class="pl-board" id="' + bid + '" tabindex="-1" aria-labelledby="' + bid + '-h"></section></div>';
      box.innerHTML = h;
      box.classList.add('on');
      box.classList.add('shut');
      var head = box.querySelector('.pl-head');
      head.addEventListener('click', function () {
        var shut = box.classList.toggle('shut');
        head.setAttribute('aria-expanded', shut ? 'false' : 'true');
        head.querySelector('.pl-open').textContent = shut ? 'Open the day' : 'Close';
      });
      var wrap = box.querySelector('.pl-wrap'), board = box.querySelector('.pl-board');

      // Beside the plan on a wide screen; under the tapped column on a phone; under the plan in between.
      function place() {
        var tile = open && box.querySelector('[data-l="' + open + '"]');
        if (tile && !cols.matches) { tile.closest('.pl-half').after(board); } else if (board.parentNode !== wrap) { wrap.appendChild(board); }
        board.hidden = !open && !side.matches;
      }
      function show() {
        var img = board.querySelector('.pl-slide img'), l = by[open];
        if (!img) { return; }
        img.src = src(open, at); img.alt = l[8][at];
        board.querySelector('.pl-count').textContent = 'Slide ' + (at + 1) + ' of ' + l[8].length;
        board.querySelector('[data-prev]').setAttribute('aria-disabled', at === 0 ? 'true' : 'false');
        board.querySelector('[data-next]').setAttribute('aria-disabled', at === l[8].length - 1 ? 'true' : 'false');
        if (at + 1 < l[8].length) { new Image().src = src(open, at + 1); }
      }
      function draw() {
        var l = by[open], b;
        box.querySelectorAll('[data-l]').forEach(function (t) { t.setAttribute('aria-expanded', t.getAttribute('data-l') === open ? 'true' : 'false'); });
        if (!l) {
          b = '<h3 id="' + bid + '-h">Pick a lesson to see its slides.</h3><p>Each lesson opens here with its aim. Five lessons on this day have sample slides.</p>' +
            '<div class="pl-slide pl-empty" aria-hidden="true"><span>Slides show here</span></div>';
        } else {
          b = '<div class="pl-btop"><span class="pl-when">Starts ' + l[1] + ' · ' + l[3] + ' minutes</span><button type="button" class="pl-btn" data-close>Close</button></div>' +
            '<h3 id="' + bid + '-h">' + esc(l[2]) + '</h3><div class="pl-cap">Aim</div><p>' + esc(l[6]) + '</p>';
          if (l[8]) {
            b += '<div class="pl-cap">By the end, learners can</div><ul class="pl-pts">' + l[7].map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
              '<div class="pl-cap">Slides</div><figure class="pl-slide"><img width="1280" height="720" loading="lazy" decoding="async" alt=""></figure>' +
              '<div class="pl-nav"><button type="button" class="pl-btn" data-prev>Previous</button><span class="pl-count" aria-live="polite"></span><button type="button" class="pl-btn" data-next>Next</button></div>';
          } else {
            b += '<p class="pl-note">Slides for this lesson are in the platform.</p>';
          }
        }
        board.innerHTML = b;
        place();
        show();
      }
      function step(by1) {
        var l = by[open];
        if (!l || !l[8]) { return; }
        var n = Math.max(0, Math.min(l[8].length - 1, at + by1));
        if (n !== at) { at = n; show(); }
      }
      function close() {
        var tile = open && box.querySelector('[data-l="' + open + '"]');
        if (!tile) { return; }
        open = ''; draw();
        tile.focus({ preventScroll: true });
      }
      box.addEventListener('click', function (e) {
        var t = e.target.closest('[data-l]');
        if (t) {
          open = t.getAttribute('data-l'); at = 0; draw();
          board.focus({ preventScroll: true });
          if (!side.matches) { board.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); }
          return;
        }
        if (e.target.closest('[data-close]')) { close(); return; }
        if (e.target.closest('[data-prev]')) { step(-1); return; }
        if (e.target.closest('[data-next]')) { step(1); }
      });
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && open) { close(); return; }
        if (!board.contains(e.target)) { return; }
        if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      });
      [side, cols].forEach(function (q) { if (q.addEventListener) { q.addEventListener('change', place); } });
      draw();
    });
  }

  // Motion is extra: the page is complete without it, and it stays off when the visitor asks for less motion.
  function motion() {
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) { return; }

    // As the page scrolls, once each: text slides in from the left, pictures rise, and tiles and
    // cards pop in one after another. Only things below the first screen are held back, so
    // nothing the visitor lands on is ever hidden.
    if ('IntersectionObserver' in window) {
      var KINDS = [
        ['rv-pop', '.fcards > li, .tiles > li, .af-grid > li, .am-photos > figure, .grid3 > figure, .grid2 > figure, .st-cards > li, .gds > li, .lic-flip, .rowpair, .by, .clip'],
        ['rv-l', 'h2, h2 + p, .items > li, .ent-grid > li, .el-ways p, .lic-contact p, .af-own p, .prose > p'],
        ['rv-up', 'figure.shot, .widephoto, .pp-fig, .tf-stage, .lic-vol, .lic-form, .say-run, .phones, .next, .st-end, .mn-frame, .sb']
      ];
      var io = new IntersectionObserver(function (entries) {
        var turn = new Map();
        entries.forEach(function (en) {
          if (!en.isIntersecting) { return; }
          var el = en.target, n = turn.get(el.parentNode) || 0;
          turn.set(el.parentNode, n + 1);
          el.style.transitionDelay = Math.min(n, 7) * (el.classList.contains('rv-pop') ? 110 : 70) + 'ms';
          el.classList.add('in'); io.unobserve(el);
          el.addEventListener('transitionend', function done(e) {
            if (e.target === el) { el.classList.remove('rv', 'rv-pop', 'rv-l', 'rv-up', 'in'); el.style.transitionDelay = ''; el.removeEventListener('transitionend', done); }
          });
        });
      }, { rootMargin: '0px 0px -6% 0px' });
      var main = d.getElementById('main');
      KINDS.forEach(function (kind) {
        if (!main) { return; }
        [].forEach.call(main.querySelectorAll(kind[1]), function (el) {
          if (el.closest('.hero, .head, .rv, dialog') || el.querySelector('.rv')) { return; }
          if (el.getBoundingClientRect().top > window.innerHeight * 0.92) { el.classList.add('rv', kind[0]); io.observe(el); }
        });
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
