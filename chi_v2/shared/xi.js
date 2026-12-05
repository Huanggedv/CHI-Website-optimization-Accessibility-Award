/* ============================================================
   Xi's edits: scripts. Styles live in shared/xi.css.
   ============================================================ */

/* Welcome: "← Back" lives in the header row, before <main> (GOV.UK back-link
   pattern), across from "Skip for now". Its left edge lines up with the form.
   The page still renders its own Back button inside the form; we hide that one
   and show a copy in the header. Clicking the copy clicks the original, so the
   page's own step logic runs unchanged. */
(function () {
  if (document.body.getAttribute('data-page') !== 'welcome') return;
  var view = document.getElementById('view');
  var skip = document.getElementById('skip');
  if (!view || !skip) return;
  var bar = document.createElement('div');
  bar.className = 'xi-backbar';
  var slot = document.createElement('div');
  slot.className = 'xi-backslot';
  bar.appendChild(slot);
  skip.parentNode.insertBefore(bar, skip);   // header order: logo, Back, Skip

  function sync() {
    slot.textContent = '';
    var original = view.querySelector('.actions [data-back]');
    if (!original) return;                   // step 1 has no Back
    original.hidden = true;
    var copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'ghost xi-back';
    copy.textContent = original.textContent;
    copy.addEventListener('click', function () { original.click(); });
    slot.appendChild(copy);
  }
  new MutationObserver(sync).observe(view, { childList: true });
  sync();
})();

/* Welcome: everyone who leaves onboarding starts with an empty My (count 0),
   whether they press "Finish" or "Skip for now".
   Until a person saves something, the site shows sample saves (2 sessions and
   5 papers, DEFAULTS in shell.js). Those samples are not theirs, so on Finish
   or Skip we store empty lists, but only for lists they have never written;
   anything they really saved is kept. Runs in the capture phase, before the
   page saves and leaves. */
(function () {
  if (document.body.getAttribute('data-page') !== 'welcome') return;
  var EMPTY = { 'chi-plan': [], 'chi-saved-papers': [], 'chi-award-plan': [] };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#finish, #skip');
    if (!t) return;
    try {
      Object.keys(EMPTY).forEach(function (k) {
        if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(EMPTY[k]));
      });
    } catch (err) { /* storage blocked: keep the samples */ }
  }, true);
})();

/* Sidebar (every page): the role under the name uses the short words people
   picked on the welcome page (Master's, PhD, Undergraduate...), so it fits on
   one line next to the Aa and EN buttons. These words are already in every
   language file, so the site's translator still translates them. The full role
   stays available as a tooltip. Re-applied whenever the sidebar redraws it. */
(function () {
  var me = document.getElementById('chiMe');
  if (!me) return;
  var SHORT = { undergrad: 'Undergraduate', masters: 'Master’s', phd: 'PhD', academic: 'Academic', industry: 'Industry', other: 'Other' };
  function apply() {
    var small = me.querySelector('a small');
    if (!small) return;
    var p = null;
    try { p = JSON.parse(localStorage.getItem('chi-profile')); } catch (e) { /* ignore */ }
    if (!p || !SHORT[p.role] || small.getAttribute('data-xi-role') === p.role) return;
    small.setAttribute('data-xi-role', p.role);
    small.title = small.textContent;
    small.textContent = SHORT[p.role];
  }
  new MutationObserver(apply).observe(me, { childList: true, subtree: true });
  apply();
})();

/* Awards: the full title as the tooltip of the card link, since long titles
   are cut short with "…" (sessions: one line, papers: three lines; shared/xi.css). */
(function () {
  if (document.body.getAttribute('data-page') !== 'awards') return;
  function apply() {
    [].forEach.call(document.querySelectorAll('.aw-session, .aw-card, .aw-row'), function (card) {
      var t = card.querySelector('.aw-title'), go = card.querySelector('.aw-go');
      if (t && go && go.title !== t.textContent) go.title = t.textContent;
    });
  }
  new MutationObserver(apply).observe(document.body, { childList: true, subtree: true, characterData: true });
  apply();
})();

/* Map: a page title like People, Recommendations and My ("Map", same size and
   place), above the search bar. "All levels" (the floor name) becomes a level-2
   heading so the page keeps a single main heading. Styles in shared/xi.css. */
(function () {
  if (document.body.getAttribute('data-page') !== 'map') return;
  function add() {
    var bar = document.querySelector('.main > header.topbar');
    if (!bar || document.getElementById('xi-map-title')) return;
    var h = document.createElement('h1');
    h.id = 'xi-map-title';
    h.className = 'xi-page-title';
    h.textContent = 'Map';
    bar.parentNode.insertBefore(h, bar);
    head(bar, h);
  }
  /* Title row: "Map" on the left; on the right Map / List (moved here from the
     bar below) and a search button at the far right. Pressing search turns
     that part of the row into the search field (Map / List step aside) and the
     button becomes Close; Close or Escape clears the search and folds it away. */
  var ICON_SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  function head(bar, h) {
    var row = document.createElement('div');
    row.className = 'xi-map-head';
    h.parentNode.insertBefore(row, h);
    row.appendChild(h);
    var tools = document.createElement('div');
    tools.className = 'xi-map-tools';
    row.appendChild(tools);
    var seg = document.getElementById('viewseg');
    var input = document.getElementById('q');
    var label = bar.querySelector('label.search');
    if (label) { label.id = 'xi-map-search'; tools.appendChild(label); }
    if (seg) tools.appendChild(seg);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'xi-map-searchbtn';
    btn.setAttribute('aria-controls', 'xi-map-search');
    tools.appendChild(btn);
    function isOpen() { return document.body.classList.contains('xi-map-searching'); }
    function setOpen(open, focus) {
      document.body.classList.toggle('xi-map-searching', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close' : 'Search');
      btn.innerHTML = open ? ICON_CLOSE : ICON_SEARCH;
      if (open && focus && input) input.focus();
    }
    function shut() {
      if (input && input.value) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); }
      setOpen(false); btn.focus();
    }
    btn.addEventListener('click', function () { if (isOpen()) shut(); else setOpen(true, true); });
    tools.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { e.preventDefault(); shut(); } });
    setOpen(false);
    /* a search set from the address bar or a link keeps the field open */
    function sync() { if (input && input.value && !isOpen()) setOpen(true); }
    var main = document.getElementById('main');
    if (main) new MutationObserver(sync).observe(main, { childList: true });
    sync();
  }
  function demote() {
    [].forEach.call(document.querySelectorAll('#main h1'), function (h) {
      if (h.getAttribute('role') !== 'heading') { h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '2'); }
    });
  }
  new MutationObserver(function () { add(); demote(); }).observe(document.body, { childList: true, subtree: true });
  add(); demote();
})();

/* Program hero, nothing in My plan yet: no button ("Open My plan" would open an
   empty page). The button's row keeps its space (shared/xi.css), so the title
   stays on the same line as the Awards and Accessibility titles. Once anything
   is in the plan, on any day, the app's own "Open My plan" shows again. */
(function () {
  if (document.body.getAttribute('data-page') !== 'program') return;
  function planIsEmpty() {
    try { return window.CHIStore.read('plan').length === 0; } catch (e) { return false; }
  }
  function sync() {
    var empty = planIsEmpty();
    [].forEach.call(document.querySelectorAll('.start-page .next-up .next-my'), function (btn) {
      var hide = empty && !!btn.closest('.next-up.is-empty');
      if (btn.classList.contains('xi-hidden') !== hide) btn.classList.toggle('xi-hidden', hide);
    });
  }
  new MutationObserver(sync).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('chi-store', sync);
  sync();
})();

/* People: search works like Map's. A search button sits right of the
   Interests button (title row on desktop; on phones the page moves Interests
   into the People / Affiliations row, and the search button goes with it).
   Pressing it turns that space into the search field for the open tab
   (Interests steps aside) and the button becomes Close. Close or Escape clears
   the search and folds it away. "Clear filters" moves to the end of the
   Relationship row; Affiliations' "Clear search" is replaced by Close. */
(function () {
  if (document.body.getAttribute('data-page') !== 'people') return;
  var ICON_SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var btn, tools, pp, ap, interests;
  var phone = window.matchMedia('(max-width: 900px)');
  function place() {
    if (!interests || !interests.parentNode) return;
    /* phones: Interests is hidden there (shared/xi.css), so search sits in the
       title row on its own */
    if (phone.matches) {
      var grid = document.querySelector('#peopleView .hero-grid');
      if (grid && tools.parentNode !== grid) grid.appendChild(tools);
      if (btn.parentNode !== tools || tools.lastElementChild !== btn) { tools.appendChild(pp); tools.appendChild(ap); tools.appendChild(btn); }
      return;
    }
    var host = interests.parentNode;
    if (host.classList.contains('hero-grid')) { tools.appendChild(interests); host = tools; if (!tools.parentNode) document.querySelector('#peopleView .hero-grid').appendChild(tools); }
    if (interests.previousElementSibling !== ap) { host.insertBefore(pp, interests); host.insertBefore(ap, interests); }
    if (interests.nextElementSibling !== btn) interests.insertAdjacentElement('afterend', btn);
  }
  function setup() {
    pp = document.getElementById('peopleSearchPanel'); ap = document.getElementById('affiliationSearchPanel');
    interests = document.getElementById('editInterests');
    if (!pp || !ap || !interests || btn) return;
    var clear = document.getElementById('clearFilters'), rel = document.querySelector('.filter-section.compact');
    if (clear && rel) rel.appendChild(clear);
    tools = document.createElement('div');
    tools.className = 'xi-people-tools';
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'xi-dir-searchbtn';
    place();
    var inputs = [document.getElementById('searchInput'), document.getElementById('affiliationSearchInput')];
    function current() { return pp.hidden ? inputs[1] : inputs[0]; }
    function isOpen() { return document.body.classList.contains('xi-dir-searching'); }
    function setOpen(open, focus) {
      document.body.classList.toggle('xi-dir-searching', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close' : 'Search');
      btn.innerHTML = open ? ICON_CLOSE : ICON_SEARCH;
      if (open && focus) current().focus();
    }
    function shut() {
      inputs.forEach(function (i) { if (i && i.value) { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); } });
      ['peopleSuggestions', 'affiliationSuggestions'].forEach(function (id) { var l = document.getElementById(id); if (l) l.hidden = true; });
      inputs.forEach(function (i) { if (i) i.setAttribute('aria-expanded', 'false'); });
      setOpen(false); btn.focus();
    }
    btn.addEventListener('click', function () { if (isOpen()) shut(); else setOpen(true, true); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !isOpen() || !(pp.contains(e.target) || ap.contains(e.target) || e.target === btn)) return;
      var open = ['peopleSuggestions', 'affiliationSuggestions'].some(function (id) { var l = document.getElementById(id); return l && !l.hidden; });
      if (!open) { e.preventDefault(); shut(); }
    });
    setOpen(false);
    /* a search set by the page (e.g. clicking an affiliation) opens the field */
    function sync() { if (!isOpen() && current() && current().value) setOpen(true); }
    new MutationObserver(function () { place(); sync(); }).observe(document.getElementById('peopleView') || document.body, { childList: true, subtree: true });
    phone.addEventListener('change', place);
    sync();
  }
  setup();
  if (!btn) document.addEventListener('DOMContentLoaded', setup);
})();

/* Accessibility FAQ: answers stop at two lines (shared/xi.css). A card that has
   no "Show details" chevron of its own gets one when its answer is cut, which
   shows the whole answer. Re-checked when the page redraws or is resized. */
(function () {
  if (document.body.getAttribute('data-page') !== 'accessibility') return;
  var ICON = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6l6-6"/></svg>';
  var busy = false;
  function check() {
    busy = true;
    [].forEach.call(document.querySelectorAll('.faq-card'), function (card) {
      if (card.querySelector('.faq-toggle')) return;
      var p = card.querySelector(':scope > h3 + p'); if (!p) return;
      var more = card.querySelector('.xi-faq-more');
      var cut = card.classList.contains('xi-faq-open') || p.scrollHeight > p.clientHeight + 2;
      if (cut && !more) {
        more = document.createElement('button');
        more.type = 'button'; more.className = 'xi-faq-more';
        more.setAttribute('aria-expanded', 'false'); more.setAttribute('aria-label', 'Show details');
        more.innerHTML = ICON;
        more.addEventListener('click', function () {
          var open = card.classList.toggle('xi-faq-open');
          more.setAttribute('aria-expanded', String(open));
          more.setAttribute('aria-label', open ? 'Hide details' : 'Show details');
        });
        card.appendChild(more);
      } else if (!cut && more) { more.remove(); }
    });
    busy = false;
  }
  var t;
  function soon() { if (busy) return; clearTimeout(t); t = setTimeout(check, 60); }
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', soon);
  soon();
})();

/* People on phones and tablets: the two filter rows (Explore across,
   Relationship) and Clear filters move into a bottom sheet, opened by one
   "Filters" button at the right end of the People / Affiliations row (the
   button shows how many filters are set). In the sheet the options wrap onto
   several lines instead of scrolling sideways; Clear filters and Done sit at
   the bottom, as in shopping and travel apps. Close with ×, Done, the
   backdrop or Escape. The A–Z rail appears only once the list reaches the top. */
(function () {
  if (document.body.getAttribute('data-page') !== 'people') return;
  var phone = window.matchMedia('(max-width: 900px)');
  var FILTERS = { 'zh-Hans': '筛选', 'zh-Hant': '篩選', ja: 'フィルター', ko: '필터', es: 'Filtros', fr: 'Filtres', de: 'Filter', it: 'Filtri', pt: 'Filtros', ru: 'Фильтры', ar: 'عوامل التصفية', hi: 'फ़िल्टर', id: 'Filter', tr: 'Filtreler', vi: 'Bộ lọc' };
  var labels = [];
  function addWords() {
    var all = window.CHI_I18N || {}, added = false;
    Object.keys(FILTERS).forEach(function (k) { if (all[k] && all[k].t && !all[k].t.Filters) { all[k].t.Filters = FILTERS[k]; added = true; } });
    if (added) labels.forEach(function (n) { n.nodeValue = n.nodeValue === 'Filters' ? 'Filters ' : 'Filters'; });   /* a new value makes the translator look again */
  }
  var btn, count, sheet, backdrop, body, home, dir, lastFocus;
  function word(tag, cls) { var n = document.createTextNode('Filters'); labels.push(n); var e = document.createElement(tag); if (cls) e.className = cls; e.appendChild(n); return e; }
  function setup() {
    var row = document.getElementById('directoryTabsRow');
    dir = document.querySelector('.directory');
    if (!row || !dir || btn) return;
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'xi-filters-btn';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'xi-filter-sheet');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
    var l = document.createTextNode('Filters '); labels.push(l); btn.appendChild(l);
    count = document.createElement('span'); count.className = 'xi-filters-count'; btn.appendChild(count);
    row.appendChild(btn);
    /* the sheet */
    backdrop = document.createElement('div'); backdrop.className = 'xi-sheet-backdrop'; backdrop.hidden = true;
    sheet = document.createElement('div'); sheet.className = 'xi-sheet'; sheet.id = 'xi-filter-sheet'; sheet.hidden = true;
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'xi-sheet-title');
    var head = document.createElement('div'); head.className = 'xi-sheet-head';
    var h = word('h2'); h.id = 'xi-sheet-title'; head.appendChild(h);
    var x = document.createElement('button'); x.type = 'button'; x.className = 'xi-sheet-x'; x.setAttribute('aria-label', 'Close');
    x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    head.appendChild(x);
    body = document.createElement('div'); body.className = 'xi-sheet-body';
    var foot = document.createElement('div'); foot.className = 'xi-sheet-foot';
    var done = document.createElement('button'); done.type = 'button'; done.className = 'xi-sheet-done'; done.textContent = 'Done';
    foot.appendChild(done);
    sheet.appendChild(head); sheet.appendChild(body); sheet.appendChild(foot);
    document.body.appendChild(backdrop); document.body.appendChild(sheet);
    home = document.querySelector('.directory > .results-toolbar');
    btn.addEventListener('click', function () { open(true); });
    x.addEventListener('click', function () { open(false); });
    done.addEventListener('click', function () { open(false); });
    backdrop.addEventListener('click', function () { open(false); });
    /* Escape anywhere while the sheet is open (picking an option redraws the
       options, which can drop focus out of the sheet) */
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { e.preventDefault(); open(false); } });
    /* after an option redraws, focus goes back to the chosen option */
    sheet.addEventListener('click', function (e) {
      var chip = e.target.closest && e.target.closest('.filter-chip'); if (!chip) return;
      var rowId = chip.parentNode && chip.parentNode.id;
      setTimeout(function () { var a = rowId && document.querySelector('#' + rowId + ' .filter-chip.active'); if (a && !sheet.hidden) a.focus(); }, 0);
    });
    sheet.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;   /* keep focus inside the sheet */
      var f = [].filter.call(sheet.querySelectorAll('button, [href], input'), function (n) { return n.offsetParent; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    place(); sync();
    new MutationObserver(sync).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-selected'] });
    phone.addEventListener('change', function () { open(false); place(); });
  }
  /* phones: filters live in the sheet; wider: back in the page, as before */
  function place() {
    var parts = [].slice.call(document.querySelectorAll('.filter-section'));
    var clear = document.getElementById('clearFilters');
    if (phone.matches) {
      parts.forEach(function (p) { if (p.parentNode !== body) body.appendChild(p); });
      var foot = sheet.querySelector('.xi-sheet-foot');
      if (clear && clear.parentNode !== foot) foot.insertBefore(clear, foot.firstChild);
    } else {
      parts.forEach(function (p) { if (p.parentNode === body && home) home.parentNode.insertBefore(p, home); });
      var rel = document.querySelector('.filter-section.compact');
      if (clear && rel && clear.parentNode !== rel) rel.appendChild(clear);
    }
  }
  function open(on) {
    if (!sheet) return;
    if (on) { lastFocus = document.activeElement; place(); }
    sheet.hidden = !on; backdrop.hidden = !on;
    document.documentElement.classList.toggle('xi-sheet-on', on);
    btn.setAttribute('aria-expanded', String(on));
    if (on) { var first = sheet.querySelector('.filter-chip.active') || sheet.querySelector('button'); if (first) first.focus(); }
    else if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function sync() {
    if (!btn) return;
    var n = 0;
    ['topicFilters', 'relationFilters'].forEach(function (id) {
      var r = document.getElementById(id), a = r && r.querySelector('.filter-chip.active');
      if (a && a !== r.firstElementChild) n++;
    });
    var txt = n ? String(n) : '';
    if (count.textContent !== txt) count.textContent = txt;
    var aff = document.getElementById('affiliationsTab');
    var onPeople = !(aff && aff.getAttribute('aria-selected') === 'true');
    if (btn.hidden === onPeople) btn.hidden = !onPeople;
  }
  /* A–Z rail: shown once the list is at the top of the screen */
  function rail() {
    var list = [document.getElementById('peopleGrid'), document.getElementById('affiliationGrid')].filter(function (g) { return g && !g.hidden && g.offsetParent; })[0] || document.querySelector('.directory-results');
    var off = phone.matches && list && list.getBoundingClientRect().top > 140;
    document.body.classList.toggle('xi-rail-off', !!off);
  }
  setup(); addWords();
  var tries = 0, t = setInterval(function () { addWords(); if (++tries > 40) clearInterval(t); }, 250);
  window.addEventListener('chi-store', function () { setTimeout(addWords, 300); });
  window.addEventListener('scroll', rail, { passive: true });
  window.addEventListener('resize', rail);
  setTimeout(rail, 300);
})();

/* Map on phones: the all-levels drawing drops its small level names and
   descriptions ("P2 · Banquet hall · Large rooms" …): they were too small to
   read and repeat the level buttons right above it (same order, top to
   bottom). The drawing is cropped to the floors, so they get larger. Redone
   whenever the map redraws. */
(function () {
  if (document.body.getAttribute('data-page') !== 'map') return;
  var phone = window.matchMedia('(max-width: 900px)');
  function crop() {
    var svg = document.querySelector('svg.ov');
    if (!svg) return;
    if (!svg.dataset.xiVb) svg.dataset.xiVb = svg.getAttribute('viewBox') || '';
    var vb = svg.dataset.xiVb.split(/\s+/).map(Number);
    if (!phone.matches || vb.length !== 4) { if (svg.dataset.xiVb && svg.getAttribute('viewBox') !== svg.dataset.xiVb) svg.setAttribute('viewBox', svg.dataset.xiVb); return; }
    var slabs = svg.querySelectorAll('g.slab'), minX = Infinity, maxX = -Infinity;
    for (var i = 0; i < slabs.length; i++) { try { var b = slabs[i].getBBox(); minX = Math.min(minX, b.x); maxX = Math.max(maxX, b.x + b.width); } catch (e) {} }
    if (!isFinite(minX)) return;
    var x = Math.max(vb[0], minX - 6), w = Math.min(vb[0] + vb[2], maxX + 6) - x, next = x + ' ' + vb[1] + ' ' + w + ' ' + vb[3];
    if (svg.getAttribute('viewBox') !== next) svg.setAttribute('viewBox', next);
  }
  var main = document.getElementById('main');
  if (main) new MutationObserver(function () { requestAnimationFrame(crop); }).observe(main, { childList: true, subtree: true });
  phone.addEventListener('change', crop);
  crop();
})();

/* Map on phones: the seven layers (Quiet, Elevator, Restroom …) are folded
   behind one "Find" button at the right end of the level buttons. Pressed, the
   layer row opens right under the levels; the button stays black while a layer
   is on. Re-added whenever the map redraws. */
(function () {
  if (document.body.getAttribute('data-page') !== 'map') return;
  var phone = window.matchMedia('(max-width: 900px)');
  var WORD = { 'zh-Hans': '查找', 'zh-Hant': '查找', ja: '探す', ko: '찾기', es: 'Buscar', fr: 'Trouver', de: 'Finden', it: 'Trova', pt: 'Encontrar', ru: 'Найти', ar: 'بحث', hi: 'खोजें', id: 'Cari', tr: 'Bul', vi: 'Tìm' };
  var open = false, label = null;
  function words() {
    var all = window.CHI_I18N || {}, added = false;
    Object.keys(WORD).forEach(function (k) { if (all[k] && all[k].t && !all[k].t.Find) { all[k].t.Find = WORD[k]; added = true; } });
    if (added && label) label.nodeValue = label.nodeValue === 'Find' ? 'Find ' : 'Find';
  }
  function place() {
    var canvas = document.querySelector('.canvas'), floors = canvas && canvas.querySelector('.floorbar'), layers = canvas && canvas.querySelector('.layerbar');
    if (!canvas || !floors || !layers) return;
    var btn = canvas.querySelector('.xi-find');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'xi-find';
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.5" r="1.6"/><path d="M5 8l7 1.5L19 8M12 9.5V14l-3 6M12 14l3 6"/></svg>';   /* the site's Accessibility icon */
      var s = document.createElement('span'); label = document.createTextNode('Find'); s.appendChild(label); btn.appendChild(s);
      btn.addEventListener('click', function () { open = !open; place(); });
      canvas.appendChild(btn);
      words();
    }
    var on = !!layers.querySelector('.lyr[aria-pressed="true"]');
    var show = open || on;
    canvas.classList.toggle('xi-find-open', show);
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-expanded', String(show));
    if (phone.matches) { btn.style.top = floors.offsetTop + 'px'; btn.style.height = floors.offsetHeight + 'px'; }
  }
  var main = document.getElementById('main');
  if (main) new MutationObserver(function () { requestAnimationFrame(place); }).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  window.addEventListener('resize', place);
  var n = 0, t = setInterval(function () { words(); if (++n > 40) clearInterval(t); }, 250);
  window.addEventListener('chi-store', function () { setTimeout(words, 300); });
  place();
})();

/* My, phone profile header: no role line ("Master's student") under the name;
   the e-mail stays. */
(function () {
  if (document.body.getAttribute('data-page') !== 'my') return;
  function sync() {
    [].forEach.call(document.querySelectorAll('#myMe .my-me-info'), function (p) {
      var role = p.textContent.indexOf('@') === -1;
      if (p.hidden !== role) p.hidden = role;
    });
  }
  var box = document.getElementById('myMe');
  if (box) new MutationObserver(sync).observe(box, { childList: true, subtree: true });
  sync();
})();

/* People > Affiliations: the head count ("173 people") moves out of the
   topic line to the right of the name, as a small count (person icon +
   number, like the counts on My's tabs); the topic line keeps only topics. */
(function () {
  if (document.body.getAttribute('data-page') !== 'people') return;
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/></svg>';
  function sync() {
    [].forEach.call(document.querySelectorAll('#affiliationGrid .affiliation-card'), function (card) {
      var p = card.querySelector(':scope > p'), h = card.querySelector(':scope > h3');
      if (!p || !h) return;
      var t = p.textContent, i = t.indexOf(' · ');
      var head = (i === -1 ? t : t.slice(0, i)).trim(), rest = i === -1 ? '' : t.slice(i + 3).trim();
      var m = head.match(/\d+/);
      if (!m) return;   /* already split, or no count */
      var c = card.querySelector('.xi-aff-count');
      if (!c) { c = document.createElement('span'); c.className = 'xi-aff-count'; h.insertAdjacentElement('afterend', c); }
      c.innerHTML = ICON + '<span aria-hidden="true">' + m[0] + '</span><span class="xi-sr"></span>';
      c.lastChild.textContent = head;
      p.textContent = rest;
      p.hidden = !rest;
    });
  }
  var grid = document.getElementById('affiliationGrid');
  if (grid) new MutationObserver(sync).observe(grid, { childList: true, subtree: true, characterData: true });
  sync();
})();

/* My (phones): swipe a row left to reveal "Remove"; a long swipe removes it
   straight away. Tapping Remove (or the swipe) presses the row's own ×
   button, so removing works exactly as before. */
(function () {
  if (document.body.getAttribute('data-page') !== 'my') return;
  var mq = window.matchMedia('(max-width: 900px)'), W = 88;
  var row = null, x0 = 0, y0 = 0, base = 0, dx = 0, axis = '', open = null, moved = false;
  function setX(r, x) { r.style.transform = x ? 'translateX(' + x + 'px)' : ''; }
  function close(r) { if (r) { setX(r, 0); r.classList.remove('xi-open'); } if (open === r) open = null; }
  function ensureBtn(r) {
    var b = r.querySelector('.xi-swipe-del');
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'xi-swipe-del';
      b.textContent = 'Remove'; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true');
      r.appendChild(b);
    }
  }
  function remove(r) { var x = r.querySelector("[data-remove]"); open = null; moved = false; if (x) x.click(); }
  document.addEventListener('touchstart', function (e) {
    if (!mq.matches) return;
    var r = e.target.closest('.rows .row');
    if (open && open !== r) close(open);
    if (!r || !r.querySelector('[data-remove]') || e.target.closest('.xi-swipe-del')) { row = null; return; }
    ensureBtn(r);
    row = r; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; base = r === open ? -W : 0; dx = 0; axis = ''; moved = false;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!row) return;
    var mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
    if (!axis) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y'; }
    if (axis !== 'x') { row = null; return; }
    if (e.cancelable) e.preventDefault();
    moved = true; row.classList.add('xi-dragging');
    dx = Math.min(0, base + mx);
    setX(row, dx);
  }, { passive: false });
  document.addEventListener('touchend', function () {
    if (!row) return;
    var r = row; row = null; r.classList.remove('xi-dragging');
    if (!moved) return;
    if (dx < -r.offsetWidth * 0.6) { setX(r, -r.offsetWidth); setTimeout(function () { remove(r); }, 180); }
    else if (dx < -W / 2) { setX(r, -W); r.classList.add('xi-open'); open = r; }
    else close(r);
  });
  // a swipe is not a tap: swallow the click that follows a drag; taps on an open row close it
  document.addEventListener('click', function (e) {
    var del = e.target.closest('.xi-swipe-del');
    if (del) { e.preventDefault(); e.stopPropagation(); remove(del.closest('.row')); return; }
    var r = e.target.closest('.rows .row');
    if (moved && r) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
    if (open) { e.preventDefault(); e.stopPropagation(); close(open); }
  }, true);
})();

/* People: selection bar copy — "× 1 selected" and "Add to My"; Ask CHI is
   hidden on phones while the bar is up. */
(function () {
  if (document.body.getAttribute('data-page') !== 'people') return;
  var bar = document.getElementById('compareBar'); if (!bar) return;
  var p = bar.querySelector('p'), clr = document.getElementById('clearSelection'), add = document.getElementById('viewSelected');
  var n = document.getElementById('selectedCount');
  var sel = document.createTextNode('selected');
  if (p && n) { p.textContent = ''; p.appendChild(n); p.appendChild(document.createTextNode(' ')); p.appendChild(sel); }
  if (clr) {
    clr.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    clr.setAttribute('aria-label', 'Clear selection'); bar.insertBefore(clr, bar.firstChild);
  }
  var addTxt = document.createTextNode('Add to My');
  if (add) { add.textContent = ''; add.appendChild(addTxt); }
  /* translations: reuse the existing "people selected" / "Add to My People" wording */
  function addWords() {
    var all = window.CHI_I18N || {}, added = false;
    Object.keys(all).forEach(function (k) {
      var t = all[k] && all[k].t; if (!t) return;
      if (!t.selected && t['people selected']) { t.selected = t['people selected']; added = true; }
      if (!t['Add to My'] && t['Add to My People']) { t['Add to My'] = t['Add to My People']; added = true; }
    });
    if (added) [sel, addTxt].forEach(function (x) { x.nodeValue = x.nodeValue.slice(-1) === ' ' ? x.nodeValue.trim() : x.nodeValue + ' '; });
  }
  addWords(); var tries = 0, iv = setInterval(function () { addWords(); if (++tries > 20) clearInterval(iv); }, 500);
  function sync() { document.body.classList.toggle('xi-selecting', !bar.hidden); }
  new MutationObserver(sync).observe(bar, { attributes: true, attributeFilter: ['hidden'] }); sync();
})();

/* People: the + on a card adds the person to My People at once (no select
   step, no confirmation); the + turns into a ✓, and tapping ✓ removes them.
   A bar confirms "✓ Added to My People" with "Add note" on the right, which
   opens the notes form for everyone added while the bar was up. */
(function () {
  if (document.body.getAttribute('data-page') !== 'people') return;
  if (typeof toggleSelection !== 'function' || typeof personCard !== 'function') return;
  var W = {
    'Added to My People': { 'zh-Hans': '已加入我的人脉', 'zh-Hant': '已加入我的人脈', ja: 'マイ連絡先に追加しました', ko: '내 연락처에 추가됨', es: 'Añadido a Mis contactos', fr: 'Ajouté à Mes contacts', de: 'Zu Meine Kontakte hinzugefügt', it: 'Aggiunto ai Miei contatti', pt: 'Adicionado a Meus contatos', ru: 'Добавлено в Мои контакты', ar: 'أضيف إلى جهات اتصالي', hi: 'मेरे संपर्कों में जोड़ा गया', id: 'Ditambahkan ke Kontak saya', tr: 'Kişilerime eklendi', vi: 'Đã thêm vào Liên hệ của tôi' },
    'Add note': { 'zh-Hans': '写备注', 'zh-Hant': '寫備註', ja: 'メモを追加', ko: '메모 추가', es: 'Añadir nota', fr: 'Ajouter une note', de: 'Notiz hinzufügen', it: 'Aggiungi nota', pt: 'Adicionar nota', ru: 'Добавить заметку', ar: 'أضف ملاحظة', hi: 'नोट जोड़ें', id: 'Tambah catatan', tr: 'Not ekle', vi: 'Thêm ghi chú' },
    'Add notes': { 'zh-Hans': '写备注', 'zh-Hant': '寫備註', ja: 'メモを追加', ko: '메모 추가', es: 'Añadir notas', fr: 'Ajouter des notes', de: 'Notizen hinzufügen', it: 'Aggiungi note', pt: 'Adicionar notas', ru: 'Добавить заметки', ar: 'أضف ملاحظات', hi: 'नोट जोड़ें', id: 'Tambah catatan', tr: 'Not ekle', vi: 'Thêm ghi chú' },
    'Save notes': { 'zh-Hans': '保存备注', 'zh-Hant': '儲存備註', ja: 'メモを保存', ko: '메모 저장', es: 'Guardar notas', fr: 'Enregistrer les notes', de: 'Notizen speichern', it: 'Salva note', pt: 'Salvar notas', ru: 'Сохранить заметки', ar: 'احفظ الملاحظات', hi: 'नोट सहेजें', id: 'Simpan catatan', tr: 'Notları kaydet', vi: 'Lưu ghi chú' },
    'Notes saved.': { 'zh-Hans': '备注已保存。', 'zh-Hant': '備註已儲存。', ja: 'メモを保存しました。', ko: '메모를 저장했습니다.', es: 'Notas guardadas.', fr: 'Notes enregistrées.', de: 'Notizen gespeichert.', it: 'Note salvate.', pt: 'Notas salvas.', ru: 'Заметки сохранены.', ar: 'تم حفظ الملاحظات.', hi: 'नोट सहेजे गए।', id: 'Catatan disimpan.', tr: 'Notlar kaydedildi.', vi: 'Đã lưu ghi chú.' },
    'Removed from My People.': { 'zh-Hans': '已从我的人脉移除。', 'zh-Hant': '已從我的人脈移除。', ja: 'マイ連絡先から削除しました。', ko: '내 연락처에서 삭제됨.', es: 'Eliminado de Mis contactos.', fr: 'Retiré de Mes contacts.', de: 'Aus Meine Kontakte entfernt.', it: 'Rimosso dai Miei contatti.', pt: 'Removido de Meus contatos.', ru: 'Удалено из Моих контактов.', ar: 'أزيل من جهات اتصالي.', hi: 'मेरे संपर्कों से हटाया गया।', id: 'Dihapus dari Kontak saya.', tr: 'Kişilerimden kaldırıldı.', vi: 'Đã xóa khỏi Liên hệ của tôi.' }
  };
  var nodes = [];
  function addWords() {
    var all = window.CHI_I18N || {}, added = false;
    Object.keys(W).forEach(function (en) { Object.keys(W[en]).forEach(function (k) { var t = all[k] && all[k].t; if (t && !t[en]) { t[en] = W[en][k]; added = true; } }); });
    if (added) nodes.forEach(function (n) { n.nodeValue = n.nodeValue.slice(-1) === ' ' ? n.nodeValue.trim() : n.nodeValue + ' '; });
  }
  addWords(); var tries = 0, iv = setInterval(function () { addWords(); if (++tries > 20) clearInterval(iv); }, 500);
  function txt(s) { var n = document.createTextNode(s); nodes.push(n); return n; }

  /* cards: ✓ = in My People */
  function asSaved(orig) {
    return function (person) {
      var saved = !!state.saved[person.id], had = state.selected.has(person.id);
      if (saved) state.selected.add(person.id); else state.selected.delete(person.id);
      var html = orig(person);
      if (had) state.selected.add(person.id); else state.selected.delete(person.id);
      var name = person.name.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      return html.replace(/aria-label="(Deselect|Select) [^"]*"/, 'aria-label="' + (saved ? 'Remove ' + name + ' from My People' : 'Add ' + name + ' to My People') + '"')
                 .replace(/data-tip="[^"]*"/, 'data-tip="' + (saved ? 'In My People · tap to remove' : 'Add to My People') + '"');
    };
  }
  window.personCard = asSaved(personCard);
  if (typeof recommendationPersonCard === 'function') window.recommendationPersonCard = asSaved(recommendationPersonCard);

  /* the confirmation bar */
  var bar = document.createElement('div'); bar.className = 'xi-added'; bar.hidden = true; bar.setAttribute('role', 'status');
  var msg = document.createElement('p');
  msg.innerHTML = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D8FE5C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  msg.appendChild(txt('Added to My People'));
  var noteBtn = document.createElement('button'); noteBtn.type = 'button'; noteBtn.appendChild(txt('Add note'));
  bar.appendChild(msg); bar.appendChild(noteBtn); document.body.appendChild(bar);
  var recent = [], timer = null, notesMode = false;
  function hideBar() { bar.hidden = true; document.body.classList.remove('xi-added-on'); clearTimeout(timer); recent = []; }
  function showBar() { bar.hidden = false; document.body.classList.add('xi-added-on'); clearTimeout(timer); timer = setTimeout(hideBar, 7000); }
  bar.addEventListener('mouseenter', function () { clearTimeout(timer); });
  bar.addEventListener('focusin', function () { clearTimeout(timer); });
  bar.addEventListener('mouseleave', function () { timer = setTimeout(hideBar, 4000); });

  function refresh() { renderSelectionSurface(); updateCompareBar(); if (window.CHIShell) window.CHIShell.refreshCount(); }

  /* + adds now; ✓ removes */
  window.toggleSelection = function (id) {
    state.selectedContent.clear(); if (typeof updateContentPlanBar === 'function') updateContentPlanBar();
    state.selected.clear();
    if (state.saved[id]) {
      delete state.saved[id]; persistSaves(); refresh();
      recent = recent.filter(function (x) { return x !== id; }); if (!recent.length) hideBar();
      showToast('Removed from My People.');
      return;
    }
    state.selected.add(id);
    document.getElementById('bulkSelectedList').innerHTML = '';
    notesMode = false;
    document.getElementById('bulkSaveForm').dispatchEvent(new Event('submit', { cancelable: true }));   /* saves the selection with default details */
    var t = document.getElementById('toast'); if (t) t.classList.remove('show');
    if (recent.indexOf(id) < 0) recent.push(id);
    refresh(); showBar();
  };

  /* Add note: the notes form for the people just added */
  noteBtn.addEventListener('click', function () {
    var ids = recent.slice(); hideBar();
    ids.forEach(function (id) { if (state.saved[id]) state.selected.add(id); });
    if (!state.selected.size) return;
    notesMode = true;
    openBulkSaveDialog();
    var d = document.getElementById('bulkSaveDialog');
    var h = d.querySelector('h2'); if (h) { h.textContent = ''; h.appendChild(txt('Add notes')); }
    var ok = document.getElementById('confirmBulkSave'); ok.textContent = ''; ok.appendChild(txt('Save notes'));
    var first = d.querySelector('.bp-note'); if (first) first.focus();
    d.addEventListener('close', function once() { d.removeEventListener('close', once); notesMode = false; if (state.selected.size) { state.selected.clear(); refresh(); } });
  });
  document.getElementById('bulkSaveForm').addEventListener('submit', function () {
    if (notesMode) { notesMode = false; setTimeout(function () { showToast('Notes saved.'); }, 0); }
  });
  renderSelectionSurface();
})();

/* Program: full session title as a tooltip on the one-line card titles */
(function () {
  if (document.body.getAttribute('data-page') !== 'program') return;
  function tip() { document.querySelectorAll('.session-card .card-open').forEach(function (b) { if (b.title !== b.textContent) b.title = b.textContent; }); }
  new MutationObserver(tip).observe(document.body, { childList: true, subtree: true }); tip();
})();

/* People: hand-drawn avatars (shared/avatars/avatar-1…11.webp) in place of the
   generated SVG faces. Each person keeps the same drawing everywhere (cards,
   drawer, related people), picked from the page's own avatarHash of their id. */
(function () {
  if (document.body.getAttribute('data-page') !== 'people') return;
  if (typeof window.personAvatar !== 'function' || typeof window.avatarHash !== 'function') return;
  var COUNT = 11;
  window.personAvatar = function (person) {
    var n = window.avatarHash(person.id || person.name) % COUNT + 1;
    return '<span class="avatar xi-avatar" aria-hidden="true"><img src="../shared/avatars/avatar-' + n + '.webp" alt="" width="96" height="96" loading="lazy" decoding="async"></span>';
  };
  ['renderPeople', 'renderSaved', 'renderRecommendations'].forEach(function (fn) {
    if (typeof window[fn] === 'function') { try { window[fn](); } catch (e) {} }
  });
})();
