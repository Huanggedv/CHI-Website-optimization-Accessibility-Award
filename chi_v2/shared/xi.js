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

/* Welcome: someone who finishes onboarding starts with an empty My (count 0).
   Until a person saves something, the site shows sample saves (2 sessions and
   5 papers, DEFAULTS in shell.js) so the demo is never empty. Those samples are
   not theirs, so when they press "Finish" we store empty lists, but only for
   lists they have never written; anything they really saved is kept.
   People who skip onboarding still see the samples. Runs in the capture phase,
   before the page saves and leaves. */
(function () {
  if (document.body.getAttribute('data-page') !== 'welcome') return;
  var EMPTY = { 'chi-plan': [], 'chi-saved-papers': [], 'chi-award-plan': [] };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#finish');
    if (!t) return;
    try {
      Object.keys(EMPTY).forEach(function (k) {
        if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(EMPTY[k]));
      });
    } catch (err) { /* storage blocked: keep the samples */ }
  }, true);
})();
