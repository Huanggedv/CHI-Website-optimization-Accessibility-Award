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
