/* ============================================================
   Xi's edits: scripts. Styles live in shared/xi.css.
   ============================================================ */

/* Welcome: "← Back" moves from the bottom of the form to the top, above
   "Step 2 of 4" (GOV.UK back-link pattern). It moves in the page itself,
   not only on screen, so keyboard and screen-reader order match what you see.
   The page's own click handler still works: it listens on #view for [data-back]. */
(function () {
  if (document.body.getAttribute('data-page') !== 'welcome') return;
  var view = document.getElementById('view');
  if (!view) return;
  function moveBack() {
    var back = view.querySelector('.actions [data-back]');
    if (!back) return;
    back.classList.add('xi-back');
    view.insertBefore(back, view.firstChild);
  }
  new MutationObserver(moveBack).observe(view, { childList: true });
  moveBack();
})();
