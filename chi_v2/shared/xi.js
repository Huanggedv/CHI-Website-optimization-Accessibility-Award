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
  }
  function demote() {
    [].forEach.call(document.querySelectorAll('#main h1'), function (h) {
      if (h.getAttribute('role') !== 'heading') { h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '2'); }
    });
  }
  new MutationObserver(function () { add(); demote(); }).observe(document.body, { childList: true, subtree: true });
  add(); demote();
})();

/* Program hero, nothing in My plan yet: "Open My plan" would open an empty page,
   so the button becomes "Browse Program →" and scrolls to today's schedule just below
   (focus moves to the selected day, for keyboard users). Uses a phrase that is
   already in every language file. Once anything is in the plan (any day), the
   button is the app's own "Open My plan" again.
   The app's own button stays; we add a label inside it and take over its click
   only in the empty state. */
(function () {
  if (document.body.getAttribute('data-page') !== 'program') return;
  var PHRASE = 'Browse Program →';
  function planIsEmpty() {
    try { return window.CHIStore.read('plan').length === 0; } catch (e) { return false; }
  }
  function target() {
    return planIsEmpty() ? document.querySelector('.start-page .next-up.is-empty .next-my') : null;
  }
  function sync() {
    var btn = document.querySelector('.start-page .next-up .next-my.xi-browse');
    if (btn && !planIsEmpty()) { btn.classList.remove('xi-browse'); btn.removeAttribute('aria-label'); var l = btn.querySelector('.xi-label'); if (l) l.remove(); }
    btn = target();
    if (!btn) return;
    var label = btn.querySelector('.xi-label');
    if (!label) {
      label = document.createElement('span');
      label.className = 'xi-label';
      label.textContent = PHRASE;
      btn.appendChild(label);
      btn.classList.add('xi-browse');
    }
    var name = label.textContent.replace(/\s*[→↓]\s*$/, '');
    if (btn.getAttribute('aria-label') !== name) btn.setAttribute('aria-label', name);
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.start-page .next-up.is-empty .next-my');
    if (!btn || !planIsEmpty()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var target = document.querySelector('.start-page .date-row');
    if (!target) return;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    var day = target.querySelector('[aria-selected="true"], [aria-pressed="true"], button');
    if (day) day.focus({ preventScroll: true });
  }, true);
  new MutationObserver(sync).observe(document.body, { childList: true, subtree: true, characterData: true });
  window.addEventListener('chi-store', sync);
  sync();
})();
