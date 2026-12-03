/* The Breakfast Club · their mailer box at the top of the page: white outside with the gold logo, pink inside.
   Scrolling untucks the front panel, opens the lid on their own print («Buenos días · Disfrútalo»), spreads its ears,
   lets the balloons out in their eight tones, lifts two breakfasts and the card (with ?para=<name> it greets that
   person). The box is CSS 3D; this file only sizes it and maps scroll to a few vars. */
(function () {
  'use strict';
  var track = document.getElementById('caja');
  if (!track) return;
  var stage = track.querySelector('.caja__stage');
  var head = stage.querySelector('.hero__head');
  var cue = stage.querySelector('.caja__cue');
  var gls = Array.prototype.slice.call(stage.querySelectorAll('.gl'));
  var prints = Array.prototype.slice.call(stage.querySelectorAll('.print'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap, ST = window.ScrollTrigger;

  var para = (new URLSearchParams(location.search).get('para') || '').trim().slice(0, 22);
  if (para) document.getElementById('caja-name').textContent = para + '.';
  else document.getElementById('caja-name').textContent = 'esto es para ti.';

  var gd = gls.map(function (g) { return parseFloat(g.style.getPropertyValue('--d')) || 0; });
  var pd = prints.map(function (g) { return parseFloat(g.style.getPropertyValue('--d')) || 0; });

  var base = { rx: -36, ry: -16, cy: 600, dcy: 0, zoom: 1 };
  var still = false;
  function size() {
    var w = stage.clientWidth, h = stage.clientHeight;
    var phone = w < 768;
    var hb = head.offsetTop + head.offsetHeight;
    var bar = stage.querySelector('.hero__top');
    var tb = bar ? bar.offsetTop + bar.offsetHeight : 60;
    // measured on the page: closed, the box projects about .94 W tall (.88 on a phone, seen less from above) and
    // 1.22 W wide; open with its ears out it is 1.38 W wide, 1.24 W above its centre and .46 W below (.4 on a phone)
    var top = hb + (phone ? 22 : 26), bottom = h - (phone ? 84 : 96);
    var W = Math.min((w - (phone ? 16 : 48)) / 1.38, (bottom - top) / (phone ? .88 : .94), phone ? 320 : (w < 1024 ? w * .52 : w * .36), 560);
    W = Math.max(W, 200);
    var cy = (top + bottom) / 2 - W * (phone ? .024 : .047);
    var up = 1.24, down = phone ? .4 : .46, room = h - 8 - (tb + 8);
    var zoom = Math.min(1, room / ((up + down) * W));
    var Y = tb + 8 + up * W * zoom + Math.max(0, (room - (up + down) * W * zoom) / 2);
    // the turned box reads a little left of centre when closed and right of it when open: nudge it back
    base = { rx: phone ? -34 : -36, ry: phone ? -12 : -16, cy: cy, dcy: Y - cy, zoom: zoom,
      cx0: W * (phone ? .028 : .04), cx1: W * (phone ? -.014 : -.06) };
    var s = stage.style;
    s.setProperty('--W', W.toFixed(1) + 'px');
    s.setProperty('--H', (W * .3).toFixed(1) + 'px');
    s.setProperty('--D', (W * .78).toFixed(1) + 'px');
    s.setProperty('--t', Math.max(3, W * .02).toFixed(1) + 'px');
    // balloons climb from the box floor to the top quarter of the screen (and a few past it)
    s.setProperty('--rise', ((Y - h * .16) / zoom).toFixed(1) + 'px');
  }

  function seg(p, a, b) { return Math.min(1, Math.max(0, (p - a) / (b - a))); }
  function eio(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eout(t) { return 1 - Math.pow(1 - t, 3); }

  // the title gives way as the lid comes up. It follows the real scroll, not the smoothed one, so it is back the
  // moment the page is at the top again; on the static page it stays.
  function title(p) {
    var hf = still ? 0 : seg(p, .03, .16);
    head.style.opacity = hf ? (1 - hf).toFixed(3) : '';
    head.style.transform = hf ? 'translateY(' + (-36 * hf).toFixed(1) + 'px)' : '';
  }

  function render(p) {
    var s = stage.style;
    var flap = eio(seg(p, 0, .14));
    var open = eio(seg(p, .08, .44));
    var ears = eio(seg(p, .24, .5));
    var card = eout(seg(p, .4, .74));
    s.setProperty('--flap', flap.toFixed(4));
    s.setProperty('--ears', ears.toFixed(4));
    s.setProperty('--open', open.toFixed(4));
    s.setProperty('--card', card.toFixed(4));
    s.setProperty('--rx', (base.rx + 8 * open).toFixed(2) + 'deg');
    s.setProperty('--ry', (base.ry + 10 * open).toFixed(2) + 'deg');
    s.setProperty('--zoom', (1 + (base.zoom - 1) * open).toFixed(4));
    s.setProperty('--cy', (base.cy + base.dcy * open).toFixed(1) + 'px');
    s.setProperty('--cx', (base.cx0 + (base.cx1 - base.cx0) * open).toFixed(1) + 'px');
    gls.forEach(function (g, i) { g.style.setProperty('--t', eout(seg(p, .3 + gd[i], .74 + gd[i] * .8)).toFixed(4)); });
    prints.forEach(function (g, i) { g.style.setProperty('--t', eout(seg(p, .46 + pd[i], .8 + pd[i] * .6)).toFixed(4)); });
    stage.classList.toggle('is-closed', p < .005);
    if (cue) cue.tabIndex = p > .1 ? -1 : 0;
  }

  size();
  if (reduce || !G || !ST) {
    still = true;
    track.classList.add('is-static');
    render(1);
    if (cue) cue.hidden = true;
    window.addEventListener('resize', function () { size(); render(1); });
    return;
  }

  var st = { p: 0 };
  render(0);
  var tw = G.to(st, {
    p: 1, ease: 'none', onUpdate: function () { render(st.p); },
    scrollTrigger: { trigger: track, start: 'top top', endTrigger: '.stack', end: 'top bottom', scrub: .8, invalidateOnRefresh: true, onRefresh: size,
      onUpdate: function (self) { title(self.progress); } }
  });

  // first view: the box lands on the table
  G.fromTo('.caja__scene', { yPercent: -10, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.3, ease: 'expo.out', delay: .2 });
  G.fromTo('.hero__title', { yPercent: 30, opacity: .25 }, { yPercent: 0, opacity: 1, duration: 1, ease: 'expo.out', delay: .05 });
  G.fromTo('.hero__lead', { y: 16, opacity: .3 }, { y: 0, opacity: 1, duration: .9, ease: 'power3.out', delay: .3 });

  // the cue opens it for you
  if (cue) cue.addEventListener('click', function () {
    var trg = tw.scrollTrigger;
    window.scrollTo({ top: trg.start + (trg.end - trg.start) * .82, behavior: 'smooth' });
  });
})();
