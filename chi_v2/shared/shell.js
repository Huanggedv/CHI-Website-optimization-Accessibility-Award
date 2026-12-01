/*
 * CHI 2027 merged site — shell
 * - Injects the one sidebar every page uses (and a mobile top bar).
 * - window.CHIStore: the localStorage keys shared by all pages (same keys as Program's lib/store.ts).
 * - Loads Ask CHI on every page except Program (which renders it itself).
 * Include it as the first thing in <body data-page="…">.
 */
(function () {
  'use strict';
  var script = document.currentScript;
  var ROOT = new URL('../', script.src).href; // site root, works on any host or sub-path
  var body = document.body;
  var page = body.getAttribute('data-page') || '';

  /* ---------------- store ---------------- */
  var KEYS = { plan: 'chi-plan', papers: 'chi-saved-papers', interests: 'chi-user-interests', awards: 'chi-award-plan', people: 'chi-people-saves', profile: 'chi-profile', welcome: 'chi-welcome' };
  var DEFAULTS = {
    plan: ['access-beyond-compliance', 'learning-together'],
    papers: ['ai-shared-control-paper-2', 'access-beyond-compliance-paper-2', 'creative-tools-paper-1', 'learning-together-paper-2', 'privacy-practice-paper-1'],
    awards: [],
    people: {},
    profile: null,
    welcome: null,
    interests: { primary: 'Human-AI Interaction', explore: ['Accessibility', 'Design Tools', 'Critical Design'] }
  };
  function read(name) {
    try {
      var raw = localStorage.getItem(KEYS[name]);
      if (raw !== null) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return JSON.parse(JSON.stringify(DEFAULTS[name]));
  }
  function write(name, value) {
    try { localStorage.setItem(KEYS[name], JSON.stringify(value)); } catch (e) { /* ignore */ }
    window.dispatchEvent(new CustomEvent('chi-store', { detail: { key: KEYS[name] } }));
  }
  function toggle(name, id) {
    var list = read(name);
    var i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    write(name, list);
    return i < 0;
  }
  function interests() {
    var v = read('interests');
    if (!v || !v.primary) v = DEFAULTS.interests;
    var list = [v.primary].concat(v.explore || []).map(function (s) { return String(s).replace(/–/g, '-').trim(); });
    return list.filter(function (s, i) { return s && list.indexOf(s) === i; });
  }
  function myCount() {
    return read('plan').length + read('papers').length + read('awards').length + Object.keys(read('people') || {}).length;
  }
  // Who the attendee is (set on welcome/). role is one of ROLES; welcome is 'done' or 'skipped'.
  var ROLES = {
    undergrad: 'Undergraduate student', masters: "Master's student", phd: 'PhD student',
    academic: 'Academic', industry: 'Industry', other: 'Attendee'
  };
  function profile() { var p = read('profile'); return p && p.name ? p : null; }
  function profileLabel(p) {
    p = p || profile(); if (!p) return '';
    return [ROLES[p.role] || '', p.firstTime ? 'First CHI' : '', p.presenting ? 'Presenting' : ''].filter(Boolean).join(' · ');
  }
  window.CHIStore = { KEYS: KEYS, read: read, write: write, toggle: toggle, interests: interests, myCount: myCount, root: ROOT,
    ROLES: ROLES, profile: profile, profileLabel: profileLabel };

  /* ---------------- first visit → welcome ---------------- */
  if (page === 'welcome') { window.CHIShell = { root: ROOT, page: page }; return; }
  if (!profile() && !read('welcome')) {
    var here = location.pathname.slice(new URL(ROOT).pathname.length) + location.search + location.hash;
    location.replace(ROOT + 'welcome/?next=' + encodeURIComponent(here));
    return;
  }

  /* ---------------- sidebar ---------------- */
  var I = {
    program: '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14c2 .7 3 2.8 3 6"/>',
    recommendations: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    awards: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6"/>',
    accessibility: '<circle cx="12" cy="4.5" r="1.6"/><path d="M5 8l7 1.5L19 8M12 9.5V14l-3 6M12 14l3 6"/>',
    my: '<path d="M7 4h10v16l-5-3.5L7 20z"/>'
  };
  var ITEMS = [
    ['program', 'Program', 'program/'],
    ['map', 'Map', 'map/'],
    ['people', 'People', 'people/'],
    ['recommendations', 'Recommendations', 'people/#recommendations'],
    ['awards', 'Awards', 'awards/'],
    ['accessibility', 'Accessibility', 'accessibility/']
  ];
  function link(item, badge) {
    return '<li><a href="' + ROOT + item[2] + '" data-nav="' + item[0] + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[item[0]] + '</svg>' +
      '<span>' + item[1] + '</span>' + (badge ? '<span class="chi-badge" id="chiMyCount">0</span>' : '') + '</a></li>';
  }
  var brand = '<a class="chi-brand" href="' + ROOT + 'program/"><span class="chi-brand-mark" aria-hidden="true">CHI</span><span><b>CHI 2027</b><small>Pittsburgh · May 10–14</small></span></a>';
  var side = document.createElement('nav');
  side.className = 'chi-side';
  side.id = 'chiSide';
  side.setAttribute('aria-label', 'Site');
  side.innerHTML = brand +
    '<ul class="chi-nav">' + ITEMS.map(function (it) { return link(it); }).join('') + '</ul>' +
    '<div class="chi-sep"></div>' +
    '<ul class="chi-nav">' + link(['my', 'My', 'my/'], true) + '</ul>' +
    '<div id="chiMe" class="chi-me"></div>';

  var skip = document.createElement('a');
  skip.className = 'chi-skip';
  skip.href = '#main';
  skip.textContent = 'Skip to content';

  var top = document.createElement('div');
  top.className = 'chi-topbar';
  top.innerHTML = brand + '<button class="chi-menu" type="button" aria-controls="chiSide" aria-expanded="false">Menu</button>';

  body.classList.add('chi-shell-body');
  body.insertBefore(side, body.firstChild);
  body.insertBefore(top, body.firstChild);
  body.insertBefore(skip, body.firstChild);

  var menu = top.querySelector('.chi-menu');
  var scrim = null;
  function setMenu(open) {
    body.classList.toggle('chi-nav-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
    if (open && !scrim) { scrim = document.createElement('div'); scrim.className = 'chi-scrim'; scrim.onclick = function () { setMenu(false); }; body.appendChild(scrim); }
    if (!open && scrim) { scrim.remove(); scrim = null; }
  }
  menu.addEventListener('click', function () { setMenu(!body.classList.contains('chi-nav-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('chi-nav-open')) setMenu(false); });
  side.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

  function setActive(id) {
    side.querySelectorAll('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  setActive(page === 'people' && location.hash === '#recommendations' ? 'recommendations' : page);

  function refreshMe() {
    var el = document.getElementById('chiMe'), p = profile(); if (!el) return;
    var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    el.innerHTML = p
      ? '<a href="' + ROOT + 'welcome/?edit=1"><span class="chi-me-initials" aria-hidden="true">' + esc(p.name.trim().split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join('').toUpperCase()) + '</span>' +
        '<span><b>' + esc(p.name) + '</b><small>' + esc(ROLES[p.role] || 'Edit profile') + '</small></span></a>'
      : '<a class="chi-me-signup" href="' + ROOT + 'welcome/?next=' + encodeURIComponent(location.pathname.slice(new URL(ROOT).pathname.length)) + '"><b>Create your profile</b><small>Personalise Program and People</small></a>';
  }
  refreshMe();
  window.addEventListener('chi-store', refreshMe);
  window.addEventListener('pageshow', refreshMe);

  function refreshCount() { var el = document.getElementById('chiMyCount'); if (el) el.textContent = String(myCount()); }
  refreshCount();
  window.addEventListener('chi-store', refreshCount);
  window.addEventListener('storage', refreshCount);
  window.addEventListener('pageshow', refreshCount);

  /* ---------------- toast ---------------- */
  var toastEl = null, toastTimer = null;
  function toast(message) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'chi-toast'; toastEl.setAttribute('role', 'status'); body.appendChild(toastEl); }
    toastEl.textContent = message; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  window.CHIShell = { root: ROOT, page: page, setActive: setActive, toast: toast, refreshCount: refreshCount };


  /* ---------------- tour (spotlight on the real page) ---------------- */
  // Runs on Program after sign-up (chi-tour = "pending") or with ?tour=1. 5 steps, skippable, Esc skips.
  var TOUR_KEY = 'chi-tour';
  function peopleLine(role) {
    if (role === 'undergrad' || role === 'masters') return 'Find people working on your topic and labs you might apply to.';
    if (role === 'phd') return 'Find possible mentors, committee members and peers in your area.';
    if (role === 'academic') return 'Find peers in your field and students whose work you want to follow.';
    if (role === 'industry') return 'Find researchers whose work maps to your product questions.';
    return 'Find people by topic, institution or method.';
  }
  function tourSteps() {
    var p = profile() || {};
    return [
      { sel: '.slot-card||.slot-open', title: 'Open a session', body: 'See its papers, then add it to My plan. What’s on now is always at the top.' },
      { sel: '.room-link', title: 'Find the room', body: 'Room names open the Map with that room highlighted.' },
      { sel: '.chi-side [data-nav="people"]||.chi-menu', title: 'Meet people', body: peopleLine(p.role) + ' Recommendations follow your interests.' + (innerWidth <= 900 ? ' People is in the menu.' : '') },
      { sel: '.chi-side [data-nav="my"]||.chi-menu', title: 'Everything you save', body: 'Sessions, papers and people you save all land in My.' + (innerWidth <= 900 ? ' Find it in the menu.' : ' The number counts them.') },
      { sel: '.chat-launcher', title: 'Ask CHI', body: p.firstTime ? 'First CHI? Ask anything, like “Where do I get my badge?” or “Is there a quiet room?”' : 'Ask about sessions, rooms or access, like “Is there a quiet room?”' }
    ];
  }
  function visible(el) {
    if (!el) return false; var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && getComputedStyle(el).visibility !== 'hidden';
  }
  // sel may list fallbacks separated by "||" (e.g. sidebar item, else the mobile Menu button).
  function findTarget(sel) {
    var alts = sel.split('||');
    for (var a = 0; a < alts.length; a++) {
      var all = document.querySelectorAll(alts[a]);
      for (var j = 0; j < all.length; j++) if (visible(all[j])) return all[j];
    }
    return null;
  }
  function startTour() {
    var steps = tourSteps(), i = 0, wrap, spot, card, prevFocus = document.activeElement;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function target(k) { return findTarget(steps[k].sel); }
    function end(done) {
      try { localStorage.setItem(TOUR_KEY, JSON.stringify(done ? 'done' : 'skipped')); } catch (e) { /* ignore */ }
      window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); document.removeEventListener('keydown', onKey, true);
      if (wrap) wrap.remove();
      if (prevFocus && prevFocus.focus) prevFocus.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); end(false); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    }
    function go(d) {
      var k = i + d;
      while (k >= 0 && k < steps.length && !target(k)) k += d;
      if (k >= steps.length) { end(true); return; }
      if (k < 0) return;
      i = k; show();
    }
    function place() {
      var el = target(i); if (!el) return;
      var r = el.getBoundingClientRect(), pad = 6;
      spot.style.left = (r.left - pad) + 'px'; spot.style.top = (r.top - pad) + 'px';
      spot.style.width = (r.width + pad * 2) + 'px'; spot.style.height = (r.height + pad * 2) + 'px';
      var cw = card.offsetWidth, ch = card.offsetHeight, vw = innerWidth, vh = innerHeight, gap = 16, x, y, side;
      if (r.right + gap + cw < vw - 12) { side = 'right'; x = r.right + gap; y = r.top + r.height / 2 - ch / 2; }
      else if (r.bottom + gap + ch < vh - 12) { side = 'bottom'; x = r.left + r.width / 2 - cw / 2; y = r.bottom + gap; }
      else if (r.top - gap - ch > 12) { side = 'top'; x = r.left + r.width / 2 - cw / 2; y = r.top - gap - ch; }
      else { side = 'left'; x = r.left - gap - cw; y = r.top + r.height / 2 - ch / 2; }
      x = Math.max(12, Math.min(x, vw - cw - 12)); y = Math.max(12, Math.min(y, vh - ch - 12));
      card.style.left = x + 'px'; card.style.top = y + 'px'; card.setAttribute('data-side', side);
      var arrow = card.querySelector('.chi-tour-arrow');
      if (side === 'right' || side === 'left') { arrow.style.top = Math.max(16, Math.min(r.top + r.height / 2 - y, ch - 16)) + 'px'; arrow.style.left = ''; }
      else { arrow.style.left = Math.max(16, Math.min(r.left + r.width / 2 - x, cw - 16)) + 'px'; arrow.style.top = ''; }
    }
    function show() {
      var el = target(i), st = steps[i];
      var n = steps.filter(function (_, k) { return target(k); }).length, pos = steps.slice(0, i + 1).filter(function (_, k) { return target(k); }).length;
      el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      card.innerHTML = '<span class="chi-tour-arrow" aria-hidden="true"></span><h2 id="chiTourTitle">' + st.title + '</h2><p>' + st.body + '</p>' +
        '<div class="chi-tour-foot"><span class="chi-tour-count">' + pos + ' of ' + n + '</span>' +
        '<button type="button" class="chi-tour-skip" data-t="skip">Skip</button>' +
        (pos > 1 ? '<button type="button" class="chi-tour-back" data-t="back">Back</button>' : '') +
        '<button type="button" class="chi-tour-next" data-t="next">' + (pos === n ? 'Done' : 'Next') + '</button></div>';
      setTimeout(function () { place(); card.querySelector('[data-t="next"]').focus({ preventScroll: true }); }, reduce ? 0 : 260);
      place();
    }
    wrap = document.createElement('div'); wrap.className = 'chi-tour';
    wrap.innerHTML = '<div class="chi-tour-block"></div><div class="chi-tour-spot"></div><div class="chi-tour-card" role="dialog" aria-modal="true" aria-labelledby="chiTourTitle"></div>';
    body.appendChild(wrap);
    spot = wrap.querySelector('.chi-tour-spot'); card = wrap.querySelector('.chi-tour-card');
    card.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return;
      var t = b.getAttribute('data-t');
      if (t === 'skip') end(false); else if (t === 'back') go(-1); else go(1);
    });
    window.addEventListener('resize', place); window.addEventListener('scroll', place, true); document.addEventListener('keydown', onKey, true);
    i = -1; go(1);
  }
  function maybeTour() {
    var want = /[?&]tour=1\b/.test(location.search);
    var pending = false; try { pending = JSON.parse(localStorage.getItem(TOUR_KEY)) === 'pending'; } catch (e) { /* ignore */ }
    if (page !== 'program' || !(want || pending)) return;
    if (want) history.replaceState(null, '', location.pathname + location.hash);
    var tries = 0;
    (function wait() {   // Program is React: wait until the first session card exists.
      if (document.querySelector('.slot-card, .slot-open')) setTimeout(startTour, 400);
      else if (++tries < 40) setTimeout(wait, 100);
    })();
  }
  window.CHITour = { start: startTour, replayUrl: ROOT + 'program/?tour=1' };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', maybeTour); else maybeTour();

  /* ---------------- Ask CHI ---------------- */
  if (page !== 'program') {
    var s = document.createElement('script');
    s.src = ROOT + 'shared/askchi.js';
    s.defer = true;
    document.head.appendChild(s);
  }
})();
