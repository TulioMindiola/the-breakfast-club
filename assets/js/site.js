/* The Breakfast Club · page motion: the folder stack, the slips, the stacking sheets, the catalogue preview,
   the gallery, the occasions list and the reveals. The card itself lives in tarjeta.js. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = window.matchMedia('(max-width: 767px)').matches;
  var desk = window.matchMedia('(min-width: 1024px) and (min-height: 700px)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var G = window.gsap, ST = window.ScrollTrigger;
  if (G && ST) G.registerPlugin(ST);

  /* ------------------------------------------------------------ the folder stack slides up over the open box */
  function hero() {
    if (!G || !ST || reduce) return;
    G.fromTo('.stack .folder', { y: function (i) { return 90 + i * 34; } }, {
      y: 0, ease: 'none', stagger: .03, immediateRender: false,
      scrollTrigger: { trigger: '.stack', start: 'top bottom', end: 'top 35%', scrub: .6 }
    });
    G.fromTo('.front .pic', { y: 160 }, { y: 0, ease: 'none', stagger: .05, scrollTrigger: { trigger: '.stack', start: 'top 85%', end: 'top 20%', scrub: .6 } });
  }

  /* ------------------------------------------------------------ videos play only while on screen */
  function videos() {
    $$('video').forEach(function (v) {
      v.loop = true; v.muted = true;
      if (reduce || !('IntersectionObserver' in window)) return;
      new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) v.play().catch(function () {}); else v.pause(); });
      }, { threshold: .15 }).observe(v);
    });
  }

  /* ------------------------------------------------------------ the slips print upward out of the photo */
  function slips() {
    if (!G || reduce || phone) return;
    // the slips swing up into place from their bottom edge, like cards stood on the table
    if (window.innerWidth > 1100) G.fromTo('.slip', { rotation: function (i) { return (i % 2 ? 1 : -1) * (3 + (i % 3)); } }, {
      rotation: function (i, el) { return parseFloat(el.style.getPropertyValue('--r')) || 0; }, ease: 'none', stagger: .04,
      scrollTrigger: { trigger: '.slips', start: 'top bottom', end: 'bottom bottom', scrub: .6 }
    });
    G.fromTo('.intencion__photo', { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.intencion', start: 'top bottom', end: 'top top', scrub: true } });
  }

  /* ------------------------------------------------------------ stacking sheets: the covered one settles back */
  function sheets() {
    if (!G || reduce || !desk) return;
    var list = $$('.sheet');
    list.forEach(function (sh, i) {
      var next = list[i + 1];
      if (!next) return;
      G.fromTo(sh, { scale: 1 }, {
        scale: .965, transformOrigin: '50% 0', ease: 'none', immediateRender: false,
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top+=' + (64 + (i + 1) * 72), scrub: true }
      });
    });
  }

  /* ------------------------------------------------------------ catalogue: rows preview and pick */
  function catalogue() {
    $$('.sheet').forEach(function (sh) {
      var img = $('[data-preview]', sh);
      var rows = $$('.row', sh);
      if (!img || !rows.length) return;
      var current = img.getAttribute('src');
      function show(row) {
        var src = row.getAttribute('data-img');
        if (!src || src === current) return;
        current = src;
        var name = $('.row__name', row).textContent;
        if (reduce) { img.src = src; img.alt = name; return; }
        img.classList.add('swap');
        var pre = new Image();
        pre.onload = pre.onerror = function () {
          setTimeout(function () { img.src = src; img.alt = name; img.classList.remove('swap'); }, 160);
        };
        pre.src = src;
      }
      rows.forEach(function (row) {
        row.addEventListener('mouseenter', function () { show(row); });
        row.addEventListener('focus', function () { show(row); });
        row.addEventListener('click', function () {
          show(row);
          $$('.row').forEach(function (r) { r.setAttribute('aria-pressed', r === row ? 'true' : 'false'); });
          var key = row.getAttribute('data-key');
          var go = $('.sheet__go', sh);
          if (go) go.textContent = 'Escribir la tarjeta del ' + $('.row__name', row).textContent.replace(/^Desayuno /, '');
          window.dispatchEvent(new CustomEvent('tbc:pick', { detail: key }));
        });
      });
      // when the pointer leaves the list, the picked (or first) row shows again
      $('.rows', sh).addEventListener('mouseleave', function () {
        var on = rows.filter(function (r) { return r.getAttribute('aria-pressed') === 'true'; })[0] || rows[0];
        show(on);
      });
    });
  }

  /* ------------------------------------------------------------ occasions light up in turn */
  function occasions() {
    var ocs = $$('.invit__names .oc');
    if (!ocs.length || reduce) return;
    var i = 0, timer = null;
    function step() { ocs.forEach(function (o, k) { o.classList.toggle('on', k === i); }); i = (i + 1) % ocs.length; }
    if (!('IntersectionObserver' in window)) { step(); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting && !timer) { step(); timer = setInterval(step, 1300); }
        else if (!en.isIntersecting && timer) { clearInterval(timer); timer = null; }
      });
    }, { threshold: .2 }).observe($('.invit'));
  }

  /* ------------------------------------------------------------ reveals */
  function reveals() {
    var sel = ['.catalogo__head > *', '.tarjeta__head > *', '.pedido__text > *', '.slip-big', '.galeria__head > *', '.tile',
      '.carta', '.invit__h', '.invit__names', '.invit__pic', '.preguntas__head > *', '.qa p', '.escribenos__p', '.pie__card > *'];
    $$(sel.join(',')).forEach(function (e) { e.classList.add('rv'); });
    $$('.tile').forEach(function (e, i) { e.style.setProperty('--dl', (i % 4) * 90 + 'ms'); });
    $$('.qa p').forEach(function (e, i) { e.style.setProperty('--dl', (i % 3) * 80 + 'ms'); });
    if (reduce || !('IntersectionObserver' in window)) { $$('.rv').forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(function (e) { io.observe(e); });
  }

  /* ------------------------------------------------------------ the big footer logo draws up from the bottom */
  function footer() {
    if (!G || reduce) return;
    G.fromTo('.pie__logo', { yPercent: 30, opacity: .3 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.pie__logo', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });
    G.fromTo('.invit', { rotation: -3.2 }, { rotation: -1.2, ease: 'none', scrollTrigger: { trigger: '.ocasiones', start: 'top bottom', end: 'center center', scrub: .6 } });
    if (!phone) G.fromTo('.reply', { rotation: 5, y: 60 }, { rotation: 2, y: 0, ease: 'none', scrollTrigger: { trigger: '.escribenos', start: 'top bottom', end: 'center center', scrub: .6 } });
  }

  hero();
  videos();
  slips();
  sheets();
  catalogue();
  occasions();
  reveals();
  footer();
  window.addEventListener('load', function () { if (ST) ST.refresh(); });
})();
