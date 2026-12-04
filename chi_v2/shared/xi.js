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
  /* Title row: "Map" on the left; on the right the time, a search button and
     the Map / List switch (moved here from the bar below). The search button
     turns the bar under the title into one full-width search field; Close or
     Escape folds it away again and clears the search. */
  function head(bar, h) {
    var row = document.createElement('div');
    row.className = 'xi-map-head';
    h.parentNode.insertBefore(row, h);
    row.appendChild(h);
    var tools = document.createElement('div');
    tools.className = 'xi-map-tools';
    row.appendChild(tools);
    var now = document.getElementById('nowChip'), seg = document.getElementById('viewseg');
    var input = document.getElementById('q');
    var label = bar.querySelector('label.search');
    if (now) tools.appendChild(now);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'xi-map-searchbtn';
    btn.setAttribute('aria-label', 'Search');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'xi-map-searchbar');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    tools.appendChild(btn);
    if (seg) tools.appendChild(seg);
    bar.id = 'xi-map-searchbar';
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'xi-map-searchclose';
    close.setAttribute('aria-label', 'Close');
    close.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    if (label) label.insertAdjacentElement('afterend', close); else bar.appendChild(close);
    function setOpen(open, focus) {
      document.body.classList.toggle('xi-map-searching', open);
      btn.setAttribute('aria-expanded', String(open));
      if (open && focus && input) input.focus();
    }
    btn.addEventListener('click', function () {
      var open = !document.body.classList.contains('xi-map-searching');
      if (!open && input && input.value) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); }
      setOpen(open, true);
      if (!open) btn.focus();
    });
    function shut() {
      if (input && input.value) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); }
      setOpen(false); btn.focus();
    }
    close.addEventListener('click', shut);
    bar.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); shut(); } });
    /* a search set from the address bar or a link keeps the field open */
    function sync() { if (input && input.value && !document.body.classList.contains('xi-map-searching')) setOpen(true); }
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
