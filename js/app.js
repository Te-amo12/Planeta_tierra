(function () {
  'use strict';
  var C = window.CONFIG, A = C.from, B = C.to;
  var $ = function (id) { return document.getElementById(id); };
  var RAD = Math.PI / 180;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEX = 'https://cdn.jsdelivr.net/npm/three-globe@2.41.4/example/img/';

  if (typeof Globe !== 'function') {
    $('loader').innerHTML = '<p>No se pudo cargar el globo. Revisa tu conexión a internet.</p>';
    return;
  }

  /* ---------- textos ---------- */
  $('title').textContent = C.title;
  $('subtitle').textContent = C.subtitle;
  $('nA').textContent = A.name;
  $('nB').textContent = B.name;
  $('msgTitle').textContent = C.arrivalTitle;
  $('msgText').textContent = C.arrivalMessage;
  $('msgSign').textContent = C.signature;

  /* ---------- geometría ---------- */
  function vec(lat, lng) {
    var la = lat * RAD, lo = lng * RAD;
    return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
  }
  var va = vec(A.lat, A.lng), vb = vec(B.lat, B.lng);
  var omega = Math.acos(Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  var km = Math.round(omega * 6371);
  var ARC_ALT = 0.16;

  function pointAt(t) {
    var s = Math.sin(omega), k1 = Math.sin((1 - t) * omega) / s, k2 = Math.sin(t * omega) / s;
    var x = k1 * va[0] + k2 * vb[0], y = k1 * va[1] + k2 * vb[1], z = k1 * va[2] + k2 * vb[2];
    return { lat: Math.asin(z) / RAD, lng: Math.atan2(y, x) / RAD, alt: ARC_ALT * Math.sin(Math.PI * t) };
  }
  var route = [];
  for (var i = 0; i <= 90; i++) { var p = pointAt(i / 90); route.push([p.lat, p.lng, p.alt]); }

  var hoursF = km / 850 + 0.5;
  var h = Math.floor(hoursF), m = Math.round((hoursF - h) * 60);
  if (m === 60) { h++; m = 0; }
  $('km').textContent = km.toLocaleString('es') + ' km';
  $('hrs').textContent = '≈ ' + h + ' h ' + (m < 10 ? '0' : '') + m + ' min';

  /* ---------- elementos HTML sobre el globo ---------- */
  function pin(c) {
    var el = document.createElement('div');
    el.className = 'pin';
    el.innerHTML = '<span class="h">💗</span><span class="l"></span>';
    el.lastChild.textContent = c.name;
    el.addEventListener('click', function () { focusOn(c, c.name, c.note); });
    return { lat: c.lat, lng: c.lng, alt: 0.01, el: el };
  }
  var plane = { lat: A.lat, lng: A.lng, alt: 0, el: document.createElement('div') };
  plane.el.className = 'plane';
  plane.el.textContent = '✈️';
  plane.el.style.display = 'none';
  var baseEls = [pin(A), pin(B), plane];
  var trail = [];
  function allEls() { return baseEls.concat(trail); }

  /* ---------- globo ---------- */
  var dreams = (C.dreams || []).filter(function (d) { return d && typeof d.lat === 'number'; });

  var globe = Globe({ rendererConfig: { antialias: true, powerPreference: 'high-performance' } })($('globe'))
    .globeImageUrl(TEX + 'earth-blue-marble.jpg')
    .bumpImageUrl(TEX + 'earth-topology.png')
    .backgroundImageUrl(TEX + 'night-sky.png')
    .atmosphereColor('#ff7ea3')
    .atmosphereAltitude(0.18)
    .pathsData([route])
    .pathPoints(function (d) { return d; })
    .pathPointLat(function (p) { return p[0]; })
    .pathPointLng(function (p) { return p[1]; })
    .pathPointAlt(function (p) { return p[2]; })
    .pathColor(function () { return ['rgba(255,126,163,.25)', 'rgba(255,217,138,.95)']; })
    .pathStroke(1.2)
    .pathDashLength(0.22)
    .pathDashGap(0.1)
    .pathDashAnimateTime(reduce ? 0 : 3500)
    .pathTransitionDuration(0)
    .ringsData([A, B])
    .ringColor(function () { return function (t) { return 'rgba(255,126,163,' + (1 - t) + ')'; }; })
    .ringMaxRadius(4)
    .ringPropagationSpeed(1.4)
    .ringRepeatPeriod(reduce ? 0 : 1800)
    .pointsData(dreams)
    .pointLat('lat').pointLng('lng')
    .pointColor(function () { return '#ffd98a'; })
    .pointRadius(0.45)
    .pointAltitude(0.03)
    .pointLabel(function (d) { return '<div style="padding:4px 8px;border-radius:8px;background:rgba(16,12,32,.85);color:#ffd98a">✨ ' + escapeHtml(d.name) + '</div>'; })
    .onPointClick(function (d) { focusOn(d, '✨ ' + d.name, d.note); })
    .polygonsData([])
    .polygonGeoJsonGeometry(function (d) { return d.geometry; })
    .polygonCapColor(function () { return 'rgba(4,6,28,0.55)'; })
    .polygonSideColor(function () { return 'rgba(0,0,0,0)'; })
    .polygonStrokeColor(function () { return null; })
    .polygonAltitude(0.003)
    .polygonsTransitionDuration(0)
    .htmlElementsData(allEls())
    .htmlLat('lat').htmlLng('lng')
    .htmlAltitude(function (d) { return d.alt; })
    .htmlElement(function (d) { return d.el; })
    .htmlTransitionDuration(0);

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  globe.renderer().setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  var controls = globe.controls();
  controls.autoRotate = !reduce;
  controls.autoRotateSpeed = 0.45;
  controls.enableDamping = true;
  controls.minDistance = 130;
  controls.maxDistance = 520;

  var mid = pointAt(0.5);
  function homeView(ms) { globe.pointOfView({ lat: mid.lat + 6, lng: mid.lng, altitude: 2.6 }, ms); }
  globe.pointOfView({ lat: mid.lat, lng: mid.lng, altitude: 6 }, 0);   // entrada cinematográfica desde el espacio

  function resize() { globe.width(window.innerWidth).height(window.innerHeight); }
  resize();
  window.addEventListener('resize', resize);

  /* ---------- aviso al tocar un punto ---------- */
  var toastTimer = 0, flying = false;
  function focusOn(c, title, note) {
    if (flying) return;
    controls.autoRotate = false;
    globe.pointOfView({ lat: c.lat, lng: c.lng, altitude: 1.35 }, 1200);
    var t = $('toast');
    t.innerHTML = '<b></b><span></span>';
    t.firstChild.textContent = title;
    t.lastChild.textContent = note || '';
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.hidden = true;
      if (!flying && $('msg').hidden) { controls.autoRotate = !reduce; homeView(1600); }
    }, 4500);
  }

  /* ---------- día y noche ---------- */
  function updateNight() {
    var now = new Date();
    var utcH = now.getUTCHours() + now.getUTCMinutes() / 60;
    var doy = Math.floor((now - Date.UTC(now.getUTCFullYear(), 0, 0)) / 864e5);
    var dec = 23.44 * Math.sin(2 * Math.PI * (doy - 81) / 365);
    if (Math.abs(dec) < 0.3) dec = 0.3;
    var sunLng = -15 * (utcH - 12), pts = [];
    for (var lon = -180; lon <= 180; lon += 3) {
      var H = (lon - sunLng) * RAD;
      pts.push([lon, Math.atan(-Math.cos(H) / Math.tan(dec * RAD)) / RAD]);
    }
    var pole = dec > 0 ? -90 : 90;
    var ring = [[-180, pole]].concat(pts, [[180, pole], [-180, pole]]);
    globe.polygonsData([{ geometry: { type: 'Polygon', coordinates: [ring] } }]);
  }

  /* ---------- relojes ---------- */
  function clocks() {
    [[A, 'tA', 'icA'], [B, 'tB', 'icB']].forEach(function (x) {
      var d = new Date();
      try {
        $(x[1]).textContent = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: x[0].tz }).format(d);
        var hh = parseInt(new Intl.DateTimeFormat('en', { hour: 'numeric', hour12: false, timeZone: x[0].tz }).format(d), 10) % 24;
        $(x[2]).textContent = (hh >= 6 && hh < 19) ? '☀️' : '🌙';
      } catch (e) {}
    });
  }
  clocks(); updateNight();
  setInterval(clocks, 1000);
  setInterval(updateNight, 60000);

  /* ---------- vuelo ---------- */
  var caps = (C.captions || []).slice().sort(function (a, b) { return a.t - b.t; });
  var lastCap = -1;
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function setCaption(t) {
    var idx = -1;
    for (var i = 0; i < caps.length; i++) if (caps[i].t <= t) idx = i;
    if (idx !== lastCap && idx >= 0) {
      lastCap = idx;
      var c = $('caption');
      c.textContent = caps[idx].text;
      c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
    }
  }

  function addTrail(p) {
    var el = document.createElement('div');
    el.className = 'trail';
    el.textContent = '💗';
    var o = { lat: p.lat, lng: p.lng, alt: p.alt, el: el, born: performance.now() };
    trail.push(o);
    if (trail.length > 26) trail.shift();
  }

  function fly() {
    if (flying) return;
    flying = true;
    clearTimeout(toastTimer); $('toast').hidden = true;
    $('go').disabled = true;
    $('msg').hidden = true;
    controls.autoRotate = false;
    lastCap = -1; trail.length = 0;
    plane.el.style.display = '';
    plane.lat = A.lat; plane.lng = A.lng; plane.alt = 0;
    $('flight').hidden = false;
    $('prog').style.width = '0%';
    $('left').textContent = 'Faltan ' + km.toLocaleString('es') + ' km';
    setCaption(0);
    globe.htmlElementsData(allEls());
    globe.pointOfView({ lat: A.lat, lng: A.lng, altitude: 1.6 }, 1500);

    setTimeout(function () {
      var t0 = performance.now(), dur = reduce ? 2000 : 11000, lastTrail = 0;
      (function step(now) {
        var t = Math.min((now - t0) / dur, 1), e = ease(t), p = pointAt(e);
        plane.lat = p.lat; plane.lng = p.lng; plane.alt = p.alt;
        if (!reduce && now - lastTrail > 150 && t < 1) { addTrail(p); lastTrail = now; }
        var cut = now - 2700;
        while (trail.length && trail[0].born < cut) trail.shift();
        globe.htmlElementsData(allEls());
        globe.pointOfView({ lat: p.lat, lng: p.lng, altitude: 1.6 + 0.9 * Math.sin(Math.PI * e) }, 0);
        $('prog').style.width = (e * 100).toFixed(1) + '%';
        $('left').textContent = 'Faltan ' + Math.max(0, Math.round(km * (1 - e))).toLocaleString('es') + ' km';
        setCaption(e);
        if (t < 1) { requestAnimationFrame(step); } else { arrive(); }
      })(performance.now());
    }, 1600);
  }

  function arrive() {
    trail.length = 0;
    globe.htmlElementsData(allEls());
    $('left').textContent = '¡Llegamos!';
    globe.pointOfView({ lat: B.lat, lng: B.lng, altitude: 1.4 }, 1400);
    setTimeout(function () {
      plane.el.style.display = 'none';
      globe.htmlElementsData(allEls());
      $('flight').hidden = true;
      $('msg').hidden = false;
      $('again').focus();
      confetti();
      if (navigator.vibrate) { try { navigator.vibrate([60, 40, 60]); } catch (e) {} }
      flying = false;
      $('go').disabled = false;
      $('go').textContent = 'Volver a enviar el vuelo ✈️';
    }, 1500);
  }

  function confetti() {
    if (reduce) return;
    var box = $('confetti'), icons = ['💗', '💖', '✨', '🌹', '💕'];
    for (var i = 0; i < 34; i++) {
      var s = document.createElement('span');
      s.textContent = icons[i % icons.length];
      s.style.left = Math.random() * 100 + '%';
      s.style.fontSize = (14 + Math.random() * 20) + 'px';
      s.style.animationDuration = (3 + Math.random() * 3) + 's';
      s.style.animationDelay = (Math.random() * 1.2) + 's';
      box.appendChild(s);
    }
    setTimeout(function () { box.innerHTML = ''; }, 7000);
  }

  $('go').addEventListener('click', fly);
  $('again').addEventListener('click', function () {
    $('msg').hidden = true;
    controls.autoRotate = !reduce;
    homeView(1600);
  });

  /* ---------- rendimiento: pausar si la pestaña está oculta ---------- */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { globe.pauseAnimation(); } else { globe.resumeAnimation(); }
  });

  /* ---------- fin de la carga ---------- */
  var done = false;
  function start() {
    if (done) return; done = true;
    $('loader').classList.add('done');
    homeView(reduce ? 0 : 3200);   // viaje de la cámara desde el espacio hasta la ruta
  }
  globe.onGlobeReady(start);
  setTimeout(start, 7000);
})();
