/* مصر — خريطة حيّة
   بيانات: OpenStreetMap / OpenFreeMap، OpenSky، USGS، Open-Meteo، RSS مصري وعربي */
'use strict';

var LIVE_URL = 'https://raw.githubusercontent.com/mzrtt367-ai/egypt-live-map/live-data/live.json';
var EGYPT_BOUNDS = [[24.5, 21.8], [37.0, 31.8]];

var CITIES = [
  { n: 'القاهرة', lat: 30.044, lon: 31.236 },
  { n: 'الجيزة', lat: 30.013, lon: 31.209 },
  { n: 'الإسكندرية', lat: 31.200, lon: 29.919 },
  { n: 'المنصورة', lat: 31.043, lon: 31.380 },
  { n: 'بورسعيد', lat: 31.265, lon: 32.302 },
  { n: 'الفيوم', lat: 29.308, lon: 30.842 },
  { n: 'أسيوط', lat: 27.181, lon: 31.183 },
  { n: 'الأقصر', lat: 25.687, lon: 32.640 },
  { n: 'أسوان', lat: 24.088, lon: 32.899 },
  { n: 'الغردقة', lat: 27.257, lon: 33.812 },
  { n: 'شرم الشيخ', lat: 27.915, lon: 34.330 },
  { n: 'مرسى مطروح', lat: 31.354, lon: 27.237 }
];

var WMO = {
  0: 'صحو', 1: 'صحو إلى حد ما', 2: 'غيوم متفرقة', 3: 'غائم',
  45: 'شبورة', 48: 'شبورة متجمدة',
  51: 'رذاذ خفيف', 53: 'رذاذ', 55: 'رذاذ كثيف',
  56: 'رذاذ متجمد خفيف', 57: 'رذاذ متجمد',
  61: 'مطر خفيف', 63: 'مطر', 65: 'مطر غزير',
  66: 'مطر متجمد خفيف', 67: 'مطر متجمد',
  71: 'ثلج خفيف', 73: 'ثلج', 75: 'ثلج كثيف', 77: 'حبيبات ثلج',
  80: 'زخات مطر خفيفة', 81: 'زخات مطر', 82: 'زخات مطر غزيرة',
  85: 'زخات ثلج', 86: 'زخات ثلج كثيفة',
  95: 'عاصفة رعدية', 96: 'عاصفة رعدية مع برَد', 99: 'عاصفة رعدية شديدة'
};

var state = {
  live: null,
  liveAt: null,
  weatherLoaded: false,
  cities: [],
  quakes: [],
  active: { gov: true, b3d: true, sat: false, flights: false, quakes: false, weather: false, news: false },
  panel: null
};

var map, popup;
var marker = null;

/* ---------- helpers ---------- */
function el(id) { return document.getElementById(id); }

function fmtTime(iso) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit'
    }).format(new Date(iso));
  } catch (e) { return '—'; }
}

function fmtAgo(iso) {
  if (!iso) return '';
  var m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (isNaN(m)) return '';
  if (m < 1) return 'الآن';
  if (m < 60) return 'من ' + m + ' دقيقة';
  var h = Math.round(m / 60);
  if (h < 24) return 'من ' + h + ' ساعة';
  return 'من ' + Math.round(h / 24) + ' يوم';
}

function aqiInfo(a) {
  if (a == null) return { c: '#64748b', t: '—', bg: 'rgba(100,116,139,.18)' };
  if (a <= 50) return { c: '#22c55e', t: 'كويس', bg: 'rgba(34,197,94,.18)' };
  if (a <= 100) return { c: '#eab308', t: 'مقبول', bg: 'rgba(234,179,8,.18)' };
  if (a <= 150) return { c: '#f97316', t: 'وحش لحساسين', bg: 'rgba(249,115,22,.18)' };
  if (a <= 200) return { c: '#ef4444', t: 'غير صحي', bg: 'rgba(239,68,68,.18)' };
  return { c: '#a855f7', t: 'خطير', bg: 'rgba(168,85,247,.18)' };
}

function setStatus(txt) { el('status').textContent = txt; }

/* ---------- map ---------- */
function initMap() {
  if (window.maplibregl && maplibregl.setRTLTextPlugin) {
    maplibregl.setRTLTextPlugin(
      'https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.2.3/mapbox-gl-rtl-text.js', true);
  }
  map = new maplibregl.Map({
    container: 'map',
    style: 'https://tiles.openfreemap.org/styles/liberty',
    center: [29.9, 26.6],
    zoom: 5.3,
    maxZoom: 18,
    minZoom: 4,
    attributionControl: false,
    dragRotate: false
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-left');
  map.addControl(new maplibregl.AttributionControl({
    compact: true,
    customAttribution: 'بيانات الخريطة © OpenStreetMap (ODbL) · OpenFreeMap · طيران OpenSky · زلازل USGS · طقس Open-Meteo'
  }), 'bottom-right');
  popup = new maplibregl.Popup({ closeButton: true, maxWidth: '280px', offset: 10 });

  map.on('load', onStyleLoad);
  map.on('error', function (e) {
    if (e && e.error && /style|sprite|glyph/i.test(String(e.error.message || ''))) {
      setStatus('في مشكلة في تحميل الخريطة — جرّب تحديث الصفحة.');
    }
  });
}

function onStyleLoad() {
  addArabicLabels();
  addSatellite();
  addGovernorates();
  addBorder();
  addFlightLayer();
  addQuakeLayer();
  applyAll();
  setStatus('الخريطة جاهزة — دوس على محافظة تشوف بياناتها.');
  var narrow = window.innerWidth < 720;
  map.fitBounds(EGYPT_BOUNDS, {
    padding: narrow ? { top: 70, bottom: 110, left: 4, right: 4 } : { top: 60, bottom: 90, left: 20, right: 20 },
    duration: 0
  });
  if (narrow) map.setZoom(Math.min(map.getZoom() + 0.35, 7));
  // سيب حقوق المصادر مقفولة على الموبايل
  setTimeout(function () {
    Array.prototype.forEach.call(document.querySelectorAll('.maplibregl-ctrl-attrib'), function (n) {
      n.classList.remove('maplibregl-compact-show');
      n.removeAttribute('open');
    });
  }, 400);
  loadLive();
  loadQuakes();
}

/* أسماء الأماكن بالعربي */
function addArabicLabels() {
  var layers = map.getStyle().layers || [];
  for (var i = 0; i < layers.length; i++) {
    var L = layers[i];
    if (L.type !== 'symbol') continue;
    var tf = L.layout && L.layout['text-field'];
    if (!tf) continue;
    var s = JSON.stringify(tf);
    if (s.indexOf('name') === -1) continue;
    try {
      map.setLayoutProperty(L.id, 'text-field', ['coalesce', ['get', 'name:ar'], ['get', 'name'], ['get', 'name:latin'], ['get', 'name:en']]);
    } catch (e) { /* تجاهل */ }
  }
}

/* صور فضائية اختيارية (بتتحمّل بس لما تفتحها) */
function addSatellite() {
  map.addSource('sat', {
    type: 'raster',
    tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
    tileSize: 256,
    maxzoom: 18,
    attribution: 'صور: Esri, Maxar, Earthstar Geographics'
  });
  var layers = map.getStyle().layers || [];
  var before = null;
  for (var i = 0; i < layers.length; i++) {
    if (/^building/.test(layers[i].id) || /^road_/.test(layers[i].id)) { before = layers[i].id; break; }
  }
  map.addLayer({
    id: 'sat-layer', type: 'raster', source: 'sat',
    layout: { visibility: 'none' }, paint: { 'raster-opacity': 1 }
  }, before || undefined);
}

/* المحافظات */
function addGovernorates() {
  map.addSource('govs', { type: 'geojson', data: 'data/governorates.geojson', promoteId: 'iso' });

  map.addLayer({
    id: 'gov-fill', type: 'fill', source: 'govs',
    paint: {
      'fill-color': '#0ea5a4',
      'fill-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 0.26, 0.09]
    }
  });
  map.addLayer({
    id: 'gov-line', type: 'line', source: 'govs',
    paint: { 'line-color': 'rgba(45,212,191,.85)', 'line-width': 1.1, 'line-dasharray': [2, 1.4] }
  });
  map.addLayer({
    id: 'gov-label', type: 'symbol', source: 'govs', minzoom: 5,
    layout: {
      'text-field': ['get', 'name_ar'],
      'text-font': ['Noto Sans Regular'],
      'text-size': ['interpolate', ['linear'], ['zoom'], 5, 11, 8, 14, 11, 16],
      'text-letter-spacing': 0,
      'text-max-width': 8,
      'text-allow-overlap': false
    },
    paint: {
      'text-color': '#e8f6f5',
      'text-halo-color': 'rgba(3,20,24,.85)',
      'text-halo-width': 1.4
    }
  });

  var hovered = null;
  map.on('mousemove', 'gov-fill', function (e) {
    if (!e.features.length) return;
    map.getCanvas().style.cursor = 'pointer';
    if (hovered !== null) map.setFeatureState({ source: 'govs', id: hovered }, { hover: false });
    hovered = e.features[0].id;
    map.setFeatureState({ source: 'govs', id: hovered }, { hover: true });
  });
  map.on('mouseleave', 'gov-fill', function () {
    map.getCanvas().style.cursor = '';
    if (hovered !== null) map.setFeatureState({ source: 'govs', id: hovered }, { hover: false });
    hovered = null;
  });
  map.on('click', 'gov-fill', function (e) {
    var f = e.features[0];
    var p = f.properties || {};
    var label = p.label;
    if (typeof label === 'string') { try { label = JSON.parse(label); } catch (err) { label = null; } }
    showGovPopup(e.lngLat, p.name_ar || '', label);
  });
}

function addBorder() {
  map.addSource('border', { type: 'geojson', data: 'data/egypt-border.geojson' });
  map.addLayer({
    id: 'border-line', type: 'line', source: 'border',
    paint: { 'line-color': '#f59e0b', 'line-width': 2.4, 'line-opacity': 0.9 }
  });
  map.addLayer({
    id: 'border-glow', type: 'line', source: 'border',
    paint: { 'line-color': '#f59e0b', 'line-width': 8, 'line-opacity': 0.12, 'line-blur': 6 }
  });
}

/* الطيران */
function addFlightLayer() {
  map.addSource('flights', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({
    id: 'flight-dot', type: 'circle', source: 'flights',
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 3, 8, 5.5, 12, 8],
      'circle-color': ['interpolate', ['linear'], ['get', 'alt'],
        0, '#94a3b8', 2000, '#22d3ee', 7000, '#3b82f6', 11000, '#a855f7'],
      'circle-stroke-color': 'rgba(6,11,20,.85)',
      'circle-stroke-width': 1
    }
  });
  map.on('click', 'flight-dot', function (e) {
    var p = e.features[0].properties;
    popup.setLngLat(e.lngLat).setHTML(
      '<h3>' + (p.callsign || 'رحلة') + '</h3>' +
      '<div class="row"><span>الارتفاع</span><b>' + (p.alt ? Math.round(p.alt) + ' م' : '—') + '</b></div>' +
      '<div class="row"><span>السرعة</span><b>' + (p.vel ? Math.round(p.vel * 3.6) + ' كم/س' : '—') + '</b></div>' +
      '<div class="row"><span>الدولة</span><b>' + (p.country || '—') + '</b></div>'
    ).addTo(map);
  });
  map.on('mouseenter', 'flight-dot', function () { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'flight-dot', function () { map.getCanvas().style.cursor = ''; });
}

/* الزلازل */
function addQuakeLayer() {
  map.addSource('quakes', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({
    id: 'quake-circle', type: 'circle', source: 'quakes',
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['get', 'mag'], 2, 5, 4, 10, 6, 18],
      'circle-color': ['interpolate', ['linear'], ['get', 'mag'], 2, '#fbbf24', 4, '#f97316', 6, '#ef4444'],
      'circle-opacity': 0.45,
      'circle-stroke-color': '#fde68a',
      'circle-stroke-width': 1
    }
  });
  map.on('click', 'quake-circle', function (e) {
    var p = e.features[0].properties;
    popup.setLngLat(e.lngLat).setHTML(
      '<h3>زلزال ' + (p.mag ? 'قوة ' + p.mag : '') + '</h3>' +
      '<div class="row"><span>المكان</span><b>' + (p.place || '—') + '</b></div>' +
      '<div class="row"><span>العمق</span><b>' + (p.depth != null ? Math.round(p.depth) + ' كم' : '—') + '</b></div>' +
      '<div class="row"><span>الوقت</span><b>' + fmtTime(p.time) + '</b></div>'
    ).addTo(map);
  });
}

/* ---------- layers on/off ---------- */
function applyAll() {
  toggleLayer('gov', state.active.gov);
  toggleLayer('b3d', state.active.b3d);
  toggleLayer('sat', state.active.sat);
  toggleLayer('flights', state.active.flights);
  toggleLayer('quakes', state.active.quakes);
}

function setVis(ids, on) {
  ids.forEach(function (id) {
    if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
  });
}

function toggleLayer(key, on) {
  if (!map) return;
  if (key === 'gov') setVis(['gov-fill', 'gov-line', 'gov-label', 'border-line', 'border-glow'], on);
  if (key === 'sat') setVis(['sat-layer'], on);
  if (key === 'flights') setVis(['flight-dot'], on);
  if (key === 'quakes') setVis(['quake-circle'], on);
  if (key === 'b3d') {
    var ids = ['building-3d'];
    var layers = map.getStyle().layers || [];
    for (var i = 0; i < layers.length; i++) {
      if (/^building/.test(layers[i].id) && layers[i].id !== 'building-3d') ids.push(layers[i].id);
    }
    setVis(ids, on);
    if (on) {
      setVis(['building-3d'], true);
      ids.forEach(function (id) {
        if (map.getLayer(id) && map.getLayer(id).type === 'fill' && id !== 'building-3d') {
          setVis([id], true);
        }
      });
    }
  }
}

/* ---------- popup للمحافظة ---------- */
function showGovPopup(lngLat, nameAr, label) {
  popup.setLngLat(lngLat).setHTML(
    '<h3>' + nameAr + '</h3>' +
    '<div id="govpop" class="row"><span>بيانات الطقس…</span><b>…</b></div>'
  ).addTo(map);
  var lon = label ? label[0] : lngLat.lng;
  var lat = label ? label[1] : lngLat.lat;
  fetchWeatherOne(lat, lon).then(function (w) {
    var box = document.getElementById('govpop');
    if (!box || !w) return;
    var a = aqiInfo(w.aqi);
    box.parentNode.innerHTML =
      '<div class="row"><span>الحرارة</span><b>' + Math.round(w.temp) + '°</b></div>' +
      '<div class="row"><span>الحالة</span><b>' + (WMO[w.code] || '—') + '</b></div>' +
      '<div class="row"><span>جودة الهوا</span><b style="color:' + a.c + '">' + (w.aqi != null ? w.aqi + ' · ' + a.t : '—') + '</b></div>' +
      '<div class="row"><span>رياح</span><b>' + Math.round(w.wind) + ' كم/س</b></div>';
  });
}

function fetchWeatherOne(lat, lon) {
  var u1 = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
    '&current=temperature_2m,weather_code,wind_speed_10m&timezone=Africa%2FCairo';
  var u2 = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + lat + '&longitude=' + lon +
    '&current=us_aqi&timezone=Africa%2FCairo';
  return Promise.all([
    fetch(u1).then(function (r) { return r.json(); }).catch(function () { return null; }),
    fetch(u2).then(function (r) { return r.json(); }).catch(function () { return null; })
  ]).then(function (res) {
    var f = res[0], a = res[1];
    if (!f || !f.current) return null;
    return {
      temp: f.current.temperature_2m,
      code: f.current.weather_code,
      wind: f.current.wind_speed_10m,
      aqi: a && a.current ? a.current.us_aqi : null
    };
  });
}

/* ---------- الطقس (لوحة) ---------- */
function loadWeather() {
  if (state.weatherLoaded) { renderWeather(); return; }
  var lats = CITIES.map(function (c) { return c.lat; }).join(',');
  var lons = CITIES.map(function (c) { return c.lon; }).join(',');
  var u1 = 'https://api.open-meteo.com/v1/forecast?latitude=' + lats + '&longitude=' + lons +
    '&current=temperature_2m,weather_code,wind_speed_10m&timezone=Africa%2FCairo';
  var u2 = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + lats + '&longitude=' + lons +
    '&current=us_aqi&timezone=Africa%2FCairo';
  el('panel-body').innerHTML = '<p class="hint">بيجيب الطقس دلوقتي…</p>';
  Promise.all([
    fetch(u1).then(function (r) { return r.json(); }).catch(function () { return null; }),
    fetch(u2).then(function (r) { return r.json(); }).catch(function () { return null; })
  ]).then(function (res) {
    var f = res[0], a = res[1];
    var fArr = f ? (Array.isArray(f) ? f : [f]) : [];
    var aArr = a ? (Array.isArray(a) ? a : [a]) : [];
    state.cities = CITIES.map(function (c, i) {
      var cur = fArr[i] && fArr[i].current ? fArr[i].current : null;
      var aq = aArr[i] && aArr[i].current ? aArr[i].current.us_aqi : null;
      return {
        n: c.n, lat: c.lat, lon: c.lon,
        temp: cur ? cur.temperature_2m : null,
        code: cur ? cur.weather_code : null,
        wind: cur ? cur.wind_speed_10m : null,
        aqi: aq
      };
    });
    state.weatherLoaded = true;
    renderWeather();
  });
}

function renderWeather() {
  var html = '<p class="hint">الطقس وجودة الهوا دلوقتي في أهم المدن. دوس على مدينة تروحلها على الخريطة.</p>';
  state.cities.forEach(function (c, i) {
    var a = aqiInfo(c.aqi);
    html += '<div class="city" data-i="' + i + '">' +
      '<div class="n">' + c.n + '<div class="d">' + (WMO[c.code] || '—') + '</div></div>' +
      '<div class="val">' + (c.temp != null ? Math.round(c.temp) + '°' : '—') + '</div>' +
      '<span class="aqi" style="color:' + a.c + ';background:' + a.bg + '">' +
      (c.aqi != null ? 'هوا ' + c.aqi : 'هوا —') + '</span></div>';
  });
  el('panel-body').innerHTML = html;
  Array.prototype.forEach.call(el('panel-body').querySelectorAll('.city'), function (node) {
    node.addEventListener('click', function () {
      var c = state.cities[+node.dataset.i];
      map.flyTo({ center: [c.lon, c.lat], zoom: 11.5, duration: 1400 });
    });
  });
}

/* ---------- زلازل ---------- */
function loadQuakes() {
  var url = 'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson' +
    '&minlatitude=20&maxlatitude=34&minlongitude=22&maxlongitude=38' +
    '&starttime=' + new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10) +
    '&minmagnitude=1.5&orderby=time&limit=200';
  fetch(url).then(function (r) { return r.json(); }).then(function (d) {
    state.quakes = (d.features || []).map(function (f) {
      return {
        mag: f.properties.mag, place: f.properties.place,
        time: new Date(f.properties.time).toISOString(),
        depth: f.geometry.coordinates[2],
        lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1]
      };
    });
    var fc = {
      type: 'FeatureCollection',
      features: state.quakes.map(function (q) {
        return {
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [q.lon, q.lat] },
          properties: { mag: q.mag, place: q.place, time: q.time, depth: q.depth }
        };
      })
    };
    if (map.getSource('quakes')) map.getSource('quakes').setData(fc);
    if (state.panel === 'quakes') renderQuakes();
  }).catch(function () {
    if (state.panel === 'quakes') el('panel-body').innerHTML = '<p class="hint">مش قادر أجيب بيانات الزلازل دلوقتي.</p>';
  });
}

function renderQuakes() {
  if (!state.quakes.length) {
    el('panel-body').innerHTML = '<p class="hint">مفيش زلازل مسجّلة فوق 1.5 في المنطقة آخر 60 يوم.</p>';
    return;
  }
  var html = '<p class="hint">زلازل في مصر والمنطقة (نصف قطر حوالي 1000 كم) آخر 60 يوم — المصدر USGS.</p>';
  state.quakes.slice(0, 40).forEach(function (q) {
    html += '<div class="item"><div class="val">' + (q.mag != null ? q.mag.toFixed(1) : '—') + '</div>' +
      '<div class="t"><span>' + (q.place || '—') + '</span>' +
      '<div class="meta">' + fmtTime(q.time) + ' · عمق ' + Math.round(q.depth || 0) + ' كم</div></div></div>';
  });
  el('panel-body').innerHTML = html;
}

/* ---------- الطيران والأخبار (live.json) ---------- */
function loadLive() {
  var url = LIVE_URL + '?t=' + Math.floor(Date.now() / 60000);
  fetch(url, { cache: 'no-store' }).then(function (r) {
    if (!r.ok) throw new Error('http ' + r.status);
    return r.json();
  }).then(function (d) {
    state.live = d;
    state.liveAt = d.generated_at || null;
    var flights = (d.flights || []).map(function (f) {
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [f.lon, f.lat] },
        properties: { callsign: f.c, alt: f.alt, vel: f.vel, country: f.country, gnd: f.gnd }
      };
    });
    if (map.getSource('flights')) map.getSource('flights').setData({ type: 'FeatureCollection', features: flights });
    updateStatus();
    if (state.panel === 'flights') renderFlights();
    if (state.panel === 'news') renderNews();
  }).catch(function () {
    setStatus('الطبقات الحيّة (طيران/أخبار) مش متاحة دلوقتي — الخريطة والطقس والزلازل شغالين.');
    if (state.panel === 'flights' || state.panel === 'news') {
      el('panel-body').innerHTML = '<p class="hint">مش قادر أجيب البيانات الحيّة دلوقتي. جرّب تحديث الصفحة بعد شوية.</p>';
    }
  });
}

function updateStatus() {
  if (state.liveAt) {
    setStatus('آخر تحديث: ' + fmtTime(state.liveAt) + ' · ' + fmtAgo(state.liveAt));
  }
}

function renderFlights() {
  var n = state.live && state.live.flights ? state.live.flights.length : 0;
  var html = '<p class="hint">طيارات فوق مصر دلوقتي حسب بيانات OpenSky. دوس على أي نقطة على الخريطة تشوف الرحلة.</p>' +
    '<div class="item"><div class="val">' + n + '</div><div class="t"><span>رحلة مرصودة</span>' +
    '<div class="meta">آخر تحديث ' + fmtAgo(state.liveAt) + '</div></div></div>' +
    '<p class="hint" style="margin-top:12px">لون النقطة بيعبّر عن الارتفاع: رمادي قريب من الأرض، أزرق في الجو، بنفسجي عالي.</p>' +
    '<p class="hint">التحديث كل 10 دقايق تقريبًا، مش لحظة بلحظة.</p>';
  el('panel-body').innerHTML = html;
}

function renderNews() {
  var news = (state.live && state.live.news) || [];
  if (!news.length) {
    el('panel-body').innerHTML = '<p class="hint">مفيش أخبار متاحة دلوقتي.</p>';
    return;
  }
  var html = '<p class="hint">آخر أخبار مصر والمنطقة من مواقع مصرية وعربية.</p>';
  news.forEach(function (n) {
    html += '<div class="item"><div class="t">' +
      '<a href="' + n.u + '" target="_blank" rel="noopener">' + n.t + '</a>' +
      '<div class="meta">' + (n.s || '') + ' · ' + fmtAgo(n.d) + '</div></div></div>';
  });
  el('panel-body').innerHTML = html;
}

/* ---------- اللوحة ---------- */
var TITLES = {
  flights: 'طيران فوق مصر',
  quakes: 'الزلازل',
  weather: 'الطقس وجودة الهوا',
  news: 'أخبار'
};

function openPanel(key) {
  state.panel = key;
  el('panel').hidden = false;
  el('panel-title').textContent = TITLES[key] || '';
  if (key === 'flights') renderFlights();
  if (key === 'quakes') renderQuakes();
  if (key === 'news') renderNews();
  if (key === 'weather') loadWeather();
}

function closePanel() {
  state.panel = null;
  el('panel').hidden = true;
}

/* ---------- البحث ---------- */
var searchTimer = null;
function initSearch() {
  var q = el('q'), box = el('results');
  q.addEventListener('input', function () {
    clearTimeout(searchTimer);
    var v = q.value.trim();
    if (v.length < 3) { box.hidden = true; box.innerHTML = ''; return; }
    searchTimer = setTimeout(function () { doSearch(v); }, 500);
  });
  document.addEventListener('click', function (e) {
    if (!box.contains(e.target) && e.target !== q) box.hidden = true;
  });
}

function doSearch(v) {
  var box = el('results');
  var url = 'https://nominatim.openstreetmap.org/search?format=json&limit=8&accept-language=ar&countrycodes=eg&q=' + encodeURIComponent(v);
  box.hidden = false;
  box.innerHTML = '<li class="empty">بيدوّر…</li>';
  fetch(url, { headers: { 'Accept': 'application/json' } })
    .then(function (r) { return r.json(); })
    .then(function (rows) {
      if (!rows.length) { box.innerHTML = '<li class="empty">مفيش نتايج</li>'; return; }
      box.innerHTML = rows.map(function (r, i) {
        return '<li data-i="' + i + '">' + (r.name || r.display_name.split(',')[0]) +
          '<small>' + r.display_name + '</small></li>';
      }).join('');
      Array.prototype.forEach.call(box.querySelectorAll('li[data-i]'), function (li) {
        li.addEventListener('click', function () {
          var r = rows[+li.dataset.i];
          var lat = +r.lat, lon = +r.lon;
          map.flyTo({ center: [lon, lat], zoom: 14.5, duration: 1600 });
          if (marker) marker.remove();
          marker = new maplibregl.Marker({ color: '#f59e0b' }).setLngLat([lon, lat]).addTo(map);
          box.hidden = true;
        });
      });
    })
    .catch(function () { box.innerHTML = '<li class="empty">البحث مش شغال دلوقتي</li>'; });
}

/* ---------- الشرائح ---------- */
function initChips() {
  Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.dataset.layer;
      if (key === 'weather' || key === 'news' || key === 'flights' || key === 'quakes') {
        var on = !btn.classList.contains('active');
        btn.classList.toggle('active', on);
        state.active[key] = on;
        if (key === 'flights' || key === 'quakes') toggleLayer(key, on);
        if (on) openPanel(key); else if (state.panel === key) closePanel();
        return;
      }
      var nowOn = !btn.classList.contains('active');
      btn.classList.toggle('active', nowOn);
      state.active[key] = nowOn;
      toggleLayer(key, nowOn);
    });
  });
  el('panel-close').addEventListener('click', closePanel);
}

/* ---------- تشغيل ---------- */
initMap();
initChips();
initSearch();
setInterval(loadLive, 5 * 60 * 1000);
setInterval(updateStatus, 60 * 1000);
