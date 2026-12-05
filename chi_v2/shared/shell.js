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
  /* Languages: [code, native name, short label, English name]. Nav labels are translated; page content is English for now. */
  var LANGS = [
    ['en', 'English', 'EN', 'English'], ['zh-Hans', '简体中文', '简', 'Chinese (Simplified)'], ['zh-Hant', '繁體中文', '繁', 'Chinese (Traditional)'],
    ['es', 'Español', 'ES', 'Spanish'], ['fr', 'Français', 'FR', 'French'], ['de', 'Deutsch', 'DE', 'German'],
    ['ja', '日本語', '日', 'Japanese'], ['ko', '한국어', '한', 'Korean'], ['pt', 'Português', 'PT', 'Portuguese'],
    ['it', 'Italiano', 'IT', 'Italian'], ['ru', 'Русский', 'RU', 'Russian'], ['ar', 'العربية', 'AR', 'Arabic'],
    ['hi', 'हिन्दी', 'HI', 'Hindi'], ['vi', 'Tiếng Việt', 'VI', 'Vietnamese'], ['tr', 'Türkçe', 'TR', 'Turkish'], ['id', 'Bahasa Indonesia', 'ID', 'Indonesian']
  ];
  var NAV_I18N = {
    'zh-Hans': ['日程', '地图', '人物', '推荐', '奖项', '无障碍', '我的'],
    'zh-Hant': ['議程', '地圖', '人物', '推薦', '獎項', '無障礙', '我的'],
    es: ['Programa', 'Mapa', 'Personas', 'Recomendaciones', 'Premios', 'Accesibilidad', 'Mi espacio'],
    fr: ['Programme', 'Plan', 'Personnes', 'Recommandations', 'Prix', 'Accessibilité', 'Mon espace'],
    de: ['Programm', 'Karte', 'Personen', 'Empfehlungen', 'Auszeichnungen', 'Barrierefreiheit', 'Mein Bereich'],
    ja: ['プログラム', 'マップ', '人', 'おすすめ', '受賞', 'アクセシビリティ', 'マイ'],
    ko: ['프로그램', '지도', '사람들', '추천', '수상', '접근성', '마이'],
    pt: ['Programa', 'Mapa', 'Pessoas', 'Recomendações', 'Prêmios', 'Acessibilidade', 'Meu espaço'],
    it: ['Programma', 'Mappa', 'Persone', 'Consigli', 'Premi', 'Accessibilità', 'Il mio spazio'],
    ru: ['Программа', 'Карта', 'Люди', 'Рекомендации', 'Награды', 'Доступность', 'Моё'],
    ar: ['البرنامج', 'الخريطة', 'الأشخاص', 'التوصيات', 'الجوائز', 'إمكانية الوصول', 'مساحتي'],
    hi: ['कार्यक्रम', 'नक्शा', 'लोग', 'सुझाव', 'पुरस्कार', 'सुलभता', 'मेरा'],
    vi: ['Chương trình', 'Bản đồ', 'Mọi người', 'Gợi ý', 'Giải thưởng', 'Hỗ trợ tiếp cận', 'Của tôi'],
    tr: ['Program', 'Harita', 'Kişiler', 'Öneriler', 'Ödüller', 'Erişilebilirlik', 'Benim'],
    id: ['Program', 'Peta', 'Orang', 'Rekomendasi', 'Penghargaan', 'Aksesibilitas', 'Milik saya']
  };
  function langInfo(code) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === code) return LANGS[i]; return LANGS[0]; }
  function guessLang() {
    var n = (navigator.language || 'en').toLowerCase();
    if (/^zh-(tw|hk|mo|hant)/.test(n)) return 'zh-Hant';
    if (/^zh/.test(n)) return 'zh-Hans';
    var two = n.slice(0, 2); return langInfo(two)[0] === two ? two : 'en';
  }
  function lang() {
    try { var v = JSON.parse(localStorage.getItem('chi-lang')); if (v && langInfo(v)[0] === v) return v; } catch (e) { /* ignore */ }
    return guessLang();
  }
  function setLang(code) {
    try { localStorage.setItem('chi-lang', JSON.stringify(langInfo(code)[0])); } catch (e) { /* ignore */ }
    window.dispatchEvent(new CustomEvent('chi-store', { detail: { key: 'chi-lang' } }));
  }
  window.CHIStore = { KEYS: KEYS, read: read, write: write, toggle: toggle, interests: interests, myCount: myCount, root: ROOT,
    ROLES: ROLES, profile: profile, profileLabel: profileLabel, LANGS: LANGS, lang: lang, setLang: setLang, langInfo: langInfo };

  /* ---------------- translation ----------------
     Every page is written in English. When another language is chosen, this layer swaps interface text
     (text nodes + placeholder / aria-label / title / data-tip / alt) for the dictionary in shared/i18n/<code>.js,
     and keeps doing so as pages re-render. Dates use Intl. Paper and session titles, names and rooms stay as published. */
  var I18N = (function () {
    var VER = new URL(script.src).search || '';
    var LOC = { 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW' };
    var DICT = null, PATS = [], code = 'en', observer = null;
    var orig = new WeakMap(), attrOrig = new WeakMap();
    var ATTRS = ['placeholder', 'aria-label', 'title', 'data-tip', 'alt'];
    var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };
    var WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    var MONTHS = { January: 0, February: 1, March: 2, April: 3, May: 4, June: 5, July: 6, August: 7, September: 8, October: 9, November: 10, December: 11 };
    function esc(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    function compile(p) {   // [english pattern, translation] → {re, names, out}
      // {x} never swallows a " · " unless the pattern has one itself ("Level {x}" must not eat "M2 · Near Elevator B")
      var X = p[0].indexOf(' · ') >= 0 ? '(.+?)' : '((?:(?! · ).)+?)';
      var names = [], src = esc(p[0]).replace(/\\\{(n|m|x)\\\}/g, function (_, k) { names.push(k); return k === 'x' ? X : '(\\d[\\d,]*)'; });
      return { re: new RegExp('^' + src + '$'), names: names, out: p[1] };
    }
    function fmt(d, opts) { try { return new Intl.DateTimeFormat(LOC[code] || code, opts).format(d); } catch (e) { return null; } }
    function date(s) {
      var m;
      if ((m = s.match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/))) return fmt(new Date(2027, 4, 9 + WD[m[1]]), { weekday: 'short' });
      if ((m = s.match(/^May (\d{1,2})–(\d{1,2})$/))) {
        var a = new Date(2027, 4, +m[1]), b = new Date(2027, 4, +m[2]);
        if (/^(ja|ko|zh)/.test(code)) return fmt(a, { month: 'long', day: 'numeric' }) + '–' + fmt(b, { day: 'numeric' });   // 5月10日–14日 (Intl gives 05/10～05/14 here)
        try { return new Intl.DateTimeFormat(LOC[code] || code, { month: 'long', day: 'numeric' }).formatRange(a, b); } catch (e) { return null; }
      }
      if ((m = s.match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d{1,2}) May (\d{1,2}:\d\d(?: [AP]M)?(?:–\d{1,2}:\d\d(?: [AP]M)?)?)$/))) { var dd = fmt(new Date(2027, 4, +m[2]), { weekday: 'short', month: 'short', day: 'numeric' }); return dd && dd + ' ' + m[3]; }
      if ((m = s.match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d{1,2}:\d\d(?: [AP]M)?)$/))) { var w = fmt(new Date(2027, 4, 9 + WD[m[1]]), { weekday: 'short' }); return w && w + ' ' + m[2]; }
      if ((m = s.match(/^May (\d{1,2})$/))) return fmt(new Date(2027, 4, +m[1]), { month: 'short', day: 'numeric' });
      if ((m = s.match(/^(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December)$/))) return fmt(new Date(2027, MONTHS[m[2]], +m[1]), { month: 'long', day: 'numeric' });
      if ((m = s.match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun),? (?:May (\d{1,2})|(\d{1,2}) May)(?: (\d{1,2}:\d\d(?: [AP]M)?))?$/))) {
        var d = fmt(new Date(2027, 4, +(m[2] || m[3])), { weekday: 'short', month: 'short', day: 'numeric' }); return d && (m[4] ? d + ' ' + m[4] : d);
      }
      if ((m = s.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), May (\d{1,2})$/))) return fmt(new Date(2027, 4, +m[2]), { weekday: 'long', month: 'long', day: 'numeric' });
      if ((m = s.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), May (\d{1,2}), (\d{4})$/))) return fmt(new Date(+m[3], 4, +m[2]), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      return null;
    }
    function tr(s, depth) {
      if (!s || depth > 3) return null;
      if (Object.prototype.hasOwnProperty.call(DICT, s)) return DICT[s];
      var d = date(s); if (d) return d;
      for (var i = 0; i < PATS.length; i++) {
        var m = s.match(PATS[i].re); if (!m) continue;
        var out = PATS[i].out, P = PATS[i];
        P.names.forEach(function (k, j) { var v = m[j + 1]; if (k === 'x') v = tr(v, depth + 1) || v; out = out.replace('{' + k + '}', v); });
        return out;
      }
      if (s.indexOf(' · ') > 0) {   // "Best Papers · 62", "150 seats · Near Elevator A"
        var parts = s.split(' · '), changed = false;
        parts = parts.map(function (x) { var t = tr(x, depth + 1); if (t != null) { changed = true; return t; } return x; });
        if (changed) return parts.join(' · ');
      }
      var m2 = s.match(/^([+←✓·•›]\s*)?([\s\S]+?)(\s*[→·›:])?$/);   // "+ Add to My plan", "Continue →"
      if (m2 && (m2[1] || m2[3])) { var c = tr(m2[2], depth + 1); if (c != null) return (m2[1] || '') + c + (m2[3] || ''); }
      return null;
    }
    // "1:30 PM" → "13:30" in every language, English included: plain 24-hour numbers, no AM/PM words.
    function localTimes(s) {
      return s.replace(/\b(\d{1,2}):(\d\d)\s?(AM|PM)\b/g, function (all, h, mn, ap) {
        return ((+h % 12) + (ap === 'PM' ? 12 : 0)) + ':' + mn;
      });
    }
    // Arabic reads right to left: arrows point the other way, time ranges stay in clock order,
    // and each " · " part is isolated so English titles and Arabic words don't scramble each other.
    function rtlText(s) {
      s = s.replace(/→/g, '←').replace(/↗/g, '↖').replace(/(\d)\s?([–-])\s?(\d)/g, '$1\u200E$2\u200E$3');
      var lead = (s.match(/^\s*·\s+/) || [''])[0], body = s.slice(lead.length);   // "· P2 · Room 211" → the leading dot stays outside
      if (body.indexOf(' · ') >= 0 && !/[\u2068\u2069]/.test(body)) s = lead + body.split(' · ').map(function (x) { return /\S/.test(x) ? '\u2068' + x + '\u2069' : x; }).join(' · ');
      return s;
    }
    function text(en) { var out = textCore(en); return code === 'ar' ? rtlText(out) : out; }
    function textCore(en) {   // keeps the original spacing around a phrase
      if (!DICT) return en;
      if (code === 'en') return localTimes(en);
      var m = en.match(/^(\s*)([\s\S]*?)(\s*)$/); if (!m[2] || !/[A-Za-z]/.test(m[2])) return en;
      var core = m[2].replace(/\s+/g, ' '), t = tr(core, 0);
      if (t == null && /[.?!]\s+[A-Z“"]/.test(core)) {            // a paragraph: translate sentence by sentence (abstracts share their closing sentences)
        var parts = core.split(/(?<=[.?!])\s+(?=[A-Z“"])/), outp = [];
        for (var i = 0; i < parts.length; i++) { var p = tr(parts[i], 0); if (p == null) { outp = null; break; } outp.push(p); }
        if (outp) t = outp.join(/^(ja|zh)/.test(code) ? '' : ' ');
      }
      return localTimes(t == null ? en : m[1] + t + m[3]);
    }
    function skip(el) { return !el || SKIP[el.tagName] || (el.closest && el.closest('[translate="no"], .notranslate, [contenteditable="true"]')); }
    // Arabic: a time range built from several text nodes ("10:50", "–", "12:10") keeps clock order.
    var RANGE = /^\s*\d{1,2}:\d\d\s*[–-]\s*\d{1,2}:\d\d\s*$/;
    function markRange(el) { if (code === 'ar' && el && el.childNodes.length > 1 && RANGE.test(el.textContent)) el.classList.add('chi-ltr-run'); }
    function doText(n) {
      if (skip(n.parentElement)) return;
      markRange(n.parentElement);
      var st = orig.get(n), cur = n.nodeValue;
      if (st && cur === st.out && st.code === code) return;          // our own value
      var en = st && cur === st.out ? st.en : cur; var out = text(en);
      orig.set(n, { en: en, out: out, code: code });
      if (out !== cur) n.nodeValue = out;
    }
    function doAttrs(el) {
      if (el && el.tagName === 'TEXTAREA' ? skip(el.parentElement) : skip(el)) return;   // a textarea's own text is the user's, but its placeholder/label are ours
      var map = attrOrig.get(el);
      for (var i = 0; i < ATTRS.length; i++) {
        var a = ATTRS[i], cur = el.getAttribute(a); if (cur == null) continue;
        var st = map && map[a]; if (st && cur === st.out && st.code === code) continue;
        var en = st && cur === st.out ? st.en : cur;
        var out = text(en); map = map || {}; map[a] = { en: en, out: out, code: code }; attrOrig.set(el, map);
        if (out !== cur) el.setAttribute(a, out);
      }
    }
    function walk(root) {
      if (root.nodeType === 3) { doText(root); return; }
      if (root.nodeType !== 1 && root.nodeType !== 9) return;
      if (root.nodeType === 1) doAttrs(root);
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
      while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
    }
    function resetAll() {   // back to the English originals before switching dictionaries
      var w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
      while ((n = w.nextNode())) {
        if (n.nodeType === 3) { var st = orig.get(n); if (st && n.nodeValue === st.out) n.nodeValue = st.en; orig.delete(n); }
        else { var map = attrOrig.get(n); if (map) { Object.keys(map).forEach(function (a) { if (n.getAttribute(a) === map[a].out) n.setAttribute(a, map[a].en); }); attrOrig.delete(n); } }
      }
      var t = document.querySelector('title'); if (t && t.firstChild) { var s0 = orig.get(t.firstChild); if (s0) t.firstChild.nodeValue = s0.en; }
    }
    function start() {
      walk(document.documentElement);
      if (observer) return;
      observer = new MutationObserver(function (list) {
        if (!DICT) return;
        for (var i = 0; i < list.length; i++) {
          var r = list[i];
          if (r.type === 'characterData') doText(r.target);
          else if (r.type === 'attributes') doAttrs(r.target);
          else for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
        }
      });
      observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }
    function reveal() { document.documentElement.classList.remove('chi-i18n-wait'); }
    function use(next) {
      next = langInfo(next)[0];
      document.documentElement.lang = next; document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
      resetAll();
      code = next; DICT = null; PATS = [];
      if (next === 'en') { DICT = {}; if (document.body) start(); else document.addEventListener('DOMContentLoaded', start); reveal(); return; }   // English: only the 24-hour clock
      document.documentElement.classList.add('chi-i18n-wait');
      setTimeout(reveal, 1500);
      var load = function () {
        var D = window.CHI_I18N && window.CHI_I18N[next]; if (!D || code !== next) { reveal(); return; }
        DICT = D.t; PATS = D.p.map(compile).sort(function (a, b) { return b.re.source.length - a.re.source.length; });
        if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
        reveal();
      };
      if (window.CHI_I18N && window.CHI_I18N[next]) { load(); return; }
      var sc = document.createElement('script');
      sc.src = ROOT + 'shared/i18n/' + next + '.js' + VER; sc.onload = load; sc.onerror = reveal;
      document.head.appendChild(sc);
    }
    return { use: use, translate: function (s) { return text(s); }, get code() { return code; } };
  })();
  window.CHII18N = I18N;
  I18N.use(lang());
  window.addEventListener('chi-store', function (e) { if (e.detail && e.detail.key === 'chi-lang' && lang() !== I18N.code) I18N.use(lang()); });


  /* ---------------- display settings (text size, font, contrast, spacing, motion, photos) ---------------- */
  // Stored in localStorage 'chi-display'; applied as data-* on <html> so site.css can restyle every page, Program included.
  var DISP_KEY = 'chi-display';
  var DISP_DEFAULT = { size: '100', font: 'standard', contrast: 'standard', spacing: 'standard', motion: 'standard', photos: 'colour' };
  var DISP_PRESETS = [
    ['default', 'Default', {}],
    ['large', 'Larger text', { size: '130' }],
    ['contrast', 'High contrast', { contrast: 'high' }],
    ['reading', 'Easy reading', { font: 'lexend', spacing: 'wide' }],
    ['calm', 'Calm', { motion: 'reduced', photos: 'grey' }]
  ];
  var DISP_OPTIONS = [
    ['size', 'Text size', [['100', '100%'], ['115', '115%'], ['130', '130%'], ['150', '150%']]],
    ['font', 'Font', [['standard', 'Standard'], ['atkinson', 'Atkinson Hyperlegible'], ['lexend', 'Lexend'], ['opendyslexic', 'OpenDyslexic']]],
    ['contrast', 'Contrast', [['standard', 'Standard'], ['high', 'High']]],
    ['spacing', 'Text spacing', [['standard', 'Standard'], ['wide', 'Wide']]],
    ['motion', 'Motion', [['standard', 'Standard'], ['reduced', 'Reduced']]],
    ['photos', 'Photos', [['colour', 'Colour'], ['grey', 'Grey']]]
  ];
  function dispRead() {
    var v = {}; try { v = JSON.parse(localStorage.getItem(DISP_KEY)) || {}; } catch (e) { /* ignore */ }
    var out = {}; for (var k in DISP_DEFAULT) out[k] = v[k] || DISP_DEFAULT[k];
    return out;
  }
  function dispPreset(d) {
    for (var i = 0; i < DISP_PRESETS.length; i++) {
      var want = DISP_PRESETS[i][2], ok = true;
      for (var k in DISP_DEFAULT) if (d[k] !== (want[k] || DISP_DEFAULT[k])) { ok = false; break; }
      if (ok) return DISP_PRESETS[i][0];
    }
    return 'custom';
  }
  function dispApply() {
    var d = dispRead(), h = document.documentElement;
    for (var k in d) h.setAttribute('data-' + (k === 'size' ? 'textsize' : k), d[k]);
    hcSet(d.contrast === 'high');
    if (!document.getElementById('chi-hc-filter')) {
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.id = 'chi-hc-filter'; svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
      svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      // High contrast: a gamma curve keeps black and white but darkens every grey, so light grey text and borders pass WCAG.
      svg.innerHTML = '<filter id="chi-hc" color-interpolation-filters="sRGB"><feComponentTransfer>' +
        '<feFuncR type="gamma" exponent="1.8"/><feFuncG type="gamma" exponent="1.8"/><feFuncB type="gamma" exponent="1.8"/></feComponentTransfer></filter>';
      body.appendChild(svg);
    }
    if (!document.getElementById('chi-fonts')) {
      var ln = document.createElement('link'); ln.id = 'chi-fonts'; ln.rel = 'stylesheet';
      ln.href = ROOT + 'shared/fonts/fonts.css' + (new URL(script.src).search || ''); document.head.appendChild(ln);
    }
  }

  // High contrast, part 2: the gamma filter darkens greys, but light text on dark photos/banners would get dimmer.
  // So every text element below 7:1 against its real background is pushed to pure black or pure white.
  var HC = { on: false, obs: null, timer: 0 };
  function hcParse(c) { var m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; }
  function hcLum(c) { var a = [c[0], c[1], c[2]].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
  function hcBg(el, memo) {
    var chain = [], bg = null;
    for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
      if (memo.has(n)) { bg = memo.get(n); break; }
      chain.push(n);
      var cs = getComputedStyle(n), c = hcParse(cs.backgroundColor);
      if (c && c[3] > 0.5) { bg = c; break; }
      if (cs.backgroundImage && cs.backgroundImage !== 'none' && !/gradient\(/.test(cs.backgroundImage)) { bg = 'image'; break; }
    }
    if (!bg) bg = [255, 255, 255, 1];
    chain.forEach(function (n) { memo.set(n, bg); });
    return bg;
  }
  function hcRun() {
    if (!HC.on) return;
    var memo = new Map();
    document.querySelectorAll('body *').forEach(function (el) {
      if (el.closest('svg, .chi-disp-panel')) return;
      var hasText = false;
      for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { hasText = true; break; }
      if (!hasText && !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (el.hasAttribute('data-hc')) el.style.removeProperty('color');
      var fg = hcParse(getComputedStyle(el).color); if (!fg) return;
      var bg = hcBg(el, memo), dark, lfg = hcLum(fg);
      // Never flip light text to dark (or the reverse) unless the background clearly calls for it.
      if (bg === 'image') dark = lfg > 0.4; else dark = hcLum(bg) < 0.4 || lfg > 0.6;
      var lf = hcLum(fg), lb = bg === 'image' ? (dark ? 0 : 1) : hcLum(bg);
      var ratio = (Math.max(lf, lb) + 0.05) / (Math.min(lf, lb) + 0.05);
      if (ratio < 7 || fg[3] < 1) { el.style.setProperty('color', dark ? '#fff' : '#000', 'important'); el.setAttribute('data-hc', ''); }
      else if (el.hasAttribute('data-hc')) el.removeAttribute('data-hc');
    });
  }
  function hcSchedule() { clearTimeout(HC.timer); HC.timer = setTimeout(hcRun, 120); }
  function hcSet(on) {
    if (on === HC.on) { if (on) hcSchedule(); return; }
    HC.on = on;
    if (on) {
      HC.obs = new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) { var t = list[i].target; if (!(t.nodeType === 1 && t.hasAttribute && t.hasAttribute('data-hc') && list[i].type === 'attributes')) { hcSchedule(); return; } }
      });
      HC.obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
      hcSchedule();
      window.addEventListener('load', hcSchedule);
    } else {
      if (HC.obs) HC.obs.disconnect(); HC.obs = null;
      document.querySelectorAll('[data-hc]').forEach(function (el) { el.style.removeProperty('color'); el.removeAttribute('data-hc'); });
    }
  }
  function dispWrite(d) {
    try { localStorage.setItem(DISP_KEY, JSON.stringify(d)); } catch (e) { /* ignore */ }
    dispApply();
    window.dispatchEvent(new CustomEvent('chi-store', { detail: { key: DISP_KEY } }));
  }
  dispApply();
  window.addEventListener('storage', function (e) { if (e.key === DISP_KEY) dispApply(); });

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
  // Phones: three bars open the drawer; they turn into an X while it is open. The name lives in aria-label.
  var MENU_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  var CLOSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  top.innerHTML = brand + '<button class="chi-menu" type="button" aria-controls="chiSide" aria-expanded="false" aria-label="Menu">' + MENU_ICON + '</button>';

  // Phones: the five main places sit in a bottom tab bar; Awards, Accessibility and settings stay in Menu.
  var TABS = [['program', 'Program', 'program/'], ['map', 'Map', 'map/'], ['people', 'People', 'people/'], ['recommendations', 'Recommended', 'people/#recommendations'], ['my', 'My', 'my/']];
  var tabbar = document.createElement('nav');
  tabbar.className = 'chi-tabbar';
  tabbar.setAttribute('aria-label', 'Main');
  tabbar.innerHTML = '<ul>' + TABS.map(function (t) {
    return '<li><a href="' + ROOT + t[2] + '" data-nav="' + t[0] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[t[0]] + '</svg><span>' + t[1] + '</span>' +
      (t[0] === 'my' ? '<span class="chi-badge" id="chiMyCountTab" hidden>0</span>' : '') + '</a></li>';
  }).join('') + '</ul>';

  body.classList.add('chi-shell-body');
  body.appendChild(tabbar);
  // Long labels in some languages ("Recommendations", "Recomendaciones"): shrink that one label to fit its tab instead of cutting it off.
  function fitTabLabels() {
    [].forEach.call(tabbar.querySelectorAll('a > span:not(.chi-badge)'), function (sp) {
      sp.style.fontSize = ''; sp.style.letterSpacing = '';
      var fs = 11; while (sp.scrollWidth > sp.clientWidth + 0.5 && fs > 9) { fs -= 0.5; sp.style.fontSize = fs + 'px'; sp.style.letterSpacing = '-0.01em'; }
    });
  }
  new MutationObserver(function () { requestAnimationFrame(fitTabLabels); }).observe(tabbar, { childList: true, characterData: true, subtree: true });
  window.addEventListener('resize', fitTabLabels); requestAnimationFrame(fitTabLabels);
  body.insertBefore(side, body.firstChild);
  body.insertBefore(top, body.firstChild);
  body.insertBefore(skip, body.firstChild);

  var menu = top.querySelector('.chi-menu');
  var scrim = null;
  function setMenu(open) {
    body.classList.toggle('chi-nav-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.innerHTML = open ? CLOSE_ICON : MENU_ICON;
    menu.setAttribute('aria-label', open ? 'Close' : 'Menu');
    if (open && !scrim) { scrim = document.createElement('div'); scrim.className = 'chi-scrim'; scrim.onclick = function () { setMenu(false); }; body.appendChild(scrim); }
    if (!open && scrim) { scrim.remove(); scrim = null; }
  }
  menu.addEventListener('click', function () { setMenu(!body.classList.contains('chi-nav-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('chi-nav-open')) setMenu(false); });
  side.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

  function setActive(id) {
    [].slice.call(side.querySelectorAll('[data-nav]')).concat([].slice.call(tabbar.querySelectorAll('[data-nav]'))).forEach(function (a) {
      if (a.getAttribute('data-nav') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    // The tab bar's current-page line is its own element, so it can slide from page to page.
    [].slice.call(tabbar.querySelectorAll('.chi-tab-ink')).forEach(function (n) { n.remove(); });
    var cur = tabbar.querySelector('[aria-current="page"]');
    if (cur) { var ink = document.createElement('i'); ink.className = 'chi-tab-ink'; ink.setAttribute('aria-hidden', 'true'); cur.appendChild(ink); }
  }
  setActive(page === 'people' && location.hash === '#recommendations' ? 'recommendations' : page);
  window.addEventListener('hashchange', function () { if (page === 'people') setActive(location.hash === '#recommendations' ? 'recommendations' : 'people'); });

  var dispPanel = null;
  /* ---------------- avatars: the same drawn faces as People, picked on the Profile page ---------------- */
  var AVATARS = ['me1236', 'me5020', 'me215', 'me2133', 'me1108', 'me5213', 'me420', 'me1912'];
  function initials(name) { return String(name || '').trim().split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join('').toUpperCase(); }
  function avatarSVG(seedText) {
    var seed = Array.from(String(seedText)).reduce(function (h, c) { return ((h << 5) - h + c.charCodeAt(0)) | 0; }, 0) >>> 0;
    var bg = ['#dfe8ff', '#e5f4eb', '#f7e6dd', '#eee4f8', '#e1eff4', '#f6edcf'][seed % 6], skin = ['#f2c7a5', '#dca27e', '#b97858', '#8b573e', '#f0b98f'][(seed >>> 3) % 5],
      hair = ['#241d1b', '#4d3025', '#7a4d32', '#17191f', '#a86f3e'][(seed >>> 6) % 5], shirt = ['#5048d8', '#177a63', '#b65616', '#8d4bb5', '#2372a9', '#916d16'][(seed >>> 9) % 6];
    var hairShape = [
      '<path d="M19 32c0-13 8-21 21-21s21 8 21 21c-6-7-13-10-21-10s-15 3-21 10Z" fill="' + hair + '"/>',
      '<path d="M18 34c-1-15 7-24 22-24 14 0 23 8 22 23-8-8-13-11-22-11-8 0-15 4-22 12Z" fill="' + hair + '"/><circle cx="22" cy="19" r="8" fill="' + hair + '"/>',
      '<path d="M20 31c1-14 8-21 20-21 13 0 20 7 21 21-7-5-14-8-21-8s-13 3-20 8Z" fill="' + hair + '"/><path d="M18 30h6v18h-6zM56 30h6v18h-6z" fill="' + hair + '"/>',
      '<path d="M18 33c0-14 8-23 22-23 15 0 23 9 22 23-5-5-10-8-15-9l-4 7-5-8c-7 1-13 4-20 10Z" fill="' + hair + '"/>'
    ][(seed >>> 12) % 4];
    var glasses = (seed >>> 15) % 3 === 0 ? '<g fill="none" stroke="#35343d" stroke-width="1.6"><rect x="26" y="34" width="10" height="7" rx="3"/><rect x="44" y="34" width="10" height="7" rx="3"/><path d="M36 37h8"/></g>' : '';
    return '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="40" fill="' + bg + '"/><path d="M12 80c2-17 12-26 28-26s26 9 28 26H12Z" fill="' + shirt + '"/><circle cx="40" cy="36" r="21" fill="' + skin + '"/>' + hairShape +
      '<circle cx="32" cy="38" r="1.7" fill="#25242a"/><circle cx="48" cy="38" r="1.7" fill="#25242a"/>' + glasses + '<path d="M34 47c4 3 8 3 12 0" fill="none" stroke="#8f4f4e" stroke-width="1.8" stroke-linecap="round"/></svg>';
  }

  function refreshMe() {
    var el = document.getElementById('chiMe'), p = profile(); if (!el) return;
    var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var L = langInfo(lang());
    var langBtn = '<button type="button" class="chi-lang" aria-haspopup="listbox" aria-expanded="false" aria-label="Language: ' + esc(L[3]) + '. Change language" data-tip="' + esc(L[1]) + '">' + esc(L[2]) + '</button>' +
      '<ul class="chi-lang-menu" role="listbox" aria-label="Language" hidden>' + LANGS.map(function (l) {
        return '<li role="option" tabindex="-1" data-lang="' + l[0] + '" aria-selected="' + (l[0] === L[0]) + '"><span lang="' + l[0] + '">' + esc(l[1]) + '</span><small>' + esc(l[3]) + '</small></li>';
      }).join('') + '</ul>';
    var dispBtn = '<button type="button" class="chi-disp" aria-haspopup="dialog" aria-expanded="' + String(!!(dispPanel && !dispPanel.hidden)) + '" aria-controls="chiDisp" aria-label="Display settings" data-tip="Display">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18 8 6l5 12M4.7 14h6.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square"/><path d="M19.5 10.2v7.8M19.5 12.6c-.5-1.5-1.6-2.3-2.9-2.3-1.7 0-2.9 1.4-2.9 3.9s1.2 3.9 2.9 3.9c1.3 0 2.4-.8 2.9-2.3" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></button>';
    el.innerHTML = p
      ? '<a href="' + ROOT + 'profile/">' + (p.avatar ? '<span class="chi-me-initials chi-me-av" aria-hidden="true">' + avatarSVG(p.avatar) + '</span>' : '<span class="chi-me-initials" aria-hidden="true">' + esc(initials(p.name)) + '</span>') +
        '<span><b>' + esc(p.name) + '</b><small>' + esc(ROLES[p.role] || 'Edit profile') + '</small></span></a>' + dispBtn + langBtn
      : '<a class="chi-me-signup" href="' + ROOT + 'welcome/?next=' + encodeURIComponent(location.pathname.slice(new URL(ROOT).pathname.length)) + '"><b>Create your profile</b><small>Personalise Program and People</small></a>' + dispBtn;
  }
  refreshMe();
  window.addEventListener('chi-store', refreshMe);

  /* ---------------- language ---------------- */
  var NAV_ORDER = ['program', 'map', 'people', 'recommendations', 'awards', 'accessibility', 'my'];
  var NAV_EN = ['Program', 'Map', 'People', 'Recommendations', 'Awards', 'Accessibility', 'My'];
  function applyLang() { document.documentElement.lang = lang(); document.documentElement.dir = lang() === 'ar' ? 'rtl' : 'ltr'; }   // the labels themselves are translated by CHII18N
  applyLang();
  window.addEventListener('chi-store', function (e) { if (!e.detail || e.detail.key === 'chi-lang') applyLang(); });
  function closeLang() {
    var m = side.querySelector('.chi-lang-menu'), b = side.querySelector('.chi-lang');
    if (m) m.hidden = true; if (b) b.setAttribute('aria-expanded', 'false');
  }
  side.addEventListener('click', function (e) {
    var b = e.target.closest('.chi-lang');
    if (b) {
      e.preventDefault();
      dispClose(false);
      var m = side.querySelector('.chi-lang-menu'), open = m.hidden;
      m.hidden = !open; b.setAttribute('aria-expanded', String(open));
      if (open) { var cur = m.querySelector('[aria-selected="true"]') || m.firstChild; cur.focus(); cur.scrollIntoView({ block: 'nearest' }); }
      return;
    }
    var o = e.target.closest('[data-lang]');
    if (o) {
      var code = o.getAttribute('data-lang');
      setLang(code);
      var pr = profile(); if (pr) { pr.lang = code; write('profile', pr); }
      if (window.CHIShell) window.CHIShell.toast(langInfo(code)[1]);
      closeLang(); var nb = side.querySelector('.chi-lang'); if (nb) nb.focus();
    }
  });
  side.addEventListener('keydown', function (e) {
    var m = side.querySelector('.chi-lang-menu'); if (!m || m.hidden) return;
    var items = [].slice.call(m.querySelectorAll('[data-lang]')), i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); closeLang(); side.querySelector('.chi-lang').focus(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || items[0]).focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] || items[items.length - 1]).focus(); }
    else if (e.key === 'Enter' || e.key === ' ') { if (i >= 0) { e.preventDefault(); items[i].click(); } }
  });
  document.addEventListener('pointerdown', function (e) { if (!e.target.closest('.chi-me')) closeLang(); });

  /* ---------------- display settings panel ---------------- */
  var dispOpener = null;
  function dispPanelHTML() {
    var d = dispRead(), cur = dispPreset(d);
    var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var glyph = { default: 'Aa', large: 'Aa', contrast: 'Aa', reading: 'Aa', calm: '' };
    var presets = DISP_PRESETS.map(function (pr) {
      return '<label class="cd-tile cd-p-' + pr[0] + '"><input type="radio" name="cd-preset" value="' + pr[0] + '"' + (cur === pr[0] ? ' checked' : '') + '>' +
        '<span class="cd-glyph" aria-hidden="true">' + (glyph[pr[0]] || '<svg viewBox="0 0 24 24"><path d="M3 13c3-4 6-4 9 0s6 4 9 0" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>') + '</span>' +
        '<span class="cd-name">' + esc(pr[1]) + '</span></label>';
    }).join('');
    var rows = DISP_OPTIONS.map(function (op) {
      return '<fieldset class="cd-row cd-row-' + op[0] + '"><legend>' + esc(op[1]) + '</legend><div class="cd-seg">' + op[2].map(function (o) {
        var show = op[0] === 'size' ? '<span class="cd-a" style="font-size:' + ({ '100': 12, '115': 15, '130': 18, '150': 22 })[o[0]] + 'px" aria-hidden="true">A</span><span class="sr-only">' + esc(o[1]) + '</span>'
          : op[0] === 'font' ? '<span class="cd-aa cd-f-' + o[0] + '" aria-hidden="true">Aa</span><small>' + esc(o[1]) + '</small>'
          : esc(o[1]);
        return '<label' + (op[0] === 'font' ? ' class="cd-font"' : '') + '><input type="radio" name="cd-' + op[0] + '" value="' + o[0] + '"' + (d[op[0]] === o[0] ? ' checked' : '') + '><span>' + show + '</span></label>';
      }).join('') + '</div></fieldset>';
    }).join('');
    var openCustom = dispPanel && dispPanel.querySelector('.cd-more') && dispPanel.querySelector('.cd-more').getAttribute('aria-expanded') === 'true';
    return '<div class="cd-head"><h2 id="chiDispTitle">Display</h2><button type="button" class="cd-x" aria-label="Close">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8"/></svg></button></div>' +
      '<fieldset class="cd-presets"><legend class="sr-only">Presets</legend>' + presets + '</fieldset>' +
      (cur === 'custom' ? '<p class="cd-custom-note">Custom settings</p>' : '') +
      '<button type="button" class="cd-more" aria-expanded="' + !!openCustom + '" aria-controls="cdCustom"><span>Customize</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>' +
      '<div class="cd-custom" id="cdCustom"' + (openCustom ? '' : ' hidden') + '>' + rows + '</div>' +
      '<div class="cd-foot"><button type="button" class="cd-reset">Reset</button><a href="' + ROOT + 'accessibility/#statement">Accessibility statement</a></div>';
  }
  function dispRender(keepFocusName) {
    if (!dispPanel) return;
    dispPanel.innerHTML = dispPanelHTML();
    if (keepFocusName) { var f = dispPanel.querySelector('input[name="' + keepFocusName + '"]:checked') || dispPanel.querySelector('input[name="' + keepFocusName + '"]'); if (f) f.focus(); }
  }
  function dispOpen() {
    if (!dispPanel) {
      dispPanel = document.createElement('div');
      dispPanel.className = 'chi-disp-panel'; dispPanel.id = 'chiDisp';
      dispPanel.setAttribute('role', 'dialog'); dispPanel.setAttribute('aria-labelledby', 'chiDispTitle'); dispPanel.hidden = true;
      body.appendChild(dispPanel);
      dispPanel.addEventListener('change', function (e) {
        var t = e.target; if (!t || t.type !== 'radio') return;
        if (t.name === 'cd-preset') {
          var pr = DISP_PRESETS.filter(function (x) { return x[0] === t.value; })[0], d = {};
          for (var k in DISP_DEFAULT) d[k] = pr[2][k] || DISP_DEFAULT[k];
          dispWrite(d);
        } else {
          var cur = dispRead(); cur[t.name.slice(3)] = t.value; dispWrite(cur);
        }
        dispRender(t.name);
      });
      dispPanel.addEventListener('click', function (e) {
        if (e.target.closest('.cd-x')) { dispClose(true); return; }
        if (e.target.closest('.cd-reset')) { dispWrite(JSON.parse(JSON.stringify(DISP_DEFAULT))); dispRender('cd-preset'); if (window.CHIShell) window.CHIShell.toast('Display reset'); return; }
        var more = e.target.closest('.cd-more');
        if (more) { var open = more.getAttribute('aria-expanded') !== 'true'; more.setAttribute('aria-expanded', String(open)); dispPanel.querySelector('.cd-custom').hidden = !open; }
      });
      dispPanel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); dispClose(true); } });
    }
    dispOpener = document.activeElement;
    dispRender();
    dispPanel.hidden = false;
    var b = side.querySelector('.chi-disp'); if (b) b.setAttribute('aria-expanded', 'true');
    var first = dispPanel.querySelector('input[name="cd-preset"]:checked') || dispPanel.querySelector('input[name="cd-preset"]');
    if (first) first.focus();
  }
  function dispClose(returnFocus) {
    if (!dispPanel || dispPanel.hidden) return;
    dispPanel.hidden = true;
    var b = side.querySelector('.chi-disp'); if (b) b.setAttribute('aria-expanded', 'false');
    if (returnFocus) { var nb = side.querySelector('.chi-disp') || dispOpener; if (nb) nb.focus(); }
  }
  side.addEventListener('click', function (e) {
    if (!e.target.closest('.chi-disp')) return;
    e.preventDefault(); closeLang();
    if (dispPanel && !dispPanel.hidden) dispClose(false); else dispOpen();
  });
  document.addEventListener('pointerdown', function (e) {
    if (dispPanel && !dispPanel.hidden && !e.target.closest('.chi-disp-panel') && !e.target.closest('.chi-disp')) dispClose(false);
  });

  window.addEventListener('pageshow', refreshMe);

  var lastCount = null;
  function refreshCount() {
    var n = myCount(), el = document.getElementById('chiMyCount'), tb = document.getElementById('chiMyCountTab');
    if (el) el.textContent = String(n);
    if (tb) { tb.textContent = String(n); tb.hidden = !n; }
    // The number rolls up when something is added, down when something is removed.
    if (lastCount !== null && n !== lastCount && motionOK()) [el, tb].forEach(function (b) {
      if (b && !b.hidden && b.animate) b.animate([{ transform: 'translateY(' + (n > lastCount ? 70 : -70) + '%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
    lastCount = n;
  }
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

  /* ---------------- motion: short, quiet, and off when less motion is asked for ---------------- */
  function motionOK() {
    return !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) && document.documentElement.getAttribute('data-motion') !== 'reduced';
  }

  // First load: lists settle in one after another (CSS does the work while this class is on).
  if (motionOK()) { document.documentElement.classList.add('chi-entering'); setTimeout(function () { document.documentElement.classList.remove('chi-entering'); }, 1400); }

  // Press: buttons and cards give a little under the finger, then spring back.
  var PRESS = 'button, [role="tab"], [role="button"], a, .session-card, .person-card, .content-recommendation-card, .recommendation-person-card';
  var pressed = null;
  function pressTarget(t) {
    var el = t && t.closest && t.closest(PRESS);
    if (!el || el.closest('.alphabet-rail, .chi-skip') || el.disabled || el.getAttribute('aria-disabled') === 'true') return null;
    if (el.tagName === 'A') {   // plain text links stay still; only links that look like buttons or cards press in
      var cs = getComputedStyle(el), boxed = parseFloat(cs.borderTopWidth) > 0 || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent');
      if (cs.display === 'inline' || !boxed) { var card = el.parentElement && el.parentElement.closest(PRESS); return card && card.tagName !== 'A' ? card : null; }
    }
    return el;
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.button > 0 || !motionOK()) return;
    var el = pressTarget(e.target); if (!el || !el.animate) return;
    var w = el.getBoundingClientRect().width, s = w > 280 ? 0.985 : /^(BUTTON|A)$/.test(el.tagName) && w < 200 ? 0.96 : 0.98;
    pressed = { el: el, s: s, a: el.animate([{ scale: 1 }, { scale: s }], { duration: 110, easing: 'ease-out', fill: 'forwards' }) };
  }, true);
  function release() {
    if (!pressed) return; var p = pressed; pressed = null;
    var back = p.el.animate([{ scale: p.s }, { scale: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
    p.a.cancel(); back.onfinish = function () { back.cancel(); };
  }
  ['pointerup', 'pointercancel', 'dragstart'].forEach(function (t) { document.addEventListener(t, release, true); });
  document.addEventListener('pointerleave', release, true);

  // Tabs: the underline slides from the old tab to the new one.
  function inkOf(tab) {
    if (!tab) return null;
    var cs = getComputedStyle(tab), r = tab.getBoundingClientRect();
    if (parseFloat(cs.borderTopWidth) >= 2 && cs.borderTopColor !== 'rgba(0, 0, 0, 0)') return { side: 'top', prop: 'borderTopColor', color: cs.borderTopColor, h: parseFloat(cs.borderTopWidth), r: r };
    if (parseFloat(cs.borderBottomWidth) >= 2 && cs.borderBottomColor !== 'rgba(0, 0, 0, 0)') return { side: 'bottom', prop: 'borderBottomColor', color: cs.borderBottomColor, h: parseFloat(cs.borderBottomWidth), r: r };
    var pseudo = ['::after', '::before'].filter(function (p) { var c = getComputedStyle(tab, p); return c.content !== 'none' && c.position === 'absolute' && parseFloat(c.height) <= 4; })[0];
    if (pseudo) { var pc = getComputedStyle(tab, pseudo); return { side: parseFloat(pc.bottom) < 4 ? 'bottom' : 'top', pseudo: pseudo, color: pc.backgroundColor, h: parseFloat(pc.height), r: r }; }
    return null;
  }
  document.addEventListener('click', function (e) {
    var tab = e.target.closest && e.target.closest('[role="tab"]');
    if (!tab || !motionOK()) return;
    var list = tab.closest('[role="tablist"]'); if (!list) return;
    var label = list.getAttribute('aria-label'), old = inkOf(list.querySelector('[role="tab"][aria-selected="true"]'));
    if (!old || tab.getAttribute('aria-selected') === 'true') return;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      var l2 = (label && document.querySelector('[role="tablist"][aria-label="' + label.replace(/"/g, '\\"') + '"]')) || list;
      var cur = l2.querySelector('[role="tab"][aria-selected="true"]'), now = inkOf(cur);
      if (!now || Math.abs(now.r.left - old.r.left) < 2) return;
      var bar = document.createElement('div'), y = old.side === 'top' ? old.r.top : old.r.bottom - old.h;
      bar.style.cssText = 'position:fixed;z-index:50;pointer-events:none;left:' + old.r.left + 'px;top:' + y + 'px;width:' + old.r.width + 'px;height:' + old.h + 'px;background:' + now.color + ';transform-origin:0 0';
      document.body.appendChild(bar);
      var ny = now.side === 'top' ? now.r.top : now.r.bottom - now.h;
      var hide = now.pseudo ? cur.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 260, pseudoElement: now.pseudo }) : null, saved = null;
      if (!now.pseudo) { saved = cur.style[now.prop]; cur.style[now.prop] = 'transparent'; }
      bar.animate([{ transform: 'none' }, { transform: 'translate(' + (now.r.left - old.r.left) + 'px,' + (ny - y) + 'px) scaleX(' + (now.r.width / old.r.width) + ')' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' })
        .onfinish = function () { if (saved !== null) cur.style[now.prop] = saved; bar.remove(); if (hide) hide.cancel(); };
    }); });
  }, true);

  window.CHIShell = { root: ROOT, page: page, setActive: setActive, toast: toast, refreshCount: refreshCount, avatars: AVATARS, avatarSVG: avatarSVG, initials: initials, motionOK: motionOK };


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
      { sel: '.schedule-row .session-card.status-live||.schedule-row .session-card', title: 'Open a session', body: 'See its papers, then add it to My plan. What’s on now is always at the top.' },
      { sel: '.room-link', title: 'Find the room', body: 'Room names open the Map with that room highlighted.' },
      // Phones: People and My are in the bottom tab bar (the sidebar is closed), so the spotlight goes there.
      { sel: '.chi-side [data-nav="people"]||.chi-tabbar [data-nav="people"]||.chi-menu', title: 'Meet people', body: peopleLine(p.role) + ' Recommendations follow your interests.' },
      { sel: '.chi-side [data-nav="my"]||.chi-tabbar [data-nav="my"]||.chi-menu', title: 'Everything you save', body: 'Sessions, papers and people you save all land in My. The number counts them.' },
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
      // The display setting zooms the body. Convert viewport rectangles to the tour's CSS coordinates.
      var bounds = wrap.getBoundingClientRect(), rect = el.getBoundingClientRect();
      var vw = wrap.offsetWidth, vh = wrap.offsetHeight, pad = 6;
      var scale = bounds.width / vw || 1;
      var r = { left: (rect.left - bounds.left) / scale, top: (rect.top - bounds.top) / scale,
        right: (rect.right - bounds.left) / scale, bottom: (rect.bottom - bounds.top) / scale,
        width: rect.width / scale, height: rect.height / scale };
      card.style.maxWidth = Math.max(0, vw - 24) + 'px';
      spot.style.left = (r.left - pad) + 'px'; spot.style.top = (r.top - pad) + 'px';
      spot.style.width = (r.width + pad * 2) + 'px'; spot.style.height = (r.height + pad * 2) + 'px';
      var cw = card.offsetWidth, ch = card.offsetHeight, gap = 16, x, y, side;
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
      if (document.querySelector('.schedule-row .session-card')) setTimeout(startTour, 400);
      else if (++tries < 40) setTimeout(wait, 100);
    })();
  }
  window.CHITour = { start: startTour, replayUrl: ROOT + 'program/?tour=1' };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', maybeTour); else maybeTour();

  /* ---------------- Ask CHI ---------------- */
  if (page !== 'program') {
    var s = document.createElement('script');
    s.src = ROOT + 'shared/askchi.js' + (new URL(script.src).search || '');
    s.defer = true;
    document.head.appendChild(s);
  }
})();
