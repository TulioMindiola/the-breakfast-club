/* The Breakfast Club · «Escribe su tarjeta»: pick the breakfast, the occasion, the balloon tone and the message,
   see the pink card fill in, and send the order to their WhatsApp in the order their catalogue asks for. */
(function () {
  'use strict';
  var WA = '573202487663';
  var HELIO = 8000;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var data = $('#productos');
  var form = $('#form');
  if (!data || !form) return;
  var P = JSON.parse(data.textContent);
  var byKey = {};
  P.forEach(function (p) { byKey[p.key] = p; });

  var OCAS = {
    cumple: { g: 'Feliz cumpleaños', n: 'Cumpleaños', mark: 'FELIZ CUMPLEAÑOS · BOGOTÁ ·' },
    aniversario: { g: 'Feliz aniversario', n: 'Aniversario', mark: 'FELIZ ANIVERSARIO · BOGOTÁ ·' },
    amor: { g: 'Buenos días', g0: 'Buenos días, amor', n: 'Amor', mark: 'CON AMOR · BOGOTÁ · CON AMOR ·' },
    mama: { g: 'Feliz día', g0: 'Feliz día, mamá', n: 'Día de la Madre', mark: 'FELIZ DÍA · BOGOTÁ · FELIZ DÍA ·' },
    papa: { g: 'Feliz día', g0: 'Feliz día, papá', n: 'Día del Padre', mark: 'FELIZ DÍA · BOGOTÁ · FELIZ DÍA ·' },
    amistad: { g: 'Feliz día', n: 'Amor y amistad', mark: 'AMOR Y AMISTAD · BOGOTÁ ·' },
    navidad: { g: 'Feliz Navidad', n: 'Navidad', mark: 'FELIZ NAVIDAD · BOGOTÁ · ' },
    porque: { g: 'Buenos días', n: 'Porque sí', mark: 'BOGOTÁ · TODOS LOS DÍAS ·' }
  };
  var TONES = { 'Oro rosa': '#eba4a3', 'Rosado': '#e58bae', 'Lila': '#b673da', 'Azul': '#3492fa', 'Dorada': '#d4a53c', 'Plateado': '#b9bdc7', 'Verde': '#4cae4f', 'Negro': '#2c2a30' };
  var DEF_MSG = 'Pensé en ti desde que me desperté. Disfruta cada bocado.';

  var params = new URLSearchParams(location.search);
  var st = {
    prod: 'class', oc: 'porque', tone: 'Oro rosa', helio: false, plato: 'Waffles',
    para: (params.get('para') || '').trim().slice(0, 28), de: '', msg: '', fecha: '', barrio: ''
  };

  var money = function (n) { return '$' + n.toLocaleString('es-CO').replace(/,/g, '.'); };

  /* select options from the catalogue data */
  var sel = $('#f-prod');
  P.forEach(function (p) {
    var o = document.createElement('option');
    o.value = p.key; o.textContent = p.n + ' · ' + money(p.p);
    sel.appendChild(o);
  });
  sel.value = st.prod;
  if (st.para) $('#f-para').value = st.para;

  /* the date can't be before today (Bogotá is the user's own clock here) */
  var now = new Date();
  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  $('#f-fecha').min = iso(now);

  function fechaTxt(v) {
    if (!v) return '';
    var d = new Date(v + 'T08:00:00');
    if (isNaN(d)) return '';
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var diff = Math.round((d - t) / 864e5);
    if (diff === 0) return 'hoy';
    if (diff === 1) return 'mañana';
    return d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  function short(v) {
    var f = fechaTxt(v);
    if (!f) return 'Tú eliges';
    if (f === 'hoy' || f === 'mañana') return f.charAt(0).toUpperCase() + f.slice(1);
    var d = new Date(v + 'T08:00:00');
    return d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '').replace(/,/g, '').replace(/ de /g, ' ');
  }

  var card = $('#postal');
  var tImg = $('#t-img'), tStamp = $('#t-stamp');
  var lastImg = tImg.getAttribute('src');

  function render(changed) {
    var p = byKey[st.prod] || P[0];
    var oc = OCAS[st.oc];
    var name = st.para || 'Laura';
    var greet = st.para || !oc.g0 ? oc.g + ', ' + name : oc.g0;
    $('#t-greet').textContent = greet;
    $('#t-msg').textContent = st.msg || DEF_MSG;
    $('#t-para').textContent = name;
    $('#t-de').textContent = st.de || 'Andrés';
    $('#t-fecha').textContent = short(st.fecha);
    $('#t-mark').textContent = oc.mark;
    $('#t-name').textContent = p.n;
    $('#t-price').textContent = money(p.p);
    var total = p.p + (st.helio ? HELIO : 0);
    $('#t-total').textContent = money(total);
    card.style.setProperty('--tone', TONES[st.tone]);

    // plato fuerte only where the catalogue offers waffles or sándwich
    var seg = $('#f-plato');
    seg.hidden = !p.plato;
    var w = $('[data-plato="Waffles"]', seg);
    w.textContent = p.platoA || 'Waffles';
    w.setAttribute('data-plato', 'Waffles');

    if (p.img !== lastImg) {
      lastImg = p.img;
      if (reduce) { tImg.src = p.img; tStamp.src = p.img; }
      else {
        tImg.classList.add('swap');
        var pre = new Image();
        pre.onload = pre.onerror = function () { setTimeout(function () { tImg.src = p.img; tStamp.src = p.img; tImg.classList.remove('swap'); }, 170); };
        pre.src = p.img;
      }
      tImg.alt = p.n;
    }
    if (changed && !reduce) { card.classList.remove('bump'); void card.offsetWidth; card.classList.add('bump'); }
    $('#t-send').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(message(p, total));
  }

  function message(p, total) {
    var oc = OCAS[st.oc];
    var L = ['Hola, The Breakfast Club. Quiero agendar esta sorpresa:'];
    L.push('• Desayuno: ' + p.n + ' (' + money(p.p) + ')');
    if (p.plato) L.push('• Plato fuerte: ' + (st.plato === 'Waffles' && p.platoA ? p.platoA : st.plato));
    L.push('• Globo y cinta: ' + st.tone + (st.helio ? ', con globo de helio (+' + money(HELIO) + ')' : ''));
    L.push('• Para: ' + (st.para || '(nombre)') + ' · ' + oc.n);
    L.push('• De: ' + (st.de || '(mi nombre)'));
    var f = fechaTxt(st.fecha);
    L.push('• Fecha: ' + (f || '(por definir)'));
    L.push('• Barrio: ' + (st.barrio || '(por definir)'));
    L.push('• Mensaje para la tarjeta: "' + (st.msg || DEF_MSG) + '"');
    L.push('Total del regalo: ' + money(total) + '. ¿Me confirman el valor del envío para pagar?');
    return L.join('\n');
  }

  /* radio-like button groups */
  function group(selector, attr, key) {
    var btns = $$(selector);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
        st[key] = b.getAttribute(attr);
        render(true);
      });
      b.addEventListener('keydown', function (e) {
        var i = btns.indexOf(b), n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = btns[(i + 1) % btns.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = btns[(i - 1 + btns.length) % btns.length];
        if (n) { e.preventDefault(); n.focus(); n.click(); }
      });
    });
  }
  group('.chip', 'data-oc', 'oc');
  group('.tone', 'data-tone', 'tone');
  group('.seg__b', 'data-plato', 'plato');

  sel.addEventListener('change', function () { st.prod = sel.value; render(true); });
  $('#f-helio').addEventListener('change', function (e) { st.helio = e.target.checked; render(true); });
  [['#f-para', 'para'], ['#f-de', 'de'], ['#f-barrio', 'barrio']].forEach(function (pair) {
    $(pair[0]).addEventListener('input', function (e) { st[pair[1]] = e.target.value.trim(); render(false); });
  });
  $('#f-fecha').addEventListener('change', function (e) { st.fecha = e.target.value; render(false); });
  var left = $('#f-left');
  $('#f-msg').addEventListener('input', function (e) {
    st.msg = e.target.value.replace(/\s+/g, ' ').trim();
    left.textContent = 160 - e.target.value.length;
    render(false);
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  /* a row picked in the catalogue arrives here */
  window.addEventListener('tbc:pick', function (e) {
    if (!byKey[e.detail]) return;
    st.prod = e.detail; sel.value = e.detail; render(true);
  });

  render(false);
})();
