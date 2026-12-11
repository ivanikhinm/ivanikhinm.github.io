// Zombreak website — one script for every language (tools/site/build_site.py copies it to assets/).
(function () {
  'use strict';
  var KEY = 'zb-lang';
  var page = document.documentElement.getAttribute('data-lang');
  var store = {
    get: function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set: function (v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode */ } }
  };

  // Language menu: remember the choice, close on a click outside or Escape.
  var menu = document.querySelector('details.lang');
  if (menu) {
    menu.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-lang]');
      if (a) store.set(a.getAttribute('data-lang'));
    });
    document.addEventListener('click', function (e) {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
    });
  }

  // Offer the visitor's own language once, unless they have already picked one.
  var data = document.getElementById('zb-langs');
  var banner = document.querySelector('.suggest');
  if (data && banner && !store.get()) {
    var langs = JSON.parse(data.textContent);
    var want = null;
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < prefs.length && !want; i++) {
      var tag = String(prefs[i]).toLowerCase();
      var base = tag.split('-')[0];
      if (base === 'zh' && /-(tw|hk|mo|hant)\b/.test(tag)) continue;  // only Simplified Chinese here
      if (langs[base]) want = base;
    }
    if (want && want !== page) {
      var l = langs[want];
      var text = banner.querySelector('span');
      var go = banner.querySelector('a');
      var close = banner.querySelector('button');
      text.textContent = l.suggest;
      text.lang = want;
      go.textContent = l.go;
      go.href = l.href;
      go.lang = want;
      go.addEventListener('click', function () { store.set(want); });
      close.setAttribute('aria-label', l.close);
      close.addEventListener('click', function () { store.set(page); banner.hidden = true; });
      banner.dir = want === 'ar' ? 'rtl' : 'ltr';
      banner.hidden = false;
    }
  }

  // "Watch the trailer" scrolls to the video and starts it.
  var video = document.querySelector('#trailer video');
  document.querySelectorAll('a[href="#trailer"]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!video) return;
      var p = video.play();
      if (p && p.catch) p.catch(function () { /* the visitor's browser said no */ });
    });
  });

  // Screenshot viewer.
  var dlg = document.querySelector('dialog.viewer');
  var links = Array.prototype.slice.call(document.querySelectorAll('.shots a'));
  if (dlg && dlg.showModal && links.length) {
    var img = dlg.querySelector('img');
    var at = 0;
    var show = function (n) {
      at = (n + links.length) % links.length;
      var thumb = links[at].querySelector('img');
      img.src = thumb.currentSrc || links[at].href;  // the AVIF the browser already has, else the JPEG
      img.alt = thumb.alt;
    };
    links.forEach(function (a, n) {
      a.addEventListener('click', function (e) { e.preventDefault(); show(n); dlg.showModal(); });
    });
    dlg.querySelector('.prev').addEventListener('click', function () { show(at - 1); });
    dlg.querySelector('.next').addEventListener('click', function () { show(at + 1); });
    dlg.querySelector('.x').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('frame')) dlg.close(); });
    var rtl = document.documentElement.dir === 'rtl';
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(at + (rtl ? 1 : -1));
      if (e.key === 'ArrowRight') show(at + (rtl ? -1 : 1));
    });
    var x0 = null;
    dlg.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) show(at + ((dx < 0) !== rtl ? 1 : -1));
    });
  }
})();
