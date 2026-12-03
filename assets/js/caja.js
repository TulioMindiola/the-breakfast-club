/* The Breakfast Club · their mailer box at the top of the page: white outside with the gold logo, pink inside.
   Scrolling untucks the front panel, opens the lid on their own print («Buenos días · Disfrútalo»), spreads its ears
   and lets the balloons out in their eight tones; the card drops onto the breakfast (with ?para=<name> it greets that
   person), the camera leans into the box and «Así llega por dentro» says what is in it. The inside, the lid's print
   and the ears are their own photo of an open box, pulled straight (tools/caja_textures.py, the Magnolio method).
   The box is CSS 3D; this file only sizes it and maps scroll to a few vars. */
(function () {
  'use strict';
  var track = document.getElementById('caja');
  if (!track) return;
  var stage = track.querySelector('.caja__stage');
  var head = stage.querySelector('.hero__head');
  var cue = stage.querySelector('.caja__cue');
  var inside = stage.querySelector('.inside');
  var gls = Array.prototype.slice.call(stage.querySelectorAll('.gl'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap, ST = window.ScrollTrigger;

  var para = (new URLSearchParams(location.search).get('para') || '').trim().slice(0, 22);
  if (para) document.getElementById('caja-name').textContent = para + '.';
  else document.getElementById('caja-name').textContent = 'esto es para ti.';

  var gd = gls.map(function (g) { return parseFloat(g.style.getPropertyValue('--d')) || 0; });

  // measured on the page with the camera leaned in: the open box spans 1.37 W above its centre, DOWN W below it and
  // HALF W either side (ears included). Scrolling, the top of the lid may leave the screen (the top bar steps aside and
  // «Buenos días» on the lid stays in view), so only UP of it counts; the static page keeps all of it under the title.
  // A phone is too narrow for the ears: there the lid and the ears may leave the screen so the breakfast fills it.
  var UP = .98, UPS = 1.4, DOWN = .52, HALF = .8;
  var base = { rx: -36, ry: -16, cy: 600, dcy: 0, zoom: 1, cx0: 0, cx1: 0, rxD: -52, ryD: -9, zD: 1, cyD: 600, cxD: 0 };
  var still = reduce || !G || !ST;
  var bar = stage.querySelector('.hero__top');
  function size() {
    if (still) stage.style.height = '';
    var w = stage.clientWidth, h = stage.clientHeight;
    var phone = w < 768;
    var hb = head.offsetTop + head.offsetHeight;
    var tb = bar.offsetTop + bar.offsetHeight;
    // measured on the page: closed, the box projects about .94 W tall (.88 on a phone, seen less from above) and
    // 1.22 W wide; open with its ears out it is 1.38 W wide, 1.24 W above its centre and .46 W below (.4 on a phone)
    var top = hb + (phone ? 22 : 26), bottom = h - (phone ? 84 : 96);
    var W = Math.min((w - (phone ? 16 : 48)) / 1.38, (bottom - top) / (phone ? .88 : .94), phone ? 320 : (w < 1024 ? w * .52 : w * .36), 560);
    W = Math.max(W, 200);
    var cy = (top + bottom) / 2 - W * (phone ? .024 : .047);
    var up = 1.24, down = phone ? .4 : .46, room = h - 8 - (tb + 8);
    var zoom = Math.min(1, room / ((up + down) * W));
    var Y = tb + 8 + up * W * zoom + Math.max(0, (room - (up + down) * W * zoom) / 2);
    // leaning in: the box takes what the panel leaves. The panel sits at the foot of the screen on a phone and on a
    // tablet held upright, at the right elsewhere
    var low = phone || (w <= 1100 && h > w);
    // (seen from the phone's lower camera the lid takes about 1.15 W above the centre)
    var up2 = still ? (phone ? 1.15 : UPS) : (phone ? .72 : UP), half = phone ? .6 : HALF, a;
    // the static page (no motion wanted) shows the box open and leaned into, under the title: the stage grows to hold
    // the title, the box at .9 of its size and the panel (beside it, or under it)
    if (still) {
      var need = Math.ceil(hb + 18 + (up2 + DOWN) * W * .95 + 24 + (low ? inside.offsetHeight + 30 : 0));
      if (need > h) { stage.style.height = need + 'px'; h = need; }
      if (!low) { inside.style.top = (hb + 34) + 'px'; inside.style.translate = '0 0'; }
    }
    // (the panel's top is worked out, not read: the page may not have laid out the new height yet)
    if (low) a = { l: 8, r: w - 8, t: still ? hb + 30 : tb + 10, b: h - parseFloat(getComputedStyle(inside).bottom) - inside.offsetHeight - 14 };
    else a = { l: 24, r: inside.offsetLeft - Math.max(24, w * .03), t: still ? hb + 18 : tb + 12, b: h - 20 };
    var zD = Math.min((a.b - a.t) / ((up2 + DOWN) * W), (a.r - a.l) / (2 * half * W), 1.7);
    base = { rx: phone ? -34 : -36, ry: phone ? -12 : -16, cy: cy, dcy: Y - cy, zoom: zoom,
      // the turned box reads a little left of centre when closed and right of it when open: nudge it back
      cx0: W * (phone ? .028 : .04), cx1: W * (phone ? -.014 : -.06),
      rxD: phone ? -50 : -52, ryD: phone ? -6 : -9, zD: zD,
      // with the panel below, the box sits right on it (its front is .48 W below the centre there) and the lid takes the rest
      cyD: low ? a.b - .48 * W * zD : a.t + up2 * W * zD + Math.max(0, (a.b - a.t - (up2 + DOWN) * W * zD) / 2),
      cxD: (a.l + a.r) / 2 - w / 2 };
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
  function mix(a, b, t) { return a + (b - a) * t; }

  // the title gives way as the lid comes up. It follows the real scroll, not the smoothed one, so it is back the
  // moment the page is at the top again; on the static page it stays.
  function title(p) {
    var hf = still ? 0 : seg(p, .03, .16);
    head.style.opacity = hf ? (1 - hf).toFixed(3) : '';
    head.style.transform = hf ? 'translateY(' + (-36 * hf).toFixed(1) + 'px)' : '';
    head.style.visibility = hf > .99 ? 'hidden' : '';
  }

  function render(p) {
    var s = stage.style;
    var flap = eio(seg(p, 0, .12));
    var open = eio(seg(p, .07, .36));
    var ears = eio(seg(p, .2, .42));
    var card = eout(seg(p, .36, .52));
    var dive = eio(seg(p, .46, .8));
    var panel = eout(seg(p, .66, .82));
    s.setProperty('--flap', flap.toFixed(4));
    s.setProperty('--ears', ears.toFixed(4));
    s.setProperty('--open', open.toFixed(4));
    s.setProperty('--card', card.toFixed(4));
    s.setProperty('--dive', dive.toFixed(4));
    s.setProperty('--panel', panel.toFixed(4));
    s.setProperty('--rx', mix(base.rx + 8 * open, base.rxD, dive).toFixed(2) + 'deg');
    s.setProperty('--ry', mix(base.ry + 10 * open, base.ryD, dive).toFixed(2) + 'deg');
    s.setProperty('--zoom', mix(1 + (base.zoom - 1) * open, base.zD, dive).toFixed(4));
    s.setProperty('--cy', mix(base.cy + base.dcy * open, base.cyD, dive).toFixed(1) + 'px');
    s.setProperty('--cx', mix(mix(base.cx0, base.cx1, open), base.cxD, dive).toFixed(1) + 'px');
    gls.forEach(function (g, i) { g.style.setProperty('--t', eout(seg(p, .24 + gd[i], .6 + gd[i] * .8)).toFixed(4)); });
    inside.style.visibility = panel > .01 ? 'visible' : 'hidden';
    // the logo and the WhatsApp link step aside while the camera leans over the lid (the green button stays)
    var bf = still ? 0 : seg(dive, .05, .4);
    bar.style.opacity = bf ? (1 - bf).toFixed(3) : '';
    bar.style.visibility = bf > .99 ? 'hidden' : '';
    stage.classList.toggle('is-closed', p < .005);
    if (cue) cue.tabIndex = p > .1 ? -1 : 0;
  }

  size();
  if (still) {
    track.classList.add('is-static');
    render(1);
    if (cue) cue.hidden = true;
    // sized again once the fonts are in (the title's height moves everything under it)
    var again = function () { size(); render(1); };
    window.addEventListener('resize', again);
    window.addEventListener('load', again);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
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

  // the cue opens it for you, all the way in
  if (cue) cue.addEventListener('click', function () {
    var trg = tw.scrollTrigger;
    window.scrollTo({ top: trg.start + (trg.end - trg.start) * .88, behavior: 'smooth' });
  });
})();
