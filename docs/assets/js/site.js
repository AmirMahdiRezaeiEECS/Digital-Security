(() => {
'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const D = Math.PI / 180;

function hash(a, b, c, d) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2246822519) ^ Math.imul(d | 0, 3266489917);
  h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13;
  return ((h >>> 0) % 10000) / 10000;
}
function fit(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  return { w, h, d };
}
function whenVisible(el, frame) {
  let raf = 0, vis = false, last = 0;
  const tick = t => {
    if (!vis) { raf = 0; return; }
    const dt = last ? Math.min(64, t - last) : 16; last = t;
    frame(t, dt);
    if (RM) { raf = 0; return; }
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(es => {
    vis = es[es.length - 1].isIntersecting;
    if (vis && !raf) { last = 0; raf = requestAnimationFrame(tick); }
  }, { rootMargin: '120px' }).observe(el);
  const redraw = () => { if (RM && vis) requestAnimationFrame(t => frame(t, 16)); };
  addEventListener('resize', redraw);
  return redraw;
}

/* ---------- starfield ---------- */
(() => {
  const cv = $('stars');
  const draw = () => {
    const f = fit(cv), c = cv.getContext('2d');
    c.setTransform(f.d, 0, 0, f.d, 0, 0); c.clearRect(0, 0, f.w, f.h);
    const n = Math.round(f.w * f.h / 5000);
    for (let i = 0; i < n; i++) {
      const x = hash(i, 1, 1, 1) * f.w, y = hash(i, 2, 2, 2) * f.h, r = hash(i, 3, 3, 3);
      c.fillStyle = 'rgba(190,230,255,' + (.08 + r * .5).toFixed(2) + ')';
      const s = r > .97 ? 2 : 1; c.fillRect(x, y, s, s);
    }
  };
  new ResizeObserver(draw).observe(cv); draw();
})();

/* ---------- globe ---------- */
(() => {
  const cv = $('globe'), ctx = cv.getContext('2d'), tip = $('gtip');
  const ROWS_SRC = {
    '82.5': [[-85,-20]],
    '77.5': [[-120,-65],[-72,-18],[12,25],[55,68],[95,105]],
    '72.5': [[-165,-85],[-58,-20],[68,180]],
    '67.5': [[-180,-170],[-168,-62],[-55,-25],[-24,-14],[12,180]],
    '62.5': [[-180,-172],[-165,-95],[-78,-65],[-50,-42],[-24,-14],[5,180]],
    '57.5': [[-162,-95],[-78,-62],[-6,-2],[5,18],[21,165]],
    '52.5': [[-128,-82],[-78,-56],[-10,-6],[-5,1],[4,142],[156,160]],
    '47.5': [[-125,-53],[-4,140]],
    '42.5': [[-124,-70],[-9,29],[41,47],[53,131],[140,146]],
    '37.5': [[-122,-76],[-9,0],[9,16],[20,49],[54,129],[130,141]],
    '32.5': [[-118,-79],[-10,121],[130,132]],
    '27.5': [[-114,-112],[-111,-97],[-83,-80],[-13,33],[36,49],[52,122]],
    '22.5': [[-106,-98],[-84,-75],[-17,37],[39,60],[68,120]],
    '17.5': [[-102,-88],[-74,-68],[-17,40],[43,52],[72,83],[94,107],[120,123]],
    '12.5': [[-92,-83],[-17,43],[74,80],[99,109],[121,126]],
    '7.5':  [[-83,-78],[-77,-55],[-13,48],[80,82],[100,104],[116,118],[122,127]],
    '2.5':  [[-79,-50],[9,46],[96,104],[109,118],[120,125]],
    '-2.5': [[-80,-44],[10,41],[100,106],[109,116],[119,123],[131,150]],
    '-7.5': [[-80,-35],[12,40],[105,115],[138,147]],
    '-12.5':[[-77,-38],[13,41],[130,136],[141,143]],
    '-17.5':[[-70,-39],[12,41],[44,50],[122,136],[139,146]],
    '-22.5':[[-70,-41],[14,35],[43,48],[114,152]],
    '-27.5':[[-71,-49],[16,33],[114,153]],
    '-32.5':[[-72,-52],[17,31],[115,152]],
    '-37.5':[[-73,-57],[140,150],[173,178]],
    '-42.5':[[-74,-64],[145,148],[168,174]],
    '-47.5':[[-74,-66],[166,170]],
    '-52.5':[[-74,-68]],
    '-62.5':[[-65,-55]],
    '-67.5':[[-70,-62],[-5,175]],
    '-72.5':[[-180,-170],[-125,-62],[-30,180]],
    '-77.5':[[-180,180]], '-82.5':[[-180,180]], '-87.5':[[-180,180]]
  };
  const ROWS = [];
  for (let i = 0; i < 36; i++) ROWS.push(ROWS_SRC[String(87.5 - i * 5)] || []);
  const isLand = (la, lo) => {
    const row = ROWS[Math.round((87.5 - la) / 5)];
    return !!row && row.some(iv => lo >= iv[0] && lo <= iv[1]);
  };
  const pts = [];
  for (let la = -86; la <= 86; la += 2.3) {
    const n = Math.max(1, Math.round(360 * Math.cos(la * D) / 2.3));
    for (let i = 0; i < n; i++) {
      const lo = -180 + 360 * i / n;
      if (isLand(la, lo)) { const p = la * D, l = lo * D; pts.push(Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)); }
    }
  }
  const DOT = new Float32Array(pts);

  const CITIES = [
    ['New York','Americas',40.7,-74],['San Francisco','Americas',37.8,-122.4],['Toronto','Americas',43.7,-79.4],['Mexico City','Americas',19.4,-99.1],
    ['São Paulo','Americas',-23.5,-46.6],['Buenos Aires','Americas',-34.6,-58.4],['London','Europe',51.5,-.1],['Frankfurt','Europe',50.1,8.7],
    ['Amsterdam','Europe',52.4,4.9],['Madrid','Europe',40.4,-3.7],['Stockholm','Europe',59.3,18.1],['Moscow','Europe',55.8,37.6],
    ['Istanbul','Europe',41,29],['Lagos','Africa',6.5,3.4],['Nairobi','Africa',-1.3,36.8],['Johannesburg','Africa',-26.2,28],
    ['Cairo','Africa',30,31.2],['Dubai','Middle East',25.2,55.3],['Tehran','Middle East',35.7,51.4],['Mumbai','Asia',19,72.9],
    ['Delhi','Asia',28.6,77.2],['Singapore','Asia',1.35,103.8],['Jakarta','Asia',-6.2,106.8],['Bangkok','Asia',13.8,100.5],
    ['Hong Kong','Asia',22.3,114.2],['Shanghai','Asia',31.2,121.5],['Seoul','Asia',37.6,127],['Tokyo','Asia',35.7,139.7],
    ['Sydney','Oceania',-33.9,151.2],['Auckland','Oceania',-36.8,174.8]
  ].map(([n, r, la, lo]) => {
    const p = la * D, l = lo * D;
    return { n, r, la, lo, v: [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)], sx: 0, sy: 0, vis: false, dp: 0 };
  });

  // graticule
  const grat = [];
  for (let lo = -150; lo <= 180; lo += 30) { const l = []; for (let la = -90; la <= 90; la += 5) { const p = la * D, q = lo * D; l.push([Math.cos(p) * Math.cos(q), Math.cos(p) * Math.sin(q), Math.sin(p)]); } grat.push(l); }
  for (let la = -60; la <= 60; la += 30) { const l = []; for (let lo = 0; lo <= 360; lo += 5) { const p = la * D, q = lo * D; l.push([Math.cos(p) * Math.cos(q), Math.cos(p) * Math.sin(q), Math.sin(p)]); } grat.push(l); }

  let lon0 = -20, lat0 = 22, velLon = 0, velLat = 0, tgt = null, drag = null, hover = -1, sel = -1, paused = false, idleUntil = 0, R = 300, cx = 0, cy = 0;
  let c1, s1, c2, s2;
  const o = [0, 0, 0];
  const setRot = () => { c1 = Math.cos(lon0 * D); s1 = Math.sin(lon0 * D); c2 = Math.cos(lat0 * D); s2 = Math.sin(lat0 * D); };
  const rot = (x, y, z) => { const x1 = x * c1 + y * s1, y1 = -x * s1 + y * c1; o[0] = x1 * c2 + z * s2; o[1] = y1; o[2] = -x1 * s2 + z * c2; };
  const sh = d => ((d + 540) % 360) - 180;

  const arcs = [], flashes = [], feedEl = $('feed');
  const ATK = ['SQL injection probe', 'credential stuffing', 'port sweep', 'XSS payload', 'SSH brute force', 'path traversal attempt', 'bot scraper', 'malformed TLS handshake'];
  const ip = () => '198.51.100.' + ((Math.random() * 250 + 2) | 0);
  function feedLine(A) {
    const d = document.createElement('div'), to = CITIES[A.b].n, from = CITIES[A.a].n;
    d.className = 'fl ' + (A.bad ? 'bad' : 'ok');
    d.textContent = A.bad ? '[BLOCKED] ' + ATK[(Math.random() * ATK.length) | 0] + ' · ' + ip() + ' → ' + to
                          : '[ALLOW]   TLS 1.3 session · ' + from + ' → ' + to;
    feedEl.appendChild(d); while (feedEl.children.length > 6) feedEl.removeChild(feedEl.firstChild);
  }
  let blocked = 12408, packets = 3184220, lastHud = 0;
  const BAD = [255, 93, 74], OK = [56, 225, 245];

  function makeArc(a, b, bad) {
    const va = CITIES[a].v, vb = CITIES[b].v;
    const dot = Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
    const om = Math.acos(dot);
    if (om < .12) return null;
    return { a, b, bad, om, so: Math.sin(om), hgt: .1 + .3 * om / Math.PI, t: 0, sp: (.3 + Math.random() * .25) * (1.2 - om / Math.PI * .4) };
  }
  function spawn(toIdx) {
    const n = CITIES.length;
    const bad = Math.random() < .36;
    let b = toIdx != null ? toIdx : (Math.random() * n) | 0, a = (Math.random() * n) | 0;
    if (a === b) a = (a + 7) % n;
    const arc = makeArc(a, b, bad);
    if (arc) arcs.push(arc);
  }
  const arcPoint = (A, k) => {
    const va = CITIES[A.a].v, vb = CITIES[A.b].v;
    const w1 = Math.sin((1 - k) * A.om) / A.so, w2 = Math.sin(k * A.om) / A.so, r = 1 + A.hgt * Math.sin(Math.PI * k);
    return [(va[0] * w1 + vb[0] * w2) * r, (va[1] * w1 + vb[1] * w2) * r, (va[2] * w1 + vb[2] * w2) * r];
  };
  const proj = p => { rot(p[0], p[1], p[2]); const vis = o[0] > 0 || (o[1] * o[1] + o[2] * o[2]) > 1; return [cx + R * o[1], cy - R * o[2], vis]; };

  function poly(points) {
    ctx.beginPath(); let pen = false;
    for (const p of points) {
      rot(p[0], p[1], p[2]);
      if (o[0] > 0) { const x = cx + R * o[1], y = cy - R * o[2]; if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y); pen = true; } else pen = false;
    }
    ctx.stroke();
  }

  const b0 = [], b1 = [], b2 = [];
  function frame(t, dt) {
    const f = fit(cv), w = f.w, h = f.h;
    ctx.setTransform(f.d, 0, 0, f.d, 0, 0); ctx.clearRect(0, 0, w, h);
    R = Math.min(w, h) * .38; cx = w / 2; cy = h / 2;

    if (tgt) {
      const k = Math.min(1, dt * .005);
      lon0 += sh(tgt.lon - lon0) * k; lat0 += (tgt.lat - lat0) * k;
      if (Math.abs(sh(tgt.lon - lon0)) < .15 && Math.abs(tgt.lat - lat0) < .15) tgt = null;
    } else if (!drag) {
      lon0 += velLon * dt / 1000; lat0 += velLat * dt / 1000;
      const dec = Math.pow(.02, dt / 1000); velLon *= dec; velLat *= dec;
      if (!paused && !RM && t > idleUntil) lon0 += 6 * dt / 1000;
    }
    lat0 = Math.max(-70, Math.min(70, lat0)); lon0 = sh(lon0);
    setRot();

    let g = ctx.createRadialGradient(cx, cy, R * .92, cx, cy, R * 1.34);
    g.addColorStop(0, 'rgba(56,225,245,.30)'); g.addColorStop(.35, 'rgba(56,225,245,.08)'); g.addColorStop(1, 'rgba(56,225,245,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.34, 0, 6.2832); ctx.fill();

    g = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
    g.addColorStop(0, '#0f2b3f'); g.addColorStop(.6, '#07131d'); g.addColorStop(1, '#03080e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();

    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(56,225,245,.10)';
    for (const l of grat) poly(l);

    b0.length = b1.length = b2.length = 0;
    for (let i = 0; i < DOT.length; i += 3) {
      const x = DOT[i], y = DOT[i + 1], z = DOT[i + 2];
      const x1 = x * c1 + y * s1, dp = x1 * c2 + z * s2;
      if (dp <= 0) continue;
      const sx = cx + R * (-x * s1 + y * c1), sy = cy - R * (-x1 * s2 + z * c2);
      (dp < .3 ? b0 : dp < .65 ? b1 : b2).push(sx, sy);
    }
    const ds = Math.max(1.2, R / 170);
    const layers = [[b0, 'rgba(110,205,235,.26)'], [b1, 'rgba(120,220,245,.5)'], [b2, 'rgba(150,235,255,.86)']];
    for (const [arr, col] of layers) { ctx.fillStyle = col; for (let i = 0; i < arr.length; i += 2) ctx.fillRect(arr[i] - ds / 2, arr[i + 1] - ds / 2, ds, ds); }

    // arcs
    const want = RM ? 6 : 16;
    if (arcs.length < want && Math.random() < dt * .004) spawn();
    for (let i = arcs.length - 1; i >= 0; i--) {
      const A = arcs[i]; A.t += A.sp * dt / 1000;
      const col = A.bad ? BAD : OK, N = 36;
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(' + col + ',.10)'; ctx.beginPath(); let pen = false;
      for (let k = 0; k <= N; k++) { const p = proj(arcPoint(A, k / N)); if (p[2]) { if (pen) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); pen = true; } else pen = false; }
      ctx.stroke();
      const tt = Math.min(1, A.t), i1 = Math.floor(tt * N), i0 = Math.max(0, Math.floor((tt - .3) * N));
      ctx.lineWidth = 1.8; let prev = null;
      for (let k = i0; k <= i1; k++) {
        const p = proj(arcPoint(A, k / N));
        if (prev && prev[2] && p[2]) { ctx.strokeStyle = 'rgba(' + col + ',' + ((k - i0) / (i1 - i0 + 1)).toFixed(2) + ')'; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
        prev = p;
      }
      if (prev && prev[2]) {
        ctx.fillStyle = 'rgba(' + col + ',.25)'; ctx.beginPath(); ctx.arc(prev[0], prev[1], 5, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(prev[0], prev[1], 1.8, 0, 6.2832); ctx.fill();
      }
      if (A.t >= 1) {
        flashes.push({ c: A.b, t: 0, bad: A.bad });
        feedLine(A);
        if (A.bad) blocked += 1 + ((Math.random() * 4) | 0); else packets += 120 + ((Math.random() * 900) | 0);
        arcs.splice(i, 1);
      }
    }

    // nodes
    for (let i = 0; i < CITIES.length; i++) {
      const C = CITIES[i]; rot(C.v[0], C.v[1], C.v[2]);
      C.dp = o[0]; C.sx = cx + R * o[1]; C.sy = cy - R * o[2]; C.vis = o[0] > .03;
      if (!C.vis) continue;
      const act = i === sel || i === hover, rr = act ? 9 : 5;
      const gg = ctx.createRadialGradient(C.sx, C.sy, 0, C.sx, C.sy, rr * 2.2);
      gg.addColorStop(0, 'rgba(56,225,245,.75)'); gg.addColorStop(1, 'rgba(56,225,245,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(C.sx, C.sy, rr * 2.2, 0, 6.2832); ctx.fill();
      ctx.fillStyle = act ? '#fff' : '#bff7ff'; ctx.beginPath(); ctx.arc(C.sx, C.sy, act ? 3.2 : 2.2, 0, 6.2832); ctx.fill();
      if (act) {
        const ph = (t / 900) % 1; ctx.strokeStyle = 'rgba(56,225,245,' + (1 - ph).toFixed(2) + ')'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(C.sx, C.sy, 6 + ph * 16, 0, 6.2832); ctx.stroke();
      }
    }
    for (let i = flashes.length - 1; i >= 0; i--) {
      const F = flashes[i]; F.t += dt / 1000 / .9;
      if (F.t >= 1) { flashes.splice(i, 1); continue; }
      const C = CITIES[F.c]; if (!C.vis) continue;
      ctx.strokeStyle = 'rgba(' + (F.bad ? BAD : OK) + ',' + (1 - F.t).toFixed(2) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(C.sx, C.sy, 4 + F.t * 22, 0, 6.2832); ctx.stroke();
      if (F.bad && F.t < .75) { ctx.font = '600 10px "JetBrains Mono",monospace'; ctx.fillStyle = 'rgba(94,242,160,' + (1 - F.t).toFixed(2) + ')'; ctx.fillText('BLOCKED', C.sx + 12, C.sy - 10 - F.t * 8); }
    }

    // limb
    g = ctx.createRadialGradient(cx, cy, R * .78, cx, cy, R);
    g.addColorStop(0, 'rgba(56,225,245,0)'); g.addColorStop(1, 'rgba(56,225,245,.22)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = 'rgba(56,225,245,.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();

    if (hover >= 0 && CITIES[hover].vis) {
      tip.style.display = 'block'; tip.textContent = CITIES[hover].n; tip.style.left = CITIES[hover].sx + 'px'; tip.style.top = CITIES[hover].sy + 'px';
    } else tip.style.display = 'none';

    if (t - lastHud > 250) { lastHud = t; $('c-blocked').textContent = blocked.toLocaleString('en-US'); $('c-packets').textContent = packets.toLocaleString('en-US'); }
  }
  const redraw = whenVisible(cv, frame);
  const refresh = () => { if (RM) { setRot(); frame(performance.now(), 16); } };

  const nearest = (mx, my, max) => {
    let best = -1, bd = max;
    CITIES.forEach((C, i) => { if (!C.vis) return; const d = Math.hypot(C.sx - mx, C.sy - my); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  function select(i) {
    sel = i; const C = CITIES[i];
    $('nc-name').textContent = C.n + ' · ' + C.r;
    $('nc-blk').textContent = (40 + Math.floor(hash(i, 7, 1, 1) * 900)).toLocaleString('en-US');
    $('nc-rtt').textContent = (8 + Math.floor(hash(i, 3, 3, 3) * 140)) + ' ms';
    const tl = Math.max(-35, Math.min(55, C.la * .8));
    if (RM) { lon0 = C.lo; lat0 = tl; refresh(); } else { tgt = { lon: C.lo, lat: tl }; velLon = velLat = 0; }
    idleUntil = performance.now() + 6000;
    for (let k = 0; k < 5; k++) spawn(i);
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    drag = { moved: 0, ts: e.timeStamp }; velLon = velLat = 0; tgt = null;
  });
  cv.addEventListener('pointermove', e => {
    const [mx, my] = pos(e);
    if (drag) {
      const dx = e.movementX || 0, dy = e.movementY || 0, k = 57.3 / R;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      lon0 -= dx * k; if (e.pointerType !== 'touch') lat0 += dy * k;
      const dtm = Math.max(8, e.timeStamp - drag.ts); drag.ts = e.timeStamp;
      velLon = -dx * k / dtm * 1000 * .6; velLat = e.pointerType !== 'touch' ? dy * k / dtm * 1000 * .6 : 0;
      lat0 = Math.max(-70, Math.min(70, lat0)); setRot(); refresh();
    } else if (e.pointerType === 'mouse') { hover = nearest(mx, my, Math.max(14, R * .05)); cv.style.cursor = hover >= 0 ? 'pointer' : 'grab'; refresh(); }
  });
  const end = e => {
    if (!drag) return;
    const moved = drag.moved; drag = null; idleUntil = performance.now() + 4000;
    if (moved < 6) { const [mx, my] = pos(e); const i = nearest(mx, my, Math.max(20, R * .06)); if (i >= 0) select(i); }
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', () => { drag = null; });
  cv.addEventListener('pointerleave', () => { hover = -1; refresh(); });
  cv.addEventListener('keydown', e => {
    const m = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key];
    if (!m) return; e.preventDefault(); lon0 += m[0]; lat0 = Math.max(-70, Math.min(70, lat0 + m[1])); idleUntil = performance.now() + 4000; setRot(); refresh();
  });
  $('spin').addEventListener('click', e => { paused = !paused; e.currentTarget.textContent = paused ? 'Resume spin' : 'Pause spin'; });
})();

/* ---------- console reel ---------- */
(() => {
  const reel = $('console'), pin = $('pin'), rig = $('rig'), lid = $('lid'), scr = $('scroller'), view = $('sview'), head = $('reelhead');
  const caps = [...reel.querySelectorAll('.cap')];
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  if (RM) reel.classList.add('static');
  let W = 1000, maxS = 0, raf = 0;
  function render() {
    let p = 1;
    if (!RM) { const top = parseFloat(getComputedStyle(pin).top) || 0, total = reel.offsetHeight - pin.offsetHeight; p = cl((top - reel.getBoundingClientRect().top) / total); }
    const o = ease(cl(p / .4)), s = RM ? 0 : cl((p - .46) / .54);
    const a = lerp(50, 11, o), b = lerp(-24, 0, o), sc = lerp(.5, 1, o), ang = lerp(-90, 12, o);
    const ty = -(.3125 * W + .26 * W * sc) * (1 - o);
    rig.style.transform = 'translate3d(0,' + ty.toFixed(1) + 'px,0) rotateX(' + (-a).toFixed(2) + 'deg) rotateY(' + b.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
    lid.style.transform = 'rotateX(' + ang.toFixed(2) + 'deg) translateZ(-1.5px)';
    scr.style.transform = 'translate3d(0,' + (-s * maxS).toFixed(1) + 'px,0)';
    pin.style.setProperty('--o', o.toFixed(3)); pin.style.setProperty('--on', sm(.2, .4, p).toFixed(3)); pin.style.setProperty('--sp', p.toFixed(3));
    head.style.opacity = (1 - sm(.06, .24, p)).toFixed(3);
    if (!RM) caps.forEach(c => { const ca = +c.dataset.a, cb = +c.dataset.b; c.style.opacity = (sm(ca, ca + .04, p) * (1 - sm(cb - .04, cb, p))).toFixed(3); });
  }
  const measure = () => { W = lid.offsetWidth || W; maxS = Math.max(0, scr.offsetHeight - view.clientHeight); render(); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }, { passive: true });
  addEventListener('resize', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
})();

/* ---------- photo parallax, typing glow, code wall ---------- */
(() => {
  const stage = $('stage'), img = stage.querySelector('img'), term = $('screen');
  if (!RM) {
    stage.querySelector('.photo').addEventListener('pointermove', e => { const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; img.style.transform = 'translate(' + (-x * 16).toFixed(1) + 'px,' + (-y * 10).toFixed(1) + 'px) scale(1.06)'; });
    stage.querySelector('.photo').addEventListener('pointerleave', () => { img.style.transform = ''; });
  }
  let tm = 0;
  $('tin').addEventListener('input', () => { term.classList.add('hot'); clearTimeout(tm); tm = setTimeout(() => term.classList.remove('hot'), 400); });
  const cv = $('codewall'), ctx = cv.getContext('2d');
  const W = ['0x7f', 'GET /api/v2', 'SELECT *', 'nmap -sV', 'chmod +x', 'ssh root@', 'curl -s', 'payload', '403', 'auth_token', 'exec(', '0xDEAD', 'sudo', './run', 'base64 -d', 'TLS 1.3', 'packet', '127.0.0.1', 'if (!ok)', 'return 0;', 'ACK', 'SYN'];
  whenVisible(cv, t => {
    const f = fit(cv), w = f.w, h = f.h; ctx.setTransform(f.d, 0, 0, f.d, 0, 0); ctx.clearRect(0, 0, w, h);
    const fs = Math.max(9, w / 62), lh = fs * 1.5, cw = fs * 12, cols = Math.ceil(w / cw);
    ctx.font = fs + 'px "JetBrains Mono",ui-monospace,monospace'; ctx.textBaseline = 'top';
    for (let c = 0; c < cols; c++) {
      const sp = .6 + hash(c, 9, 9, 9) * 1.1, sc = (RM ? 40 : t * .0004 * sp) + hash(c, 4, 4, 4) * 50, L0 = Math.floor(sc), fr = sc - L0;
      for (let r = -1; r <= h / lh + 1; r++) {
        const L = L0 + r, a = hash(c, L, 1, 1), b = hash(c, L, 2, 2);
        if (a < .18) continue;
        const txt = W[(a * 97 | 0) % W.length] + (b > .5 ? ' ' + W[(b * 89 | 0) % W.length] : '');
        ctx.fillStyle = b > .93 ? 'rgba(210,235,255,.9)' : 'rgba(90,160,255,' + (.2 + a * .4).toFixed(2) + ')';
        ctx.fillText(txt, c * cw + 4 + (b - .5) * fs * 2, (h / lh - r) * lh - fr * lh - lh * (h / lh % 1));
      }
    }
  });
})();

/* ---------- city skyline ---------- */
(() => {
  const cv = $('city'), ctx = cv.getContext('2d'), band = cv.parentElement;
  let px = .5;
  band.addEventListener('pointermove', e => { const r = band.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; });
  const drops = Array.from({ length: 160 }, (_, i) => [hash(i, 1, 5, 5), hash(i, 2, 5, 5), .5 + hash(i, 3, 5, 5)]);
  const layers = [{ k: .2, h: .5, a: .55, c: '#0a1824', n: 14 }, { k: .45, h: .66, a: .8, c: '#07111b', n: 10 }, { k: .9, h: .86, a: 1, c: '#03070c', n: 7 }];
  whenVisible(cv, t => {
    const f = fit(cv), w = f.w, h = f.h; ctx.setTransform(f.d, 0, 0, f.d, 0, 0);
    let g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#02050a'); g.addColorStop(.6, '#0b1f2e'); g.addColorStop(1, '#16394a'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    g = ctx.createRadialGradient(w * .72, h * .38, 0, w * .72, h * .38, h * .6); g.addColorStop(0, 'rgba(255,93,74,.28)'); g.addColorStop(1, 'rgba(255,93,74,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    layers.forEach((L, li) => {
      const ox = (px - .5) * 50 * L.k, cw = w / L.n;
      for (let i = -1; i <= L.n + 1; i++) {
        const bw = cw * (.8 + hash(i, li, 1, 2) * .5), bh = h * L.h * (.35 + hash(i, li, 3, 4) * .65), x = i * cw + ox, y = h - bh;
        ctx.fillStyle = L.c; ctx.fillRect(x, y, bw, bh);
        const cols = Math.max(2, Math.floor(bw / (7 + li * 3))), rows = Math.floor(bh / (11 + li * 4));
        for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) {
          const s = hash(i * 31 + c, r, li, 7); if (s < .55) continue;
          const lit = Math.sin((RM ? 0 : t) * .0004 * (.5 + s) + s * 90) > -.6;
          if (!lit) continue;
          ctx.fillStyle = s > .96 ? 'rgba(255,93,74,' + (.85 * L.a) + ')' : s > .8 ? 'rgba(255,179,71,' + (.7 * L.a) + ')' : 'rgba(56,225,245,' + (.55 * L.a) + ')';
          ctx.fillRect(x + 4 + c * ((bw - 8) / cols), y + 6 + r * (bh / rows), 3 + li, 3 + li);
        }
      }
    });
    ctx.strokeStyle = 'rgba(190,235,255,.22)'; ctx.lineWidth = 1; ctx.beginPath();
    const tt = RM ? 0 : t * .00025;
    for (const d of drops) { const x = ((d[0] + tt * .1) % 1) * w, y = ((d[1] + tt * d[2] * 2.2) % 1) * h; ctx.moveTo(x, y); ctx.lineTo(x - 2, y + 11 * d[2]); }
    ctx.stroke();
    g = ctx.createLinearGradient(0, h * .7, 0, h); g.addColorStop(0, 'rgba(56,225,245,0)'); g.addColorStop(1, 'rgba(56,225,245,.18)'); ctx.fillStyle = g; ctx.fillRect(0, h * .7, w, h * .3);
  });
})();

/* ---------- terminal ---------- */
(() => {
  const out = $('tout'), inp = $('tin');
  let busy = false, stop = false, hist = [], hi = 0, started = false;
  const sleep = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
  const put = (txt, cls) => { const d = document.createElement('div'); d.className = 'ln' + (cls ? ' ' + cls : ''); d.textContent = txt; out.appendChild(d); out.scrollTop = out.scrollHeight; };
  const PS = 'operator@ds:~$ ';
  const C = {
    help: () => [['Commands', 'acc'], ['  scan      port scan the fictional target'], ['  report    sample findings summary'], ['  services  what we test'], ['  whoami    who is at the keyboard'], ['  ls        list engagement files'], ['  clear     clear the screen']],
    whoami: () => [['operator', 'acc'], ['authorized tester · signed rules of engagement', 'dim']],
    ls: () => [['scope.pdf   rules-of-engagement.md   findings/   evidence/   retest-plan.md']],
    services: () => [['web apps · APIs · networks · cloud · mobile · red team · retests', 'acc'], ['Scroll up to read what each one covers.', 'dim']],
    scan: () => [
      ['$ nmap -sV -T4 staging.acme.example (203.0.113.24)', 'dim'], ['Host is up (0.021s latency).'],
      ['PORT      STATE SERVICE   VERSION', 'acc'], ['22/tcp    open  ssh       OpenSSH 8.9'], ['80/tcp    open  http      nginx 1.18.0'], ['443/tcp   open  https     nginx 1.18.0'],
      ['8080/tcp  open  http-alt  Jetty 9.4.x   admin console exposed', 'warn'], ['Scan complete: 4 open ports, 1 needs attention.', 'ok']],
    report: () => [
      ['FINDINGS SUMMARY (sample data)', 'acc'], ['[HIGH] Admin console reachable from the internet', 'bad'], ['[HIGH] Session tokens stay valid after logout', 'bad'],
      ['[MED]  No rate limit on password reset', 'warn'], ['[MED]  Error pages reveal framework version', 'warn'], ['[LOW]  Outdated TLS cipher suite still enabled', 'dim'],
      ['Every finding ships with reproduction steps and a fix.', 'ok']],
    sudo: () => [['operator is not in the sudoers file. This incident will be reported.', 'bad']],
    exploit: () => [['Demo only. Real tests run against systems you own, with written permission.', 'warn']]
  };
  async function exec(raw) {
    const cmd = raw.trim(); put(PS + cmd, 'cmd'); if (!cmd) return;
    const name = cmd.split(/\s+/)[0].toLowerCase();
    if (name === 'clear') { out.textContent = ''; return; }
    const f = C[name];
    if (!f) { put('command not found: ' + name.slice(0, 24) + '. Type help.', 'bad'); return; }
    busy = true; for (const [t, c] of f()) { put(t, c); await sleep(85); } busy = false;
  }
  async function type(s) { inp.value = ''; for (const ch of s) { if (stop) return false; inp.value += ch; await sleep(55); } await sleep(260); return !stop; }
  async function demo() {
    inp.readOnly = true;
    for (const s of ['whoami', 'scan', 'report']) {
      if (stop || !(await type(s))) break;
      inp.value = ''; await exec(s); await sleep(500);
    }
    inp.readOnly = false; if (!stop) inp.value = '';
  }
  const takeOver = () => { if (!stop) { stop = true; inp.readOnly = false; inp.value = ''; } };
  put('Simulated engagement. Fictional target. Type help.', 'dim');
  new IntersectionObserver((es, ob) => { if (es[0].isIntersecting && !started) { started = true; ob.disconnect(); demo(); } }, { threshold: .4 }).observe($('screen'));
  $('screen').addEventListener('pointerdown', () => { takeOver(); setTimeout(() => inp.focus(), 0); });
  inp.addEventListener('keydown', async e => {
    if (e.key === 'Enter') { if (busy) return; const v = inp.value; inp.value = ''; if (v.trim()) { hist.push(v); hi = hist.length; } await exec(v); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) inp.value = hist[--hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); inp.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, ''); }
  });
  $('tchips').addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (!b || busy) return; takeOver(); exec(b.dataset.cmd); });
})();

/* ---------- matrix rain ---------- */
(() => {
  const cv = $('rain'), ctx = cv.getContext('2d'), band = cv.parentElement;
  const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ{}[]<>/\\=+*#$%&;:';
  let cols = [], fs = 16, w = 0, h = 0, px = -999, py = -999, pre = false;
  band.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
  band.addEventListener('pointerleave', () => { px = py = -999; });
  const ch = () => chars[(Math.random() * chars.length) | 0];
  function init(f) {
    w = f.w; h = f.h; fs = w < 600 ? 14 : 16;
    cols = Array.from({ length: Math.ceil(w / fs) }, () => ({ y: -Math.random() * h / fs, v: .25 + Math.random() * .6 }));
    ctx.setTransform(f.d, 0, 0, f.d, 0, 0); ctx.fillStyle = '#04070c'; ctx.fillRect(0, 0, w, h);
  }
  function step(dt) {
    ctx.fillStyle = 'rgba(4,7,12,.14)'; ctx.fillRect(0, 0, w, h);
    ctx.font = fs + 'px "JetBrains Mono",monospace'; ctx.textBaseline = 'top';
    const k = dt / 16;
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i], x = i * fs, y = Math.floor(c.y) * fs, near = Math.hypot(x - px, y - py) < 110;
      ctx.fillStyle = near ? 'rgba(210,252,255,.95)' : 'rgba(56,225,245,.7)'; ctx.fillText(ch(), x, y - fs);
      ctx.fillStyle = near ? '#fff' : '#c8f8ff'; ctx.fillText(ch(), x, y);
      c.y += c.v * k * .55;
      if (y > h && Math.random() > .975) { c.y = -Math.random() * 20; c.v = .25 + Math.random() * .6; }
    }
  }
  whenVisible(cv, (t, dt) => {
    const f = fit(cv); if (f.w !== w || f.h !== h || !cols.length) init(f);
    ctx.setTransform(f.d, 0, 0, f.d, 0, 0);
    if (RM && !pre) { pre = true; for (let i = 0; i < 140; i++) step(16); } else step(dt);
  });
})();

/* ---------- server hall ---------- */
(() => {
  const cv = $('hall'), ctx = cv.getContext('2d'), band = cv.parentElement;
  let px = 0, py = 0;
  band.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5; });
  const SP = 1.15, N = 18, LED = ['#5ef2a0', '#38e1f5', '#38e1f5', '#ffb347', '#ff5d4a'];
  whenVisible(cv, t => {
    const f = fit(cv), w = f.w, h = f.h;
    ctx.setTransform(f.d, 0, 0, f.d, 0, 0);
    ctx.fillStyle = '#03060a'; ctx.fillRect(0, 0, w, h);
    const cx = w * .5 + px * w * .06, cy = h * .44 + py * h * .05, F = Math.min(w * .62, h * 1.25);
    const P = (x, y, z) => [cx + x * F / z, cy + y * F / z];
    let g = ctx.createLinearGradient(0, cy, 0, h); g.addColorStop(0, '#04090f'); g.addColorStop(1, '#0c2230'); ctx.fillStyle = g; ctx.fillRect(0, cy, w, h - cy);
    g = ctx.createLinearGradient(0, 0, 0, cy); g.addColorStop(0, '#02040a'); g.addColorStop(1, '#050c14'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, cy);
    g = ctx.createRadialGradient(cx, cy, 0, cx, cy, F * .55); g.addColorStop(0, 'rgba(56,225,245,.4)'); g.addColorStop(.4, 'rgba(56,225,245,.09)'); g.addColorStop(1, 'rgba(56,225,245,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const adv = (RM ? 3000 : t) * .00055, base = Math.floor(adv / SP), off = adv - base * SP;
    const quad = (a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); };
    for (let i = N; i >= 0; i--) {
      const z0 = i * SP - off + .7, z1 = z0 + SP * .8;
      if (z0 < .45) continue;
      const gi = i + base, fog = Math.max(0, 1 - z0 / (N * SP * .92));
      for (const side of [-1, 1]) {
        const X = side * 2;
        quad(P(X, -1.55, z0), P(X, -1.55, z1), P(X, 1.3, z1), P(X, 1.3, z0));
        ctx.fillStyle = 'rgba(9,18,27,' + (.55 + fog * .4).toFixed(2) + ')'; ctx.fill();
        ctx.strokeStyle = 'rgba(56,225,245,' + (.05 + fog * .22).toFixed(2) + ')'; ctx.lineWidth = 1; ctx.stroke();
        ctx.globalAlpha = .25 + fog * .75;
        for (let r = 0; r < 9; r++) for (let k = 0; k < 4; k++) {
          const zz = z0 + (k + .5) * (z1 - z0) / 4, yy = -1.35 + r * .31, hs = hash(gi, r * 4 + k, side + 2, 9);
          const rate = .001 + hs * .004;
          if (Math.sin((RM ? 0 : t) * rate + hs * 40) < -.2 + (hs > .8 ? .5 : 0)) continue;
          const p = P(X, yy, zz), sz = Math.max(1, .06 * F / zz);
          ctx.fillStyle = hs > .93 ? LED[4] : hs > .8 ? LED[3] : hs > .45 ? LED[1] : LED[0];
          ctx.fillRect(p[0] - sz / 2, p[1] - sz / 2, sz * 1.6, sz * .7);
        }
        ctx.globalAlpha = 1;
      }
      quad(P(-.3, -1.75, z0), P(.3, -1.75, z0), P(.3, -1.75, z1), P(-.3, -1.75, z1));
      ctx.fillStyle = 'rgba(190,245,255,' + (.15 + fog * .65).toFixed(2) + ')'; ctx.fill();
      quad(P(-.25, 1.3, z0), P(.25, 1.3, z0), P(.25, 1.3, z1), P(-.25, 1.3, z1));
      ctx.fillStyle = 'rgba(56,225,245,' + (.05 + fog * .3).toFixed(2) + ')'; ctx.fill();
    }
    g = ctx.createRadialGradient(cx, h * .5, Math.min(w, h) * .3, cx, h * .5, Math.max(w, h) * .75);
    g.addColorStop(0, 'rgba(3,6,10,0)'); g.addColorStop(1, 'rgba(3,6,10,.85)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
})();

/* ---------- scoping brief ---------- */
(() => {
  const st = { scope: new Set(['Web application']), goal: new Set(['Pre-launch check']) };
  const out = $('brief');
  const compose = () => {
    const co = $('b-co').value.trim(), notes = $('b-notes').value.trim();
    out.textContent = [
      'ENGAGEMENT BRIEF',
      '----------------',
      'Company:   ' + (co || '(your company)'),
      'Scope:     ' + (st.scope.size ? [...st.scope].join(', ') : '(choose at least one)'),
      'Goal:      ' + (st.goal.size ? [...st.goal].join(', ') : '(choose at least one)'),
      'Timeline:  ' + $('b-when').value,
      'Notes:     ' + (notes || '(none yet)'),
      '',
      'Rules of engagement and written authorization to be agreed before any testing starts.'
    ].join('\n');
  };
  document.querySelectorAll('[data-group]').forEach(b => b.addEventListener('click', () => {
    const s = st[b.dataset.group], on = b.getAttribute('aria-pressed') === 'true';
    b.setAttribute('aria-pressed', String(!on)); if (on) s.delete(b.dataset.v); else s.add(b.dataset.v); compose();
  }));
  ['b-co', 'b-notes'].forEach(id => $(id).addEventListener('input', compose)); $('b-when').addEventListener('change', compose);
  const copy = $('copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(out.textContent); copy.textContent = 'Copied'; }
    catch (e) { const r = document.createRange(); r.selectNodeContents(out); const s = getSelection(); s.removeAllRanges(); s.addRange(r); copy.textContent = 'Selected'; }
    setTimeout(() => { copy.textContent = 'Copy brief'; }, 1800);
  });
  compose();
})();
})();
