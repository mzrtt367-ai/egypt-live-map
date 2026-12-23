/* عين مصر — كرة أرضية ثلاثية الأبعاد لمصر (Cesium)
   بيانات: OpenStreetMap، Natural Earth، Esri، OpenSky، USGS، Open-Meteo، RSS */
'use strict';

var LIVE_URL = 'https://raw.githubusercontent.com/mzrtt367-ai/egypt-live-map/live-data/live.json';
var EGYPT = { lon: 29.9, lat: 26.6, height: 1750000 };
var BASE = /\/globe\/?$/.test(location.pathname) ? '../' : '';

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
  45: 'شبورة', 48: 'شبورة متجمدة', 51: 'رذاذ خفيف', 53: 'رذاذ', 55: 'رذاذ كثيف',
  61: 'مطر خفيف', 63: 'مطر', 65: 'مطر غزير', 80: 'زخات مطر', 81: 'زخات مطر', 82: 'زخات غزيرة',
  95: 'عاصفة رعدية', 96: 'عاصفة رعدية مع برَد', 99: 'عاصفة رعدية شديدة'
};

var PLANE_SVG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAAGYktHRAAAAAAAAPlDu38AAAAJcEhZcwAAAGAAAABgAPBrQs8AAANuSURBVHja7ZrNbw1RGMafVxVVHxEqIYhYSLBAibZXEXIXbOz8C/4F/gS2djYWLCTddiNpU5FUwqI78ZEGiQpC2tRnUe3P4hxaYy5z587M6f14kklu5uOd53nOe849854jtdBCCy0EArAD2B6Sw7LAHpT80TIgFJYvAQMIzCEMgE5g1h9rQvEI2QWOyGXgckmHm9GAUoXfTWNAX4XfjQ/AgEkWMAWE/kcq1IC9/I09IbiEcr2U8FzDGtCX8FxjAngU0wUehuZVlPiNwHyMAfPApqL5hOgCJUkWc94k9TaDAX0przWMAaWU13KB1R4iOYB2SdOSVle4ZUbSejObLYpT0Rlw4B/iJalD0v4iCRVtQJIUL7QbNL0BhQKY4P94GZpnHsJ7gKEE4n9hFDgemncWwvcBAxVmfkkwBHSH1pFG+E7gKvAjpfDoFHkA2B1aVxLh27zw2QyERzHnjdgVWmec8E3AJWAmB+FRfPMmbwmtW8Ba4ALwvgDhUXzypm8IIbzTC58KIDyKD96IdUUIXwGcB16FVh2Dd7hGWZWH8GXAOeBpaJUJMIFrpNqX/XDl63PAk9CqUuC5N6ItrfgyMBZaRQZ4gGvEZJ/+QD9wJzTrHHAPKEf1WowBWS5Xf5N0X1KbpKNVPntX0pykHkkrsyJkZn9ozvpzeE7SmKTLks5K2mxmJyTdSBHrun92g6Rjki5KGpb0PUvCtY6U85IeSxr15IbMbDrmvtcpYr+WJDOb8fFHJV0GOuWKp2VJ/XLL7O1FGvDMix2WNGJmk0nFpDEgCjP7vOj9wm2u6PWGlCUdVBWZnWQM+CX4rhdcdcECtxPsRZWPbU/5ri5vyFFvSPdindExIM6AZ5Ju+2PEzF5VSyImZrvcgJi0Co2klVlUh4Gtkk5JOinppJmF+ZrETVWT4m1RvIosilYzDqQZM1oGtAxY4ga8yeneujGg6TOg6Q1odYGc7m1IAxorA/z8/FoVj9z0U9j6B64c9TZFBWcKOB+afy3Cu3BLWbVisO6yoYZWr+9syLDV6y8bcmj1QrIhs21ykLiaPCNXXRqWNCjpqxbKWaclrU1EPFLZWeoGLK4j3jKzjxVidGihlFWWdChvAzJDJE2/4La3XAD21hBzF255awC3CvwbofXGkR0HrgBnfEtmHb/Dx74CjGcV9yd2juQDZHrBxgAAAABJRU5ErkJggg==';

var state = {
  live: null,
  liveAt: null,
  flights: [],
  quakes: [],
  active: { gov: true, b3d: true, flights: false, sat: false, quakes: false },
  panel: null,
  buildingsIndex: null,
  cityCache: {},
  buildingsCity: null,
  buildingsBusy: false,
  buildingsKey: null,
  rainLayer: null,
  rainFrames: [],
  rainIdx: 0,
  rainTimer: null,
  rainOn: false
};

var viewer, flightsDS, quakesDS, buildingsDS, govDS, borderDS, satLayer, baseLayer, s2Layer;

function el(id) { return document.getElementById(id); }
function setStatus(t) { el('status').textContent = t; }

function fmtTime(iso) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  } catch (e) { return '—'; }
}
function fmtAgo(iso) {
  if (!iso) return '';
  var m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (isNaN(m)) return '';
  if (m < 1) return 'الآن';
  if (m < 60) return 'من ' + m + ' دقيقة';
  return 'من ' + Math.round(m / 60) + ' ساعة';
}
function aqiInfo(a) {
  if (a == null) return { c: '#94a3b8', t: '—', bg: 'rgba(148,163,184,.15)' };
  if (a <= 50) return { c: '#22c55e', t: 'كويس', bg: 'rgba(34,197,94,.18)' };
  if (a <= 100) return { c: '#eab308', t: 'مقبول', bg: 'rgba(234,179,8,.18)' };
  if (a <= 150) return { c: '#f97316', t: 'وحش لحساسين', bg: 'rgba(249,115,22,.18)' };
  if (a <= 200) return { c: '#ef4444', t: 'غير صحي', bg: 'rgba(239,68,68,.18)' };
  return { c: '#a855f7', t: 'خطير', bg: 'rgba(168,85,247,.18)' };
}

/* ---------------- الكرة الأرضية ---------------- */
function initViewer() {
  viewer = new Cesium.Viewer('cesium', {
    baseLayer: false,
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    animation: false,
    timeline: false,
    fullscreenButton: false,
    infoBox: false,
    selectionIndicator: false,
    requestRenderMode: false,
    terrainProvider: new Cesium.EllipsoidTerrainProvider()
  });

  var scene = viewer.scene;
  scene.globe.baseColor = Cesium.Color.fromCssColorString('#0b1220');
  scene.globe.showGroundAtmosphere = true;
  scene.skyAtmosphere.show = true;
  scene.fog.enabled = true;
  scene.globe.enableLighting = false;
  viewer.cesiumWidget.creditContainer.style.display = 'none';

  // قاعدة خفيفة: Natural Earth من نفس الـ CDN (من غير أي مفتاح)
  Cesium.TileMapServiceImageryProvider.fromUrl(Cesium.buildModuleUrl('Assets/Textures/NaturalEarthII'))
    .then(function (p) {
      baseLayer = viewer.imageryLayers.addImageryProvider(p);
      setStatus('الكرة جاهزة — بنجيب الطبقات…');
    })
    .catch(function () { setStatus('الكرة جاهزة — الصور الأساسية مش متاحة.'); });

  viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(EGYPT.lon, EGYPT.lat, 14000000) });
  var center = Cesium.Cartesian3.fromDegrees(EGYPT.lon, EGYPT.lat, 0);
  viewer.camera.flyToBoundingSphere(new Cesium.BoundingSphere(center, 780000), {
    offset: new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-50), 2750000),
    duration: 3.2
  });

  flightsDS = new Cesium.CustomDataSource('flights');
  quakesDS = new Cesium.CustomDataSource('quakes');
  buildingsDS = new Cesium.CustomDataSource('buildings');
  viewer.dataSources.add(flightsDS);
  viewer.dataSources.add(quakesDS);
  viewer.dataSources.add(buildingsDS);
  flightsDS.show = false;
  quakesDS.show = false;

  viewer.camera.moveEnd.addEventListener(onCameraIdle);
  setTimeout(onCameraIdle, 4000);

  var handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
  handler.setInputAction(function (click) {
    var picked = viewer.scene.pick(click.position);
    if (picked && picked.id && picked.id.properties && picked.id.properties.name_ar) {
      var nameAr = picked.id.properties.name_ar.getValue();
      var lb = picked.id.properties.labelpt ? picked.id.properties.labelpt.getValue() : null;
      openGovInfo(nameAr, lb);
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
}

/* ---------------- المحافظات والحدود ---------------- */
function addGovernorates() {
  return Cesium.GeoJsonDataSource.load(BASE + 'data/governorates.geojson', {
    clampToGround: false,
    fill: Cesium.Color.fromCssColorString('#0ea5a4').withAlpha(0.14),
    stroke: Cesium.Color.fromCssColorString('#5eead4').withAlpha(0.9),
    strokeWidth: 2
  }).then(function (ds) {
    govDS = ds;
    var ents = ds.entities.values;
    var list = [];
    for (var i = 0; i < ents.length; i++) {
      var e = ents[i];
      var p = e.properties || {};
      var nameAr = p.name_ar ? p.name_ar.getValue() : '';
      var lbl = p.label ? p.label.getValue() : null;
      if (typeof lbl === 'string') { try { lbl = JSON.parse(lbl); } catch (err) { lbl = null; } }
      if (!lbl || !nameAr) continue;
      var area = 0;
      try {
        var hh = e.polygon.hierarchy.getValue(Cesium.JulianDate.now());
        var ps = hh.positions || [];
        var cs = [];
        for (var q = 0; q < ps.length; q++) cs.push(Cesium.Cartographic.fromCartesian(ps[q]));
        var acc = 0;
        for (var q2 = 0; q2 < cs.length; q2++) {
          var j2 = (q2 + 1) % cs.length;
          acc += cs[q2].longitude * cs[j2].latitude - cs[j2].longitude * cs[q2].latitude;
        }
        area = Math.abs(acc / 2);
      } catch (err2) { area = 0; }
      list.push({ e: e, nameAr: nameAr, lbl: lbl, area: area });
    }
    list.sort(function (a, b) { return b.area - a.area; });
    for (var kk = 0; kk < list.length; kk++) {
      var e = list[kk].e, nameAr = list[kk].nameAr, lbl = list[kk].lbl;
      var maxD = kk < 8 ? 4200000 : (kk < 16 ? 1900000 : 950000);
      var fontPx = kk < 8 ? 13 : 12;
      e.position = Cesium.Cartesian3.fromDegrees(lbl[0], lbl[1], 0);
      e.label = {
        text: nameAr,
        font: '600 ' + fontPx + 'px "Segoe UI", Tahoma, sans-serif',
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.fromCssColorString('#04211f'),
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        pixelOffset: new Cesium.Cartesian2(0, 0),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, maxD),
        scaleByDistance: new Cesium.NearFarScalar(3.0e5, 1.05, 3.4e6, 0.6),
        showBackground: true,
        backgroundColor: Cesium.Color.fromCssColorString('#04211f').withAlpha(0.55),
        backgroundPadding: new Cesium.Cartesian2(6, 3)
      };
      e.properties.labelpt = new Cesium.ConstantProperty(lbl);
    }
    viewer.dataSources.add(ds);
    return ds;
  });

  Cesium.GeoJsonDataSource.load(BASE + 'data/egypt-border.geojson', {
    clampToGround: false,
    fill: Cesium.Color.TRANSPARENT,
    stroke: Cesium.Color.fromCssColorString('#f59e0b'),
    strokeWidth: 4
  }).then(function (ds) {
    borderDS = ds;
    viewer.dataSources.add(ds);
  });
}

/* ---------------- المباني المجسّمة (ملف لكل مدينة) ---------------- */
function loadBuildingsIndex() {
  if (state.buildingsIndex) return Promise.resolve(state.buildingsIndex);
  setStatus('بيحمّل قايمة المدن…');
  return fetch(BASE + 'data/buildings/index.json').then(function (r) { return r.json(); }).then(function (d) {
    state.buildingsIndex = d;
    return d;
  });
}

function cityBuildings(city) {
  if (state.cityCache[city.slug]) return Promise.resolve(state.cityCache[city.slug]);
  setStatus('بيحمّل مباني ' + city.name + '… (' + city.count + ' مبنى)');
  return fetch(BASE + city.file).then(function (r) { return r.json(); }).then(function (d) {
    state.cityCache[city.slug] = d;
    return d;
  });
}

function onCameraIdle() {
  if (!viewer) return;
  var hh0 = viewer.camera.positionCartographic.height;
  if (state.rainLayer) state.rainLayer.show = hh0 > 28000;
  if (typeof walk !== 'undefined' && walk.on) return;
  if (!state.active.b3d) return;
  var h = hh0;
  if (h > 9000) {
    if (state.buildingsCity) {
      buildingsDS.entities.removeAll();
      state.buildingsCity = null;
      state.buildingsKey = null;
    }
    return;
  }
  loadBuildingsIndex().then(function (d) {
    var rect = viewer.camera.computeViewRectangle(viewer.scene.globe.ellipsoid);
    if (!rect) return;
    var west = Cesium.Math.toDegrees(rect.west), east = Cesium.Math.toDegrees(rect.east);
    var south = Cesium.Math.toDegrees(rect.south), north = Cesium.Math.toDegrees(rect.north);
    var best = null, bestOverlap = 0;
    d.cities.forEach(function (c) {
      var b = c.bbox;
      var ow = Math.max(0, Math.min(east, b[3]) - Math.max(west, b[1]));
      var oh = Math.max(0, Math.min(north, b[2]) - Math.max(south, b[0]));
      var a = ow * oh;
      if (a > bestOverlap) { bestOverlap = a; best = c; }
    });
    if (!best || bestOverlap <= 0) {
      setStatus('مفيش مباني للمنطقة دي — المباني متاحة في ' + d.cities.length + ' مدينة');
      return;
    }
    var key = best.slug + '|' + west.toFixed(2) + ',' + south.toFixed(2) + ',' + east.toFixed(2) + ',' + north.toFixed(2);
    if (state.buildingsKey === key) return;
    state.buildingsKey = key;
    state.buildingsCity = best.slug;
    clearTimeout(state.bTimer);
    state.bTimer = setTimeout(function () {
      cityBuildings(best).then(function (data) { drawBuildings(best, data); });
    }, 300);
  });
}

function drawBuildings(city, data) {
  if (state.buildingsBusy) return;
  state.buildingsBusy = true;
  buildingsDS.entities.removeAll();
  var rect = viewer.camera.computeViewRectangle(viewer.scene.globe.ellipsoid);
  var west = rect ? Cesium.Math.toDegrees(rect.west) : city.bbox[1];
  var east = rect ? Cesium.Math.toDegrees(rect.east) : city.bbox[3];
  var south = rect ? Cesium.Math.toDegrees(rect.south) : city.bbox[0];
  var north = rect ? Cesium.Math.toDegrees(rect.north) : city.bbox[2];
  var shown = 0, limit = window.innerWidth < 720 ? 1600 : 3200;
  var base = Cesium.Color.fromCssColorString('#7dd3c0');
  var items = data.items;
  for (var i = 0; i < items.length && shown < limit; i++) {
    var it = items[i], ring = it[1];
    var lon0 = ring[0], lat0 = ring[1];
    if (lon0 < west - 0.005 || lon0 > east + 0.005 || lat0 < south - 0.005 || lat0 > north + 0.005) continue;
    var pos = [];
    for (var j = 0; j < ring.length; j += 2) pos.push(ring[j], ring[j + 1]);
    buildingsDS.entities.add({
      polygon: {
        hierarchy: Cesium.Cartesian3.fromDegreesArray(pos),
        height: 0,
        extrudedHeight: Math.max(3, it[0]),
        material: base.withAlpha(0.92),
        outline: true,
        outlineColor: Cesium.Color.fromCssColorString('#0f766e').withAlpha(0.5)
      }
    });
    shown++;
  }
  state.buildingsBusy = false;
  setStatus('مباني ' + city.name + ': ' + shown + ' مبنى مجسّم · شغّل «صور فضائية» تشوف المدينة تحتها');
}

/* ---------------- مطر الآن (NASA IMERG عبر GIBS) ---------------- */
var RAIN_T = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/IMERG_Precipitation_Rate_30min/default/{Time}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png';

function isoAt(hoursAgo) {
  var d = new Date(Date.now() - hoursAgo * 3600e3);
  var m = Math.floor(d.getUTCMinutes() / 30) * 30;
  var hh = ('0' + d.getUTCHours()).slice(-2);
  var mm = ('0' + m).slice(-2);
  return d.toISOString().slice(0, 11) + hh + ':' + mm + ':00Z';
}

function probeRainTime() {
  var cands = [4, 5, 6, 7, 8, 10, 12, 16, 20, 24];
  var i = 0;
  function next() {
    if (i >= cands.length) return Promise.reject(new Error('no rain data'));
    var t = isoAt(cands[i++]);
    var u = RAIN_T.replace('{Time}', t).replace('{z}', '4').replace('{y}', '6').replace('{x}', '9');
    return fetch(u).then(function (r) { return r.ok ? t : next(); }).catch(next);
  }
  return next();
}

function rainFrame(iso) {
  if (state.rainLayer) { viewer.imageryLayers.remove(state.rainLayer, true); state.rainLayer = null; }
  var p = new Cesium.UrlTemplateImageryProvider({
    url: RAIN_T.replace('{Time}', iso),
    maximumLevel: 6,
    credit: 'NASA IMERG / GIBS'
  });
  state.rainLayer = viewer.imageryLayers.addImageryProvider(p);
  state.rainLayer.alpha = 0.8;
  state.rainLayer.show = viewer.camera.positionCartographic.height > 28000;
}

function startRain() {
  setStatus('بيجيب آخر صور المطر…');
  probeRainTime().then(function (anchor) {
    var frames = [];
    for (var k = 11; k >= 0; k--) {
      frames.push(new Date(Date.parse(anchor) - k * 30 * 60 * 1000).toISOString().replace('.000Z', 'Z'));
    }
    state.rainFrames = frames;
    state.rainIdx = frames.length - 1;
    state.rainOn = true;
    rainFrame(frames[state.rainIdx]);
    openPanel('rain');
    clearInterval(state.rainTimer);
    state.rainTimer = setInterval(function () {
      state.rainIdx = (state.rainIdx + 1) % state.rainFrames.length;
      rainFrame(state.rainFrames[state.rainIdx]);
      updateRainStatus();
    }, 900);
    updateRainStatus();
  }).catch(function () {
    setStatus('بيانات المطر مش متاحة دلوقتي — جرّب تاني بعد شوية');
  });
}

function updateRainStatus() {
  var iso = state.rainFrames[state.rainIdx];
  if (!iso) return;
  var d = new Date(iso);
  var txt = new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }).format(d);
  var lagH = Math.round((Date.now() - d.getTime()) / 3600e3);
  setStatus('مطر ' + txt + ' بتوقيت القاهرة · تقدير أقمار صناعية (متأخر ~' + lagH + ' ساعة)');
  if (state.panel === 'rain') renderRain();
}

function stopRain() {
  clearInterval(state.rainTimer);
  state.rainTimer = null;
  state.rainOn = false;
  if (state.rainLayer) { viewer.imageryLayers.remove(state.rainLayer, true); state.rainLayer = null; }
}

function renderRain() {
  var iso = state.rainFrames[state.rainIdx] || '';
  var d = iso ? new Date(iso) : null;
  var txt = d ? new Intl.DateTimeFormat('ar-EG', {
    timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short'
  }).format(d) : '—';
  el('panel-body').innerHTML =
    '<p class="hint">طبقة المطر: تقدير من الأقمار الصناعية (NASA IMERG) كل نص ساعة، بتتحرك على الكرة زي الرادار.</p>' +
    '<div class="item"><div class="t"><span>وقت الصورة</span><div class="meta">بتوقيت القاهرة</div></div><div class="val">' + txt + '</div></div>' +
    '<div class="item"><div class="t"><span>اللوب</span><div class="meta">' + state.rainFrames.length + ' صورة · آخر 6 ساعات</div></div><div class="val">' + (state.rainTimer ? 'شغال' : 'واقف') + '</div></div>' +
    '<p class="hint">مصر مفيش عندها رادار مطري مفتوح، فده أقرب مصدر حقيقي مجاني: تقدير من الأقمار، وبيتأخر حوالي 6-8 ساعات.</p>';
}

/* ---------------- الطيران ---------------- */
function planePosition(f, timeMs) {
  var dt = (timeMs - f.t0) / 1000;
  var d = f.vel * dt;
  var hd = f.hdg * Math.PI / 180;
  var lat = f.lat + (d * Math.cos(hd)) / 111320;
  var lon = f.lon + (d * Math.sin(hd)) / (111320 * Math.cos(f.lat * Math.PI / 180));
  return Cesium.Cartesian3.fromDegrees(lon, lat, Math.max(200, f.alt));
}

function loadFlights() {
  var url = LIVE_URL + '?t=' + Math.floor(Date.now() / 60000);
  setStatus('بيحمّل الطيران والأخبار…');
  fetch(url, { cache: 'no-store' }).then(function (r) {
    if (!r.ok) throw new Error('http ' + r.status);
    return r.json();
  }).then(function (d) {
    state.live = d;
    state.liveAt = d.generated_at;
    var t0 = Date.parse(d.generated_at) || Date.now();
    state.flights = (d.flights || []).filter(function (f) { return !f.gnd; }).map(function (f) {
      return { c: f.c, lat: f.lat, lon: f.lon, alt: f.alt || 10000, vel: f.vel || 200, hdg: f.hdg || 0, country: f.country, t0: t0 };
    });
    buildFlightEntities();
    setStatus('آخر تحديث: ' + fmtTime(state.liveAt) + ' · ' + state.flights.length + ' رحلة · ' + fmtAgo(state.liveAt));
    if (state.panel === 'flights') renderFlights();
    if (state.panel === 'news') renderNews();
  }).catch(function () {
    setStatus('الطيران والأخبار مش متاحين دلوقتي — باقي الطبقات شغالة.');
    if (state.panel === 'flights' || state.panel === 'news') {
      el('panel-body').innerHTML = '<p class="hint">مش قادر أجيب البيانات الحيّة دلوقتي.</p>';
    }
  });
}

function buildFlightEntities() {
  flightsDS.entities.removeAll();
  state.flights.forEach(function (f) {
    var color = f.alt > 10000 ? '#a855f7' : (f.alt > 5000 ? '#3b82f6' : '#22d3ee');
    flightsDS.entities.add({
      position: new Cesium.CallbackProperty(function (time) {
        return planePosition(f, Date.now());
      }, false),
      billboard: {
        image: PLANE_SVG,
        width: 26,
        height: 26,
        color: Cesium.Color.fromCssColorString(color),
        alignedAxis: Cesium.Cartesian3.ZERO,
        rotation: new Cesium.CallbackProperty(function () {
          return -Cesium.Math.toRadians(f.hdg);
        }, false),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        scaleByDistance: new Cesium.NearFarScalar(2.0e5, 1.5, 6.0e6, 0.6)
      },
      label: {
        text: f.c,
        font: '11px "Segoe UI", Tahoma, sans-serif',
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.fromCssColorString('#04121f'),
        outlineWidth: 2,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, -18),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 900000),
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      },
      polyline: {
        positions: new Cesium.CallbackProperty(function () {
          var now = Date.now();
          return [planePosition(f, now), planePosition(f, now + 90000)];
        }, false),
        width: 1.4,
        material: Cesium.Color.fromCssColorString(color).withAlpha(0.55)
      },
      description: '<b>' + f.c + '</b><br>الارتفاع ' + Math.round(f.alt) + ' م<br>السرعة ' + Math.round(f.vel * 3.6) + ' كم/س<br>' + (f.country || '')
    });
  });
}

/* ---------------- الزلازل ---------------- */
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
    quakesDS.entities.removeAll();
    state.quakes.forEach(function (q) {
      var c = q.mag >= 5 ? '#ef4444' : (q.mag >= 4 ? '#f97316' : '#fbbf24');
      quakesDS.entities.add({
        position: Cesium.Cartesian3.fromDegrees(q.lon, q.lat, 0),
        point: {
          pixelSize: Math.max(6, (q.mag || 1) * 4),
          color: Cesium.Color.fromCssColorString(c).withAlpha(0.75),
          outlineColor: Cesium.Color.WHITE.withAlpha(0.6),
          outlineWidth: 1,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        },
        description: 'زلزال ' + (q.mag || '') + '<br>' + (q.place || '') + '<br>' + fmtTime(q.time)
      });
    });
    if (state.panel === 'quakes') renderQuakes();
  }).catch(function () {});
}

/* ---------------- الطقس ---------------- */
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
    return { temp: f.current.temperature_2m, code: f.current.weather_code, wind: f.current.wind_speed_10m,
      aqi: a && a.current ? a.current.us_aqi : null };
  });
}

function openGovInfo(nameAr, label) {
  state.panel = 'gov';
  el('panel').hidden = false;
  el('panel-title').textContent = nameAr || 'محافظة';
  el('panel-body').innerHTML = '<p class="hint">بيجيب الطقس…</p>';
  var lon = label ? label[0] : EGYPT.lon, lat = label ? label[1] : EGYPT.lat;
  fetchWeatherOne(lat, lon).then(function (w) {
    if (!w) { el('panel-body').innerHTML = '<p class="hint">مش قادر أجيب الطقس دلوقتي.</p>'; return; }
    var a = aqiInfo(w.aqi);
    el('panel-body').innerHTML =
      '<div class="item"><div class="t"><span>الحرارة</span><div class="meta">' + (WMO[w.code] || '—') + '</div></div><div class="val">' + Math.round(w.temp) + '°</div></div>' +
      '<div class="item"><div class="t"><span>جودة الهوا</span><div class="meta">مؤشر أمريكي</div></div><div class="val" style="color:' + a.c + '">' + (w.aqi != null ? w.aqi : '—') + '</div></div>' +
      '<div class="item"><div class="t"><span>الرياح</span></div><div class="val">' + Math.round(w.wind) + ' كم/س</div></div>' +
      '<p class="hint">المصدر: Open-Meteo. دوس على محافظة تانية تشوف بياناتها.</p>';
  });
}

function loadWeatherPanel() {
  el('panel-body').innerHTML = '<p class="hint">بيجيب الطقس…</p>';
  var lats = CITIES.map(function (c) { return c.lat; }).join(',');
  var lons = CITIES.map(function (c) { return c.lon; }).join(',');
  var u1 = 'https://api.open-meteo.com/v1/forecast?latitude=' + lats + '&longitude=' + lons +
    '&current=temperature_2m,weather_code,wind_speed_10m&timezone=Africa%2FCairo';
  var u2 = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + lats + '&longitude=' + lons +
    '&current=us_aqi&timezone=Africa%2FCairo';
  Promise.all([
    fetch(u1).then(function (r) { return r.json(); }).catch(function () { return null; }),
    fetch(u2).then(function (r) { return r.json(); }).catch(function () { return null; })
  ]).then(function (res) {
    var f = res[0], a = res[1];
    var fArr = f ? (Array.isArray(f) ? f : [f]) : [];
    var aArr = a ? (Array.isArray(a) ? a : [a]) : [];
    var html = '<p class="hint">الطقس وجودة الهوا دلوقتي. دوس على مدينة تروحلها.</p>';
    CITIES.forEach(function (c, i) {
      var cur = fArr[i] && fArr[i].current ? fArr[i].current : null;
      var aq = aArr[i] && aArr[i].current ? aArr[i].current.us_aqi : null;
      var ai = aqiInfo(aq);
      html += '<div class="city" data-lat="' + c.lat + '" data-lon="' + c.lon + '">' +
        '<div class="n">' + c.n + '<div class="d">' + (cur ? (WMO[cur.weather_code] || '—') : '—') + '</div></div>' +
        '<div class="val">' + (cur ? Math.round(cur.temperature_2m) + '°' : '—') + '</div>' +
        '<span class="aqi" style="color:' + ai.c + ';background:' + ai.bg + '">' + (aq != null ? 'هوا ' + aq : 'هوا —') + '</span></div>';
    });
    el('panel-body').innerHTML = html;
    Array.prototype.forEach.call(el('panel-body').querySelectorAll('.city'), function (n) {
      n.addEventListener('click', function () {
        flyTo(+n.dataset.lat, +n.dataset.lon, 6000);
      });
    });
  });
}

/* ---------------- الأخبار ---------------- */
function renderNews() {
  var news = (state.live && state.live.news) || [];
  if (!news.length) { el('panel-body').innerHTML = '<p class="hint">مفيش أخبار متاحة دلوقتي.</p>'; return; }
  var html = '<p class="hint">آخر أخبار مصر والمنطقة من مواقع مصرية وعربية.</p>';
  news.forEach(function (n) {
    html += '<div class="item"><div class="t"><a href="' + n.u + '" target="_blank" rel="noopener">' + n.t + '</a>' +
      '<div class="meta">' + (n.s || '') + ' · ' + fmtAgo(n.d) + '</div></div></div>';
  });
  el('panel-body').innerHTML = html;
}

function renderFlights() {
  var n = state.flights.length;
  el('panel-body').innerHTML =
    '<p class="hint">الطيارات بتتحرك على الكرة بين كل تحديث والتاني بحساب اتجاهها وسرعتها، مش نقط ثابتة.</p>' +
    '<div class="item"><div class="val">' + n + '</div><div class="t"><span>رحلة فوق مصر</span>' +
    '<div class="meta">آخر تحديث ' + fmtAgo(state.liveAt) + ' · OpenSky</div></div></div>' +
    '<p class="hint">الخط الرفيع قدام كل طيارة هو مسارها في الدقيقة ونص الجاية. اللون بيعبّر عن الارتفاع.</p>';
}

function renderQuakes() {
  if (!state.quakes.length) { el('panel-body').innerHTML = '<p class="hint">مفيش زلازل مسجّلة فوق 1.5 في المنطقة آخر 60 يوم.</p>'; return; }
  var html = '<p class="hint">زلازل في مصر والمنطقة آخر 60 يوم — USGS.</p>';
  state.quakes.slice(0, 40).forEach(function (q) {
    html += '<div class="item"><div class="val">' + (q.mag != null ? q.mag.toFixed(1) : '—') + '</div>' +
      '<div class="t"><span>' + (q.place || '—') + '</span><div class="meta">' + fmtTime(q.time) + ' · عمق ' + Math.round(q.depth || 0) + ' كم</div></div></div>';
  });
  el('panel-body').innerHTML = html;
}

/* ---------------- الطيران: تشغيل/إيقاف ---------------- */
function toggleFlights(on) {
  flightsDS.show = on;
  if (on) {
    if (!state.live) loadFlights();
    else setStatus('آخر تحديث: ' + fmtTime(state.liveAt) + ' · ' + state.flights.length + ' رحلة');
  }
}

function toggleSatellite(on) {
  if (on) {
    if (!satLayer) {
      setStatus('بيحمّل الصور الفضائية… (حجم أكبر، بياخد وقت على نت بطيء)');
      var p = new Cesium.UrlTemplateImageryProvider({
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        maximumLevel: 18,
        credit: 'Esri, Maxar, Earthstar Geographics'
      });
      satLayer = viewer.imageryLayers.addImageryProvider(p);
      setTimeout(function () { setStatus('الصور الفضائية شغالة — اسحب وقرّب على أي مدينة'); }, 2500);
    } else {
      satLayer.show = true;
      setStatus('الصور الفضائية شغالة');
    }
  } else if (satLayer) {
    satLayer.show = false;
    setStatus('رجعت للخريطة الخفيفة');
  }
}

/* ---------------- اللوحة والشرائح ---------------- */
var TITLES = { loc: 'أنا فين', flights: 'طيران فوق مصر', quakes: 'الزلازل', weather: 'الطقس وجودة الهوا', news: 'أخبار', rain: 'المطر الآن', tour: 'جولات في مصر' };

function openPanel(key) {
  state.panel = key;
  el('panel').hidden = false;
  el('panel-title').textContent = TITLES[key] || '';
  if (key === 'flights') renderFlights();
  if (key === 'quakes') renderQuakes();
  if (key === 'news') renderNews();
  if (key === 'weather') loadWeatherPanel();
  if (key === 'rain') renderRain();
  if (key === 'tour') renderTourList();
}
function closePanel() { state.panel = null; el('panel').hidden = true; }

function initChips() {
  Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.dataset.layer;
      if (key === 'loc') { locateMe(); return; }
      if (key === 'walk') { toggleWalk(); return; }
      if (key === 'tour') {
        if (tour.key) { stopTour(); }
        else { openPanel('tour'); }
        return;
      }
      var on = !btn.classList.contains('active');
      btn.classList.toggle('active', on);
      if (key === 'gov') { if (govDS) govDS.show = on; if (borderDS) borderDS.show = on; state.active.gov = on; return; }
      if (key === 'b3d') {
        state.active.b3d = on;
        buildingsDS.show = on;
        if (on) onCameraIdle(); else setStatus('المباني مقفولة');
        return;
      }
      if (key === 'sat') { state.active.sat = on; toggleSatellite(on); return; }
      if (key === 'rain') { if (on) startRain(); else { stopRain(); if (state.panel === 'rain') closePanel(); } return; }
      if (key === 'flights') { state.active.flights = on; toggleFlights(on); if (on) openPanel('flights'); else if (state.panel === 'flights') closePanel(); return; }
      if (key === 'quakes') { state.active.quakes = on; quakesDS.show = on; if (on) openPanel('quakes'); else if (state.panel === 'quakes') closePanel(); return; }
      if (key === 'weather') { if (on) openPanel('weather'); else if (state.panel === 'weather') closePanel(); return; }
      if (key === 'news') { if (on) openPanel('news'); else if (state.panel === 'news') closePanel(); return; }
    });
  });
  el('panel-close').addEventListener('click', closePanel);
}

/* ---------------- البحث ---------------- */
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
  box.hidden = false;
  box.innerHTML = '<li class="empty">بيدوّر…</li>';
  fetch('https://nominatim.openstreetmap.org/search?format=json&limit=8&accept-language=ar&countrycodes=eg&q=' + encodeURIComponent(v))
    .then(function (r) { return r.json(); })
    .then(function (rows) {
      if (!rows.length) { box.innerHTML = '<li class="empty">مفيش نتايج</li>'; return; }
      box.innerHTML = rows.map(function (r, i) {
        return '<li data-i="' + i + '">' + (r.name || r.display_name.split(',')[0]) + '<small>' + r.display_name + '</small></li>';
      }).join('');
      Array.prototype.forEach.call(box.querySelectorAll('li[data-i]'), function (li) {
        li.addEventListener('click', function () {
          var r = rows[+li.dataset.i];
          flyTo(+r.lat, +r.lon, 2500);
          box.hidden = true;
        });
      });
    })
    .catch(function () { box.innerHTML = '<li class="empty">البحث مش شغال دلوقتي</li>'; });
}

function flyTo(lat, lon, height) {
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(lon, lat, height),
    orientation: { heading: 0, pitch: Cesium.Math.toRadians(-55), roll: 0 },
    duration: 2.4
  });
}


/* ---------------- أنا فين (تحديد موقعي) ---------------- */
var locDS = null, myPos = null, locBusy = false;

function esc(t) {
  return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function ensureLocDS() {
  if (!locDS) { locDS = new Cesium.CustomDataSource('loc'); viewer.dataSources.add(locDS); }
  return locDS;
}

function drawMe(lat, lon, acc) {
  var ds = ensureLocDS();
  ds.entities.removeAll();
  ds.entities.add({
    position: Cesium.Cartesian3.fromDegrees(lon, lat),
    ellipse: {
      semiMajorAxis: acc, semiMinorAxis: acc,
      material: Cesium.Color.fromCssColorString('#14b8b6').withAlpha(0.20),
      outline: true, outlineColor: Cesium.Color.fromCssColorString('#14b8b6').withAlpha(0.9),
      height: 0
    },
    point: {
      pixelSize: 13, color: Cesium.Color.WHITE,
      outlineColor: Cesium.Color.fromCssColorString('#0b7f7e'), outlineWidth: 4,
      disableDepthTestDistance: Number.POSITIVE_INFINITY
    },
    label: {
      text: 'إنت هنا', font: '700 14px "Segoe UI",Tahoma,sans-serif', fillColor: Cesium.Color.WHITE,
      showBackground: true, backgroundColor: Cesium.Color.fromCssColorString('#0b7f7e').withAlpha(0.92),
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM, pixelOffset: new Cesium.Cartesian2(0, -18),
      disableDepthTestDistance: Number.POSITIVE_INFINITY
    }
  });
}

function locateMe() {
  if (locBusy) return;
  if (!navigator.geolocation) { setStatus('جهازك أو المتصفح مش بيدعم تحديد الموقع.'); return; }
  locBusy = true;
  var b = el('locate');
  if (b) b.classList.add('busy');
  setStatus('بحدد مكانك… لو المتصفح سألك، اضغط "السماح".');
  navigator.geolocation.getCurrentPosition(gotPos, locFail, {
    enableHighAccuracy: true, timeout: 15000, maximumAge: 30000
  });
}

function locFail(e) {
  locBusy = false;
  var b = el('locate');
  if (b) b.classList.remove('busy');
  var msg;
  if (e && e.code === 1) msg = 'إنت رفضت إذن الموقع. اضغط على علامة القفل جنب عنوان الموقع في المتصفح، اسمح بالموقع، وجرّب تاني.';
  else if (e && e.code === 2) msg = 'مش قادر أحدد مكانك دلوقتي — إشارة الموقع ضعيفة أو مقفولة. جرّب في مكان مفتوح أو بعد شوية.';
  else if (e && e.code === 3) msg = 'تحديد الموقع خد وقت أطول من اللازم. جرّب تاني.';
  else msg = 'حصلت مشكلة وأنا بحدد مكانك. جرّب تاني.';
  setStatus(msg);
  openLocPanel(null, msg);
}

function gotPos(p) {
  locBusy = false;
  var b = el('locate');
  if (b) { b.classList.remove('busy'); b.classList.add('active'); }
  var lat = p.coords.latitude, lon = p.coords.longitude;
  var acc = Math.max(8, Math.round(p.coords.accuracy || 30));
  myPos = { lat: lat, lon: lon, acc: acc };
  drawMe(lat, lon, acc);
  if (!state.active.sat) {
    state.active.sat = true;
    var sc = document.querySelector('.chip[data-layer="sat"]');
    if (sc) sc.classList.add('active');
    toggleSatellite(true);
  }
  var range = Math.max(700, Math.min(7000, acc * 5));
  viewer.camera.flyToBoundingSphere(new Cesium.BoundingSphere(Cesium.Cartesian3.fromDegrees(lon, lat, 0), 25), {
    offset: new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-62), range),
    duration: 3.0
  });
  setStatus('لقيتك — بدوّر على العنوان بالعربي…');
  openLocPanel({ lat: lat, lon: lon, acc: acc }, null);
  reverseGeocode(lat, lon);
}

function reverseGeocode(lat, lon) {
  var url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=ar&lat=' + lat + '&lon=' + lon;
  fetch(url, { headers: { 'Accept': 'application/json' } })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var a = (d && d.address) || {};
      var info = {
        lat: lat, lon: lon, acc: myPos ? myPos.acc : null,
        road: a.road || a.pedestrian || a.footway || a.residential || a.path || a.street || '',
        hood: a.neighbourhood || a.quarter || a.suburb || a.city_district || a.district || a.hamlet || '',
        city: a.city || a.town || a.village || a.municipality || a.county || '',
        gov: a.state || a.governorate || '',
        near: (d && d.display_name) ? d.display_name : ''
      };
      if (state.panel === 'loc') openLocPanel(info, null);
      setStatus('مكانك ظاهر على الخريطة');
    })
    .catch(function () {
      var info = { lat: lat, lon: lon, acc: myPos ? myPos.acc : null, fail: true };
      if (state.panel === 'loc') openLocPanel(info, null);
      setStatus('مكانك ظاهر على الخريطة — العنوان العربي مش متاح دلوقتي');
    });
}

function openLocPanel(info, err) {
  state.panel = 'loc';
  el('panel').hidden = false;
  el('panel-title').textContent = 'أنا فين';
  renderLoc(info, err);
}

function renderLoc(info, err) {
  var body = el('panel-body');
  if (err) { body.innerHTML = '<p class="hint">' + esc(err) + '</p>'; return; }
  var h = '';
  function row(k, v) {
    if (!v) return;
    h += '<div class="kv"><span>' + k + '</span><b>' + esc(v) + '</b></div>';
  }
  row('الشارع', info.road);
  row('الحي', info.hood);
  row('المدينة', info.city);
  row('المحافظة', info.gov);
  if (!info.road && !info.hood && !info.city) {
    h += '<p class="hint">' + (info.fail ? 'العنوان العربي مش متاح دلوقتي — جرّب تحدّد موقعك تاني.' : 'مفيش عنوان مفصّل هنا في بيانات الخريطة. إنت على الخريطة تحت العلامة.') + '</p>';
  }
  if (info.near && info.road) h += '<p class="hint">' + esc(info.near) + '</p>';
  h += '<div class="kv"><span>الدقة</span><b>± ' + Math.round(info.acc || 0) + ' متر</b></div>';
  h += '<div class="kv"><span>الإحداثيات</span><b>' + info.lat.toFixed(5) + ' , ' + info.lon.toFixed(5) + '</b></div>';
  h += '<div class="locbtns"><button class="btn-tour" id="loc-again" type="button">حدّد تاني</button>' +
       '<button class="btn-tour" id="loc-walk" type="button">امشي هنا</button></div>';
  body.innerHTML = h;
  var a = el('loc-again'); if (a) a.addEventListener('click', locateMe);
  var w = el('loc-walk'); if (w) w.addEventListener('click', function () { startWalk(info.lat, info.lon); });
}



/* ---------------- صور Sentinel-2 النضيفة (للمعالم والجولات) ---------------- */
function eoxOn(on) {
  if (on) {
    if (!s2Layer) {
      s2Layer = viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({
        url: 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg',
        maximumLevel: 16,
        credit: 'Sentinel-2 cloudless — EOX'
      }));
    }
    s2Layer.show = true;
    try { viewer.imageryLayers.raiseToTop(s2Layer); } catch (e) {}
  } else if (s2Layer) {
    s2Layer.show = false;
  }
}

/* ---------------- وضع المشي (مستوى الشارع) ---------------- */
var walk = {
  on: false, lon: 0, lat: 0, eye: 1.7, heading: 0, pitch: -0.06,
  keys: {}, raf: null, last: 0, bar: null, pad: null, speed: 8, drag: null, moved: true
};
var WALK_R = 6378137;
var walkBAnchor = { lat: 0, lon: 0 };

function toggleWalk() { if (walk.on) stopWalk(); else startWalk(); }

function currentTarget() {
  var w = viewer.canvas.clientWidth, h = viewer.canvas.clientHeight;
  var p = viewer.camera.pickEllipsoid(new Cesium.Cartesian2(w / 2, h / 2), Cesium.Ellipsoid.WGS84);
  if (p) {
    var cg = Cesium.Cartographic.fromCartesian(p);
    return { lon: Cesium.Math.toDegrees(cg.longitude), lat: Cesium.Math.toDegrees(cg.latitude) };
  }
  var pc = viewer.camera.positionCartographic;
  return { lon: Cesium.Math.toDegrees(pc.longitude), lat: Cesium.Math.toDegrees(pc.latitude) };
}

function walkApply() {
  var dest = Cesium.Cartesian3.fromDegrees(walk.lon, walk.lat, walk.eye);
  viewer.camera.setView({
    destination: dest,
    orientation: { heading: walk.heading, pitch: walk.pitch, roll: 0 }
  });
  walk.moved = false;
}

function walkStep(ts) {
  if (!walk.on) return;
  var dt = walk.last ? Math.min(0.1, (ts - walk.last) / 1000) : 0.016;
  walk.last = ts;
  var f = 0, r = 0;
  var k = walk.keys;
  if (k['w'] || k['arrowup']) f += 1;
  if (k['s'] || k['arrowdown']) f -= 1;
  if (k['a'] || k['arrowleft']) r -= 1;
  if (k['d'] || k['arrowright']) r += 1;
  if (f || r) {
    var sp = walk.speed * dt;
    var hl = walk.heading;
    var dNorth = (Math.cos(hl) * f + Math.cos(hl + Math.PI / 2) * r) * sp;
    var dEast = (Math.sin(hl) * f + Math.sin(hl + Math.PI / 2) * r) * sp;
    walk.lat += dNorth / WALK_R * 180 / Math.PI;
    var cosLat = Math.cos(walk.lat * Math.PI / 180) || 0.2;
    walk.lon += dEast / (WALK_R * cosLat) * 180 / Math.PI;
    walk.moved = true;
  }
  if (walk.moved) walkApply();
  if (Math.abs(walk.lat - walkBAnchor.lat) > 0.0014 || Math.abs(walk.lon - walkBAnchor.lon) > 0.0014) {
    walkBAnchor = { lat: walk.lat, lon: walk.lon };
    walkLoadBuildings(walk.lat, walk.lon);
    walkGround(walk.lat, walk.lon);
  }
  walk.raf = requestAnimationFrame(walkStep);
}

function walkUI(show) {
  if (show) {
    if (!walk.bar) {
      var bar = document.createElement('div');
      bar.className = 'walkbar';
      bar.innerHTML = '<span class="wb-t">وضع المشي — إنت واقف في الشارع</span>' +
        '<button class="wb-x" type="button">خروج</button>';
      document.body.appendChild(bar);
      bar.querySelector('.wb-x').addEventListener('click', stopWalk);
      walk.bar = bar;

      var pad = document.createElement('div');
      pad.className = 'walkpad';
      pad.innerHTML =
        '<button data-mv="w" class="wpb up" type="button" aria-label="قدّم">▲</button>' +
        '<button data-mv="a" class="wpb left" type="button" aria-label="شمال">◀</button>' +
        '<button data-mv="d" class="wpb right" type="button" aria-label="يمين">▶</button>' +
        '<button data-mv="s" class="wpb down" type="button" aria-label="رجوع">▼</button>';
      document.body.appendChild(pad);
      Array.prototype.forEach.call(pad.querySelectorAll('.wpb'), function (b) {
        var mv = b.dataset.mv;
        function on(e) { e.preventDefault(); walk.keys[mv] = true; walk.moved = true; }
        function off(e) { if (e) e.preventDefault(); walk.keys[mv] = false; }
        b.addEventListener('pointerdown', on);
        b.addEventListener('pointerup', off);
        b.addEventListener('pointerleave', off);
        b.addEventListener('pointercancel', off);
      });
      walk.pad = pad;
    }
    walk.bar.hidden = false;
    walk.pad.hidden = false;
  } else {
    if (walk.bar) walk.bar.hidden = true;
    if (walk.pad) walk.pad.hidden = true;
  }
}


/* ---------- مباني الشارع في وضع المشي ---------- */
var walkBKey = null, walkBBusy = false, walkBRadius = 700;

function walkLoadBuildings(lat, lon, force) {
  var key = lat.toFixed(3) + ',' + lon.toFixed(3);
  if (!force && (walkBKey === key || walkBBusy)) return;
  walkBKey = key;
  loadBuildingsIndex().then(function (d) {
    var best = null, bestD = 1e9;
    d.cities.forEach(function (c) {
      var b = c.bbox, cy = (b[0] + b[2]) / 2, cx = (b[1] + b[3]) / 2;
      var dd = Math.pow(cy - lat, 2) + Math.pow(cx - lon, 2);
      if (dd < bestD) { bestD = dd; best = c; }
    });
    if (!best) { setStatus('مفيش بيانات مباني للمنطقة دي'); return; }
    cityBuildings(best).then(function (data) {
      if (!walk.on) return;
      walkBBusy = true;
      buildingsDS.entities.removeAll();
      var stone = Cesium.Color.fromCssColorString('#cbc2b0');
      var edge = Cesium.Color.fromCssColorString('#5f584d').withAlpha(0.42);
      var cosLat = Math.cos(lat * Math.PI / 180);
      var list = [];
      data.items.forEach(function (it) {
        var r = it[1];
        var dx = (r[0] - lon) * 111320 * cosLat, dy = (r[1] - lat) * 110540;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < walkBRadius) list.push([dist, it]);
      });
      list.sort(function (a, b) { return a[0] - b[0]; });
      var limit = 2200, added = 0;
      for (var i = 0; i < list.length && added < limit; i++) {
        var it = list[i][1], ring = it[1], pos = [];
        for (var j = 0; j < ring.length; j += 2) pos.push(ring[j], ring[j + 1]);
        buildingsDS.entities.add({
          polygon: {
            hierarchy: Cesium.Cartesian3.fromDegreesArray(pos),
            height: 0, extrudedHeight: Math.max(3, it[0]),
            material: stone, outline: true, outlineColor: edge
          }
        });
        added++;
      }
      walkBBusy = false;
      setStatus(added ? ('مباني الشارع: ' + added + ' مبنى حواليك') : 'مفيش مباني متسجّلة حوالين المكان ده');
    });
  }).catch(function () { walkBBusy = false; });
}


/* ---------- أرضية الشارع: صورة عالية الدقة للمنطقة اللي حواليك ---------- */
var walkImgLayer = null, walkImgKey = null, walkImgBusy = false;

function walkGround(lat, lon, force) {
  var key = lat.toFixed(2) + ',' + lon.toFixed(2);
  if (!force && (key === walkImgKey || walkImgBusy)) return;
  walkImgKey = key;
  walkImgBusy = true;
  var half = 0.0055;                                  // ~1.2 km مربع
  var dLat = half, dLon = half / Math.max(0.2, Math.cos(lat * Math.PI / 180));
  var w = lon - dLon, e = lon + dLon, so = lat - dLat, n = lat + dLat;
  var url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export' +
    '?bbox=' + [w, so, e, n].join(',') + '&bboxSR=4326&imageSR=4326&size=2048,2048&format=jpg&f=image';
  var img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = function () {
    walkImgBusy = false;
    if (!walk.on) return;
    try {
      var p = new Cesium.SingleTileImageryProvider({
        url: url,
        rectangle: Cesium.Rectangle.fromDegrees(w, so, e, n),
        tileWidth: 2048,
        tileHeight: 2048
      });
      if (walkImgLayer) { viewer.imageryLayers.remove(walkImgLayer, true); walkImgLayer = null; }
      walkImgLayer = viewer.imageryLayers.addImageryProvider(p);
      viewer.imageryLayers.raiseToTop(walkImgLayer);
    } catch (err) { walkImgBusy = false; }
  };
  img.onerror = function () { walkImgBusy = false; };
  img.src = url;
}

function walkGroundOff() {
  if (walkImgLayer) { try { viewer.imageryLayers.remove(walkImgLayer, true); } catch (e) {} walkImgLayer = null; }
  walkImgKey = null;
}

function startWalk(lat, lon) {
  if (walk.on) stopWalk();
  var t = (lat != null && lon != null) ? { lat: lat, lon: lon } : currentTarget();
  walk.on = true;
  walk.lat = t.lat; walk.lon = t.lon;
  walk.heading = 0; walk.pitch = Cesium.Math.toRadians(-4);
  walk.keys = {};
  walk.last = 0;
  walkBAnchor = { lat: t.lat, lon: t.lon };
  walkBKey = null;
  closePanel();
  if (!state.active.sat) {
    state.active.sat = true;
    var sc = document.querySelector('.chip[data-layer="sat"]');
    if (sc) sc.classList.add('active');
    toggleSatellite(true);
  }
  var wc = document.querySelector('.chip[data-layer="walk"]');
  if (wc) wc.classList.add('active');
  viewer.scene.screenSpaceCameraController.enableInputs = false;
  document.body.classList.add('walking');
  walkUI(true);
  walk.moved = true;
  walkApply();
  walkLoadBuildings(walk.lat, walk.lon, true);
  walkGround(walk.lat, walk.lon, true);
  viewer.scene.globe.depthTestAgainstTerrain = true;
  viewer.scene.fog.enabled = false;
  if (walk.raf) cancelAnimationFrame(walk.raf);
  walk.raf = requestAnimationFrame(walkStep);
  setStatus('وضع المشي — اسحب على الشاشة تبص حواليك، W/A/S/D أو الأسهم للمشي');
  document.addEventListener('keydown', walkKeyDown);
  document.addEventListener('keyup', walkKeyUp);
  viewer.canvas.addEventListener('pointerdown', walkPointerDown);
  viewer.canvas.addEventListener('pointermove', walkPointerMove);
  viewer.canvas.addEventListener('pointerup', walkPointerUp);
}

function walkKeyDown(e) {
  var k = (e.key || '').toLowerCase();
  if (k === 'escape') { stopWalk(); return; }
  if (k === 'w' || k === 'a' || k === 's' || k === 'd' || k.indexOf('arrow') === 0) {
    walk.keys[k] = true; walk.moved = true; e.preventDefault();
  }
}
function walkKeyUp(e) {
  var k = (e.key || '').toLowerCase();
  if (walk.keys[k] !== undefined) { walk.keys[k] = false; e.preventDefault(); }
}
function walkPointerDown(e) {
  walk.drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
}
function walkPointerMove(e) {
  if (!walk.drag || walk.drag.id !== e.pointerId) return;
  var dx = e.clientX - walk.drag.x, dy = e.clientY - walk.drag.y;
  walk.drag.x = e.clientX; walk.drag.y = e.clientY;
  walk.heading -= dx * 0.0035;
  walk.pitch = Math.max(Cesium.Math.toRadians(-70), Math.min(Cesium.Math.toRadians(60), walk.pitch + dy * 0.0030));
  walk.moved = true;
}
function walkPointerUp() { walk.drag = null; }

function stopWalk() {
  if (!walk.on) return;
  walk.on = false;
  if (walk.raf) { cancelAnimationFrame(walk.raf); walk.raf = null; }
  walkUI(false);
  document.body.classList.remove('walking');
  document.removeEventListener('keydown', walkKeyDown);
  document.removeEventListener('keyup', walkKeyUp);
  viewer.canvas.removeEventListener('pointerdown', walkPointerDown);
  viewer.canvas.removeEventListener('pointermove', walkPointerMove);
  viewer.canvas.removeEventListener('pointerup', walkPointerUp);
  viewer.scene.screenSpaceCameraController.enableInputs = true;
  var wc = document.querySelector('.chip[data-layer="walk"]');
  if (wc) wc.classList.remove('active');
  viewer.scene.globe.depthTestAgainstTerrain = false;
  viewer.scene.fog.enabled = true;
  walkBKey = null;
  walkGroundOff();
  setTimeout(function () { if (!walk.on) { state.buildingsKey = null; onCameraIdle(); } }, 2200);
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(walk.lon, walk.lat, 900),
    orientation: { heading: walk.heading, pitch: Cesium.Math.toRadians(-55), roll: 0 },
    duration: 1.8
  });
  setStatus('رجعت للخريطة العادية');
}

/* ---------------- تشغيل ---------------- */
initViewer();
initChips();
initSearch();
addGovernorates();
loadQuakes();
setTimeout(loadFlights, 1200);
setInterval(loadFlights, 5 * 60 * 1000);

/* ---------------- جولات إرشادية ---------------- */
var TOURS = {
  pyramids: { name: 'الأهرامات', steps: [
    { lon: 31.1320, lat: 29.9760, alt: 60, h: 5200, pitch: -30, heading: 0, dur: 6, hold: 5000,
      title: 'هضبة الجيزة',
      text: 'إحنا فوق هضبة الجيزة. الأهرامات التلاتة اتبنت هنا من حوالي ٤٥٠٠ سنة، وأقدمهم هرم خوفو، الوحيد اللي فضل من عجايب الدنيا السبع القديمة.' },
    { lon: 31.1320, lat: 29.9792, alt: 70, h: 900, pitch: -20, heading: 45, dur: 5, hold: 5200,
      title: 'هرم خوفو',
      text: 'هرم خوفو كان أعلى مبنى في العالم لمدة ٣٨٠٠ سنة. اتبنى من حوالي ٢.٣ مليون حجر، وأضلاعه متوجهة للشمال بدقة مذهلة.' },
    { lon: 31.1376, lat: 29.9753, alt: 12, h: 280, pitch: -14, heading: 280, dur: 4, hold: 5200,
      title: 'أبو الهول',
      text: 'أبو الهول قاعد بيحرس الهضبة من آلاف السنين، جسمه أسد ووشه وش خوفو. طوله ٧٣ متر، ومنحوت من صخرة واحدة.' }
  ]},
  canal: { name: 'قناة السويس', steps: [
    { lon: 32.3600, lat: 30.4000, alt: 0, h: 175000, pitch: -58, heading: 0, dur: 6, hold: 5000,
      title: 'قناة السويس',
      text: 'قناة السويس بتربط البحر المتوسط بالبحر الأحمر، وطولها ١٩٣ كيلومتر. حوالي ١٢٪ من التجارة العالمية بتعدي منها.' },
    { lon: 32.3010, lat: 31.2600, alt: 0, h: 4200, pitch: -42, heading: 200, dur: 5, hold: 4800,
      title: 'بورسعيد',
      text: 'من هنا القناة بتبدأ عند بورسعيد. السفن بتدخل من البحر المتوسط وتستنى دورها في الميناء قبل ما تبدأ الرحلة.' },
    { lon: 32.2710, lat: 30.5900, alt: 0, h: 11000, pitch: -46, heading: 180, dur: 5, hold: 4800,
      title: 'الإسماعيلية والبحيرات المرة',
      text: 'في النص القناة بتعدي على الإسماعيلية والبحيرات المرة، ودي المنطقة اللي بتسمح للسفن الكبيرة إنها تعدي في نفس الوقت.' },
    { lon: 32.5500, lat: 29.9700, alt: 0, h: 5200, pitch: -40, heading: 330, dur: 5, hold: 4800,
      title: 'السويس',
      text: 'وهنا النهاية عند السويس على البحر الأحمر. من المتوسط للأحمر في أقل من يوم، ومن غير ما تلف حوالين أفريقيا.' }
  ]},
  aswan: { name: 'السد العالي وأسوان', steps: [
    { lon: 32.8773, lat: 23.9711, alt: 30, h: 1500, pitch: -28, heading: 300, dur: 5, hold: 5000,
      title: 'السد العالي',
      text: 'ده السد العالي في أسوان، اتبنى في الستينات وطول جسمه ٣٨٣٠ متر. من غيره كان فيضان النيل بيغرق الأرض كل سنة.' },
    { lon: 32.9000, lat: 23.6000, alt: 0, h: 42000, pitch: -46, heading: 0, dur: 6, hold: 5000,
      title: 'بحيرة ناصر',
      text: 'ورا السد أكبر بحيرة صناعية في العالم، بحيرة ناصر، طولها حوالي ٥٠٠ كيلومتر وبتوصل للسودان.' },
    { lon: 32.8841, lat: 24.0254, alt: 18, h: 480, pitch: -18, heading: 250, dur: 4, hold: 4800,
      title: 'معبد فيلة',
      text: 'على الجزيرة جنب السد، معبد فيلة اللي اتنقل حجر حجر عشان مية الغرق ما توصلهوش. من أجمل معابد مصر.' }
  ]}
};

var tour = { key: null, i: 0, timer: null, flying: false, sound: false, card: null };

function arVoice() {
  if (!window.speechSynthesis || !speechSynthesis.getVoices) return null;
  var vs = speechSynthesis.getVoices() || [];
  for (var i = 0; i < vs.length; i++) { if (/^ar/i.test(vs[i].lang)) return vs[i]; }
  return null;
}
if (window.speechSynthesis && speechSynthesis.addEventListener) {
  speechSynthesis.addEventListener('voiceschanged', function () { if (!tour.key) tour.sound = !!arVoice(); });
}

function renderTourList() {
  var body = el('panel-body');
  var keys = Object.keys(TOURS);
  var html = '<p class="hint">الجولة بتحرّك الكاميرا لوحدها وبتشرح بالعربي على الشاشة.</p>';
  html += keys.map(function (k) {
    var t = TOURS[k];
    return '<div class="item"><div class="t"><span>' + t.name + '</span>' +
      '<div class="meta">' + t.steps.length + ' محطات</div></div>' +
      '<button class="btn-tour" data-tour="' + k + '" type="button">يلا نطير</button></div>';
  }).join('');
  html += '<p class="hint">' + (arVoice() ? 'فيه صوت عربي على الجهاز، الجولة هتتكلم كمان.' : 'الجهاز مفيهوش صوت عربي، الشرح مكتوب على الشاشة.') + '</p>';
  body.innerHTML = html;
  Array.prototype.forEach.call(body.querySelectorAll('.btn-tour'), function (b) {
    b.addEventListener('click', function () { startTour(b.dataset.tour); });
  });
}

function tourCard() {
  if (tour.card) return tour.card;
  var d = document.createElement('div');
  d.className = 'tourcard';
  d.setAttribute('role', 'status');
  d.setAttribute('aria-live', 'polite');
  d.hidden = true;
  document.body.appendChild(d);
  tour.card = d;
  return d;
}

function paintCard(t, s, idx) {
  var c = tourCard();
  var dots = t.steps.map(function (_, i) { return '<span class="dot' + (i === idx ? ' on' : '') + '"></span>'; }).join('');
  c.innerHTML = '<h3>' + t.name + ' · ' + s.title + '</h3><p>' + s.text + '</p>' +
    '<div class="row"><div class="dots">' + dots + '</div>' +
    '<button class="t-sound" type="button">' + (tour.sound ? 'الصوت شغال' : 'تشغيل الصوت') + '</button>' +
    '<button class="t-stop" type="button">توقف</button></div>';
  c.hidden = false;
  c.querySelector('.t-stop').addEventListener('click', function () { stopTour(); });
  c.querySelector('.t-sound').addEventListener('click', function () {
    tour.sound = !tour.sound;
    if (!tour.sound) { try { speechSynthesis.cancel(); } catch (e) {} }
    else { speakText(s.text); }
    paintCard(t, s, idx);
  });
}

function speakText(text) {
  if (!tour.sound || !window.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-EG';
    var v = arVoice();
    if (v) u.voice = v;
    u.rate = 0.95;
    speechSynthesis.speak(u);
  } catch (e) {}
}

function startTour(key) {
  if (!TOURS[key]) return;
  stopTour();
  tour.key = key;
  tour.i = 0;
  tour.sound = !!arVoice();
  var chip = document.querySelector('.chip[data-layer="tour"]');
  if (chip) chip.classList.add('active');
  closePanel();
  if (!state.active.sat) {
    state.active.sat = true;
    var sc = document.querySelector('.chip[data-layer="sat"]');
    if (sc) sc.classList.add('active');
    toggleSatellite(true);
  }
  eoxOn(true);
  showTourStep();
}

function showTourStep() {
  var t = TOURS[tour.key];
  if (!t) return;
  var s = t.steps[tour.i];
  if (!s) { stopTour(); return; }
  paintCard(t, s, tour.i);
  speakText(s.text);
  setStatus('جولة ' + t.name + ' — محطة ' + (tour.i + 1) + ' من ' + t.steps.length);
  tour.flying = true;
  var tgt = Cesium.Cartesian3.fromDegrees(s.lon, s.lat, s.alt || 0);
  viewer.camera.flyToBoundingSphere(new Cesium.BoundingSphere(tgt, 40), {
    offset: new Cesium.HeadingPitchRange(
      Cesium.Math.toRadians(s.heading || 0),
      Cesium.Math.toRadians(s.pitch || -50),
      s.h || 3000
    ),
    duration: s.dur || 5,
    complete: function () {
      tour.flying = false;
      if (!tour.key) return;
      clearTimeout(tour.timer);
      tour.timer = setTimeout(function () {
        if (!tour.key) return;
        tour.i++;
        if (tour.i < TOURS[tour.key].steps.length) showTourStep();
        else { setStatus('خلصت جولة ' + TOURS[tour.key].name); stopTour(); }
      }, s.hold || 4000);
    },
    cancel: function () { tour.flying = false; if (tour.key) stopTour(); }
  });
}

function stopTour() {
  clearTimeout(tour.timer);
  tour.timer = null;
  tour.key = null;
  tour.flying = false;
  if (tour.card) tour.card.hidden = true;
  var chip = document.querySelector('.chip[data-layer="tour"]');
  if (chip) chip.classList.remove('active');
  eoxOn(false);
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
}
