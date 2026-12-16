/* =========================================================
   Scenery — процедурная SVG-графика: горы, лес, озеро, облака
   ========================================================= */
(function () {
  'use strict';

  const X0 = -260, X1 = 1860, N = 512, STEP = (X1 - X0) / N;
  const f = (n) => Math.round(n * 10) / 10;

  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // midpoint displacement → массив значений -1..1
  function mpd(r, rough) {
    const d = new Float32Array(N + 1);
    let disp = 1;
    for (let size = N; size > 1; size /= 2) {
      for (let i = 0; i < N; i += size) {
        const m = i + size / 2;
        d[m] = (d[i] + d[i + size]) / 2 + (r() * 2 - 1) * disp;
      }
      disp *= rough;
    }
    let mx = 0;
    for (let i = 0; i <= N; i++) mx = Math.max(mx, Math.abs(d[i]));
    for (let i = 0; i <= N; i++) d[i] /= mx || 1;
    return d;
  }

  const idx = (x) => Math.max(0, Math.min(N, Math.round((x - X0) / STEP)));

  /* ---------- хребет ---------- */
  function ridge(o) {
    const r = mulberry(o.seed);
    const peaks = o.peaks.map((p) => ({ x: p[0], h: p[1], wl: p[2], wr: p[3] || p[2] }));
    // второстепенные вершины на плечах главных
    if (o.sub !== 0) {
      const extra = [];
      peaks.forEach((p) => {
        const n = o.sub || 2;
        for (let k = 0; k < n; k++) {
          const side = r() < 0.5 ? -1 : 1;
          const dist = (side < 0 ? p.wl : p.wr) * (0.3 + r() * 0.35);
          const h = p.h * (1 - dist / (side < 0 ? p.wl : p.wr)) * (1.05 + r() * 0.25);
          extra.push({ x: p.x + side * dist, h: Math.min(h, p.h * 0.85), wl: p.wl * (0.25 + r() * 0.2), wr: p.wr * (0.25 + r() * 0.2) });
        }
      });
      peaks.push(...extra);
    }
    const det = mpd(r, o.rough || 0.56);
    const det2 = mpd(r, 0.72);
    let maxH = 0;
    peaks.forEach((p) => (maxH = Math.max(maxH, p.h)));
    const xs = [], ys = [], dom = [];
    for (let i = 0; i <= N; i++) {
      const x = X0 + i * STEP;
      let s = 0, di = -1;
      peaks.forEach((p, k) => {
        const w = x < p.x ? p.wl : p.wr;
        const t = Math.abs(x - p.x) / w;
        if (t < 1) {
          const v = p.h * Math.pow(1 - t, o.exp || 1.18);
          if (v > s) { s = v; di = k; }
        }
      });
      s += o.floor || 0;
      const h = s + det[i] * o.detail * (0.3 + 0.7 * s / maxH) + det2[i] * o.detail * 0.22;
      xs.push(x); ys.push(o.base - Math.max(h, 2)); dom.push(di);
    }
    const lit = (i) => dom[i] >= 0 && xs[i] < peaks[dom[i]].x;
    return { xs, ys, dom, peaks, base: o.base, r, lit, maxH };
  }

  function ridgeLine(R, a = 0, b = N) {
    let p = '';
    for (let i = a; i <= b; i++) p += (i === a ? 'M' : 'L') + f(R.xs[i]) + ',' + f(R.ys[i]);
    return p;
  }

  /* ---------- горный слой ---------- */
  function mountains(o) {
    const R = ridge(o);
    const id = o.id;
    const top = o.base - R.maxH - 40;
    let s = `<defs>
      <linearGradient id="${id}-b" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${o.base}">
        <stop offset="0" stop-color="${o.top}"/><stop offset="1" stop-color="${o.bottom}"/>
      </linearGradient>
      <linearGradient id="${id}-s" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${o.base}">
        <stop offset="0" stop-color="${o.shade}" stop-opacity="${o.shadeA || 0.55}"/>
        <stop offset="1" stop-color="${o.shade}" stop-opacity="0.05"/>
      </linearGradient>
      ${o.haze ? `<linearGradient id="${id}-h" gradientUnits="userSpaceOnUse" x1="0" y1="${o.base - (o.hazeH || 120)}" x2="0" y2="${o.base + 10}">
        <stop offset="0" stop-color="${o.haze}" stop-opacity="0"/><stop offset="1" stop-color="${o.haze}" stop-opacity="${o.hazeA || 0.9}"/>
      </linearGradient>` : ''}
    </defs>`;

    // тело
    const bodyD = `M${X0},${o.base + 900}${ridgeLine(R).replace('M', 'L')}L${X1},${o.base + 900}Z`;
    s += `<path fill="url(#${id}-b)" d="${bodyD}"/>`;

    // фактура скал
    s += `<filter id="${id}-tx" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="${o.texF || '0.006 0.022'}" numOctaves="5" seed="${o.seed}" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 ${o.texC || 0.15}  0 0 0 0 ${o.texC || 0.2}  0 0 0 0 ${o.texC || 0.3}  0 0 0 -2.4 1.45" result="a"/>
        <feComposite in="a" in2="SourceAlpha" operator="in"/>
      </filter>
      <path d="${bodyD}" fill="#000" filter="url(#${id}-tx)" opacity="${o.texA || 0.35}"/>
      <clipPath id="${id}-c"><path d="${bodyD}"/></clipPath><g clip-path="url(#${id}-c)">`;

    // снег (единым слоем, тень ляжет сверху)
    if (o.snowH) {
      const hf = mpd(R.r, 0.62);
      const raw = new Float32Array(N + 1);
      for (let i = 0; i <= N; i++) {
        const hg = o.base - R.ys[i];
        raw[i] = hg < o.snowH ? 0 : (hg - o.snowH) * o.snowK * (0.5 + 0.5 * (hf[i] + 1));
      }
      const dep = new Float32Array(N + 1);
      for (let i = 0; i <= N; i++) {
        let sum = 0, c = 0;
        for (let k = -4; k <= 4; k++) { const j = i + k; if (j >= 0 && j <= N) { sum += raw[j]; c++; } }
        dep[i] = sum / c;
      }
      let sn = '';
      let i = 0;
      while (i <= N) {
        if (dep[i] <= 0.2) { i++; continue; }
        let j = i;
        while (j + 1 <= N && dep[j + 1] > 0.2) j++;
        const a = Math.max(i - 1, 0), e = Math.min(j + 1, N);
        let p = `M${f(R.xs[a])},${f(R.ys[a])}`;
        for (let k = a + 1; k <= e; k++) p += `L${f(R.xs[k])},${f(R.ys[k])}`;
        for (let k = e; k >= a; k--) p += `L${f(R.xs[k])},${f(R.ys[k] + dep[k] + (k % 2 ? 0.8 : 0))}`;
        sn += p + 'Z';
        i = j + 1;
      }
      for (let c = 0; c < (o.couloirs || 70); c++) {
        const k = Math.floor(R.r() * N);
        const d = dep[k];
        if (d < 6) continue;
        const x = R.xs[k], y = R.ys[k] + d * 0.8;
        const len = d * (0.4 + R.r() * 1.5);
        const w = 1.2 + R.r() * Math.min(5, d * 0.25);
        const dx = (R.lit(k) ? -1 : 1) * len * (0.1 + R.r() * 0.22);
        sn += `M${f(x - w)},${f(y)}Q${f(x - w * 0.3 + dx * 0.5)},${f(y + len * 0.55)} ${f(x + dx)},${f(y + len)}Q${f(x + w * 0.3 + dx * 0.5)},${f(y + len * 0.55)} ${f(x + w)},${f(y)}Z`;
      }
      s += `<path fill="${o.snowLit}" d="${sn}"/>`;
    }

    // теневые грани
    let sh = '';
    R.peaks.forEach((p, k) => {
      let a = -1, b = -1;
      for (let i = 0; i <= N; i++) if (R.dom[i] === k && R.xs[i] >= p.x) { if (a < 0) a = i; b = i; }
      if (a < 0 || b - a < 8) return;
      let path = ridgeLine(R, a, b);
      path += `L${f(R.xs[b])},${o.base + 900}`;
      const xp = R.xs[a], yp = R.ys[a];
      const bx = xp + (R.xs[b] - xp) * (0.08 + R.r() * 0.18);
      path += `L${f(bx)},${o.base + 900}L${f(bx)},${o.base}`;
      const steps = 14;
      for (let st = 1; st < steps; st++) {
        const t = 1 - st / steps;
        const x = xp + (bx - xp) * t + (R.r() - 0.5) * 18 * t;
        const y = yp + (o.base - yp) * t;
        path += `L${f(x)},${f(y)}`;
      }
      sh += path + 'Z';
    });
    s += `<path fill="url(#${id}-s)" d="${sh}"/>`;

    // рёбра/отроги
    let sp = '';
    R.peaks.forEach((p) => {
      const n = 3 + Math.floor(R.r() * 3);
      for (let c = 0; c < n; c++) {
        const x0 = p.x + (R.r() - 0.5) * (p.wl + p.wr) * 0.7;
        const i = idx(x0);
        let x = R.xs[i], y = R.ys[i] + 2;
        const dir = R.lit(i) ? -1 : 1;
        const len = (o.base - y) * (0.35 + R.r() * 0.4);
        let d = `M${f(x)},${f(y)}`;
        for (let st = 1; st <= 6; st++) {
          x += dir * (len / 6) * (0.25 + R.r() * 0.35);
          y += len / 6;
          d += `L${f(x)},${f(y)}`;
        }
        sp += d;
      }
    });
    s += `<path d="${sp}" fill="none" stroke="${o.shade}" stroke-opacity="0.28" stroke-width="1.4" stroke-linejoin="round"/>`;

    // мелкий лес на склонах
    if (o.trees) {
      const tn = mpd(R.r, 0.6);
      let tp = '';
      for (let c = 0; c < o.trees; c++) {
        const x = X0 + R.r() * (X1 - X0);
        const i = idx(x);
        if (tn[i] < (o.treeTh || -0.1)) continue;
        const depthY = R.r() * (o.base - R.ys[i]) * 0.95;
        const y = R.ys[i] + depthY + 3;
        const h = (o.treeH || 12) * (0.6 + R.r() * 0.7) * (1 + depthY / 300);
        const w = h * 0.24;
        tp += `M${f(x)},${f(y - h)}L${f(x + w * 0.55)},${f(y - h * 0.45)}L${f(x + w * 0.3)},${f(y - h * 0.45)}L${f(x + w)},${f(y)}L${f(x - w)},${f(y)}L${f(x - w * 0.3)},${f(y - h * 0.45)}L${f(x - w * 0.55)},${f(y - h * 0.45)}Z`;
      }
      s += `<path fill="${o.treeColor}" fill-opacity="${o.treeA || 0.75}" d="${tp}"/>`;
    }

    s += '</g>';
    if (o.haze) s += `<rect x="${X0}" y="${o.base - (o.hazeH || 120)}" width="${X1 - X0}" height="${(o.hazeH || 120) + 900}" fill="url(#${id}-h)"/>`;

    return { svg: s, R };
  }

  /* ---------- ель Тянь-Шаня ---------- */
  function spruce(r, x, by, h) {
    const tiers = Math.max(6, Math.round(h / 8));
    const w = h * (0.17 + r() * 0.05);
    const L = [], Rt = [];
    for (let t = 1; t <= tiers; t++) {
      const k = t / tiers;
      const y = by - h + k * h * 0.93;
      const ww = w * Math.pow(k, 0.85) * (0.8 + r() * 0.4);
      const lift = h * 0.035;
      Rt.push([x + ww, y], [x + ww * 0.42, y - lift]);
      const wl = w * Math.pow(k, 0.85) * (0.8 + r() * 0.4);
      L.push([x - wl, y], [x - wl * 0.42, y - lift]);
    }
    const tw = Math.max(1.2, h * 0.025);
    let full = `M${f(x)},${f(by - h)}`;
    Rt.forEach((p, i) => { if (i > 0 || true) full += `L${f(p[0])},${f(p[1])}`; });
    full += `L${f(x + tw)},${f(by - h * 0.07)}L${f(x + tw)},${f(by)}L${f(x - tw)},${f(by)}L${f(x - tw)},${f(by - h * 0.07)}`;
    for (let i = L.length - 1; i >= 0; i--) full += `L${f(L[i][0])},${f(L[i][1])}`;
    full += 'Z';
    let half = `M${f(x)},${f(by - h)}`;
    Rt.forEach((p) => (half += `L${f(p[0])},${f(p[1])}`));
    half += `L${f(x)},${f(by - h * 0.07)}Z`;
    return { full, half };
  }

  /* ---------- лесной слой (берег/передний план) ---------- */
  function forest(o) {
    const R = ridge(o);
    const id = o.id;
    let s = `<defs><linearGradient id="${id}-g" gradientUnits="userSpaceOnUse" x1="0" y1="${o.base - R.maxH}" x2="0" y2="${o.base + 40}">
      <stop offset="0" stop-color="${o.top}"/><stop offset="1" stop-color="${o.bottom}"/></linearGradient></defs>`;
    const trees = [];
    o.zones.forEach((z) => {
      const [a, b, count, hmin, hmax] = z;
      for (let c = 0; c < count; c++) {
        const x = a + R.r() * (b - a);
        const i = idx(x);
        const sink = R.r() * (o.sink || 30);
        trees.push({ x, y: R.ys[i] + sink, h: hmin + Math.pow(R.r(), 1.4) * (hmax - hmin) });
      }
    });
    trees.sort((p, q) => p.y - q.y);
    let back = '', backHalf = '';
    trees.forEach((t) => {
      const sp = spruce(R.r, t.x, t.y, t.h);
      back += sp.full; backHalf += sp.half;
    });
    s += `<path fill="${o.treeA}" d="${back}"/><path fill="${o.treeB}" d="${backHalf}"/>`;
    s += `<path fill="url(#${id}-g)" d="M${X0},${o.base + 900}${ridgeLine(R).replace('M', 'L')}L${X1},${o.base + 900}Z"/>`;
    // трава
    if (o.grass) {
      let g = '';
      for (let c = 0; c < o.grass; c++) {
        const x = X0 + R.r() * (X1 - X0);
        const i = idx(x);
        const y = R.ys[i] + 3;
        const n = 3 + Math.floor(R.r() * 4);
        for (let k = 0; k < n; k++) {
          const hh = 6 + R.r() * 16;
          const lean = (R.r() - 0.5) * 12;
          const xx = x + (k - n / 2) * 2.2;
          g += `M${f(xx - 1.2)},${f(y)}Q${f(xx + lean * 0.4)},${f(y - hh * 0.6)} ${f(xx + lean)},${f(y - hh)}Q${f(xx + lean * 0.3 + 0.8)},${f(y - hh * 0.5)} ${f(xx + 1.2)},${f(y)}Z`;
        }
      }
      s += `<path fill="${o.grassColor || o.top}" d="${g}"/>`;
    }
    if (o.rim) s += `<path d="${ridgeLine(R)}" fill="none" stroke="${o.rim}" stroke-width="1.5" stroke-opacity=".5"/>`;
    return { svg: s, R };
  }

  /* ---------- тополя (теректер) ---------- */
  function poplars(o) {
    const r = mulberry(o.seed);
    let s = `<defs><linearGradient id="${o.id}-g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${o.ground[0]}"/><stop offset="1" stop-color="${o.ground[1]}"/></linearGradient></defs>`;
    let full = '', half = '', trunks = '';
    const rows = o.rows;
    rows.forEach((row) => {
      const [y, count, hmin, hmax, x0, x1] = row;
      for (let c = 0; c < count; c++) {
        const x = x0 + (c / count) * (x1 - x0) + (r() - 0.5) * 14;
        const h = hmin + r() * (hmax - hmin);
        const w = h * (0.09 + r() * 0.04);
        const top = y - h, mid = y - h * 0.45, bot = y - h * 0.06;
        const j = () => (r() - 0.5) * w * 0.25;
        full += `M${f(x)},${f(top)}C${f(x + w * 0.7 + j())},${f(top + h * 0.12)} ${f(x + w * 1.05 + j())},${f(mid - h * 0.15)} ${f(x + w + j())},${f(mid)}C${f(x + w * 0.95)},${f(mid + h * 0.25)} ${f(x + w * 0.5)},${f(bot)} ${f(x)},${f(bot)}C${f(x - w * 0.5)},${f(bot)} ${f(x - w * 0.95)},${f(mid + h * 0.25)} ${f(x - w + j())},${f(mid)}C${f(x - w * 1.05 + j())},${f(mid - h * 0.15)} ${f(x - w * 0.7 + j())},${f(top + h * 0.12)} ${f(x)},${f(top)}Z`;
        half += `M${f(x + w * 0.1)},${f(top + h * 0.04)}C${f(x + w * 0.7)},${f(top + h * 0.14)} ${f(x + w * 1.0)},${f(mid - h * 0.15)} ${f(x + w * 0.95)},${f(mid)}C${f(x + w * 0.9)},${f(mid + h * 0.25)} ${f(x + w * 0.5)},${f(bot)} ${f(x + w * 0.1)},${f(bot)}C${f(x + w * 0.35)},${f(mid)} ${f(x + w * 0.3)},${f(top + h * 0.3)} ${f(x + w * 0.1)},${f(top + h * 0.04)}Z`;
        trunks += `M${f(x - 1.4)},${f(bot - 2)}L${f(x + 1.4)},${f(bot - 2)}L${f(x + 1.8)},${f(y)}L${f(x - 1.8)},${f(y)}Z`;
      }
    });
    s += `<path fill="${o.trunk}" d="${trunks}"/><path fill="${o.leafA}" d="${full}"/><path fill="${o.leafB}" d="${half}"/>`;
    const gy = rows[rows.length - 1][0] - 2;
    s += `<path fill="url(#${o.id}-g)" d="M${X0},${gy}Q400,${gy - 14} 800,${gy - 4}T${X1},${gy - 8}L${X1},${gy + 900}L${X0},${gy + 900}Z"/>`;
    return { svg: s };
  }

  /* ---------- облака ---------- */
  function clouds(o) {
    const r = mulberry(o.seed);
    let s = `<defs><filter id="${o.id}-f" x="-30%" y="-80%" width="160%" height="260%">
      <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="4" seed="${o.seed}" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="70" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation="5"/></filter></defs>`;
    let shade = '', light = '';
    o.items.forEach(([cx, cy, w, h]) => {
      const n = 7 + Math.floor(r() * 6);
      for (let k = 0; k < n; k++) {
        const t = k / (n - 1) - 0.5;
        const ex = cx + t * w + (r() - 0.5) * w * 0.15;
        const rx = w * (0.14 + r() * 0.14) * (1 - Math.abs(t) * 0.8);
        const ry = h * (0.35 + r() * 0.45) * (1 - Math.abs(t) * 0.9);
        const ey = cy - ry * 0.4 + (r() - 0.5) * h * 0.2;
        shade += `<ellipse cx="${f(ex)}" cy="${f(ey + ry * 0.35)}" rx="${f(rx * 1.05)}" ry="${f(ry * 0.8)}"/>`;
        light += `<ellipse cx="${f(ex - 4)}" cy="${f(ey)}" rx="${f(rx)}" ry="${f(ry)}"/>`;
      }
    });
    s += `<g filter="url(#${o.id}-f)" opacity="${o.opacity || 0.9}"><g fill="${o.shade}">${shade}</g><g fill="${o.light}">${light}</g></g>`;
    return { svg: s };
  }

  /* ---------- озеро ---------- */
  function lake(o) {
    const id = o.id, y0 = o.y;
    let s = `<defs>
      <linearGradient id="${id}-w" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="900">
        ${o.stops.map(([off, c]) => `<stop offset="${off}" stop-color="${c}"/>`).join('')}
      </linearGradient>
      <filter id="${id}-blur" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="2.5 1"/></filter>
      <linearGradient id="${id}-fade" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y0 + 60}">
        <stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
    </defs>`;
    s += `<rect x="${X0}" y="${y0}" width="${X1 - X0}" height="1400" fill="url(#${id}-w)"/>`;
    if (o.reflect) {
      const R = o.reflect;
      let p = `M${X0},${y0}`;
      for (let i = 0; i <= N; i++) {
        const y = R.ys[i];
        const ry = y < y0 ? y0 + (y0 - y) * 0.55 : y0;
        p += `L${f(R.xs[i])},${f(ry)}`;
      }
      p += `L${X1},${y0}Z`;
      s += `<path d="${p}" fill="${o.reflectColor}" opacity=".32" filter="url(#${id}-blur)"/>`;
    }
    // тонкая линия дальнего берега
    s += `<rect x="${X0}" y="${y0}" width="${X1 - X0}" height="60" fill="url(#${id}-fade)" opacity=".55"/>`;
    // горизонтальные полосы ряби
    const r = mulberry(o.seed || 11);
    let rp = '';
    for (let k = 0; k < 90; k++) {
      const yy = y0 + 8 + Math.pow(r(), 1.6) * (900 - y0);
      const xx = X0 + r() * (X1 - X0);
      const w = 40 + r() * 260 * ((yy - y0) / (900 - y0) + 0.3);
      rp += `M${f(xx)},${f(yy)}h${f(w)}`;
    }
    s += `<path d="${rp}" stroke="#ffffff" stroke-opacity=".18" stroke-width="1" fill="none"/>`;
    return { svg: s };
  }

  /* ---------- белый пароход ---------- */
  function shipShape(id) {
    let win1 = '', win2 = '';
    for (let i = 0; i < 16; i++) win1 += `<rect x="${30 + i * 9}" y="-33" width="5" height="5" rx="1"/>`;
    for (let i = 0; i < 11; i++) win2 += `<rect x="${58 + i * 8.5}" y="-48" width="4" height="4" rx="1"/>`;
    return `
      <linearGradient id="${id}-hull" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d8e1e9"/>
      </linearGradient>
      <linearGradient id="${id}-side" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2b4058" stop-opacity=".18"/>
      </linearGradient>
      <g id="${id}">
        <line x1="40" y1="-38" x2="40" y2="-92" stroke="#7d8d9c" stroke-width="1.2"/>
        <line x1="166" y1="-63" x2="166" y2="-98" stroke="#7d8d9c" stroke-width="1.2"/>
        <path d="M2,-24 L40,-92 L166,-98 L200,-26" fill="none" stroke="#9aa8b5" stroke-width=".6"/>
        <path d="M166,-98 l12,3 l-12,3z" fill="#c4544f"/>
        <path d="M0,-24 L201,-24 L193,-7 Q188,0 179,0 L21,0 Q10,0 6,-9 Z" fill="url(#${id}-hull)"/>
        <path d="M0,-24 L201,-24 L193,-7 Q188,0 179,0 L21,0 Q10,0 6,-9 Z" fill="url(#${id}-side)"/>
        <path d="M7,-7 L193,-7 Q188,0 179,0 L21,0 Q12,0 7,-7Z" fill="#2c4a6a"/>
        <rect x="6" y="-10" width="188" height="2" fill="#c4544f"/>
        <rect x="22" y="-39" width="154" height="16" fill="#fbfcfb"/>
        <rect x="22" y="-26" width="154" height="3" fill="#e3e9ee"/>
        <g fill="#4b6d8f">${win1}</g>
        <line x1="16" y1="-39.5" x2="184" y2="-39.5" stroke="#c9d3dc" stroke-width="1"/>
        <rect x="50" y="-53" width="108" height="14" fill="#ffffff"/>
        <rect x="50" y="-42" width="108" height="3" fill="#e3e9ee"/>
        <g fill="#4b6d8f">${win2}</g>
        <ellipse cx="62" cy="-55" rx="9" ry="2.6" fill="#f2f2ee" stroke="#c9d3dc" stroke-width=".6"/>
        <ellipse cx="146" cy="-55" rx="9" ry="2.6" fill="#f2f2ee" stroke="#c9d3dc" stroke-width=".6"/>
        <rect x="128" y="-64" width="28" height="11" fill="#ffffff"/>
        <rect x="131" y="-61" width="22" height="3" fill="#4b6d8f"/>
        <path d="M88,-53 L91,-82 L108,-82 L111,-53 Z" fill="#f3efe6"/>
        <path d="M103,-53 L105,-82 L108,-82 L111,-53 Z" fill="#000" opacity=".07"/>
        <rect x="90.6" y="-82" width="17.6" height="6" fill="#2c4a6a"/>
        <rect x="90.1" y="-74" width="18.4" height="2.6" fill="#c4544f"/>
      </g>`;
  }

  function lakeFx(o) {
    const r = mulberry(o.seed || 5);
    let s = `<defs>${shipShape(o.id + '-ship')}</defs>`;
    // блики
    let g = '';
    for (let k = 0; k < (o.glints || 150); k++) {
      const yy = o.y + 6 + Math.pow(r(), 1.3) * (900 - o.y);
      const near = (yy - o.y) / (900 - o.y);
      const sun = r() < 0.45;
      const xx = sun ? o.sunX + (r() - 0.5) * (80 + near * 360) : X0 + r() * (X1 - X0);
      const w = (3 + r() * 14) * (0.4 + near * 1.6);
      g += `<line class="glint" x1="${f(xx)}" y1="${f(yy)}" x2="${f(xx + w)}" y2="${f(yy)}" style="animation-delay:-${f(r() * 6)}s;animation-duration:${f(3 + r() * 4)}s"/>`;
    }
    s += `<g stroke="#ffffff" stroke-linecap="round" stroke-width="1.6">${g}</g>`;
    // пароход
    s += `<g id="${o.id}-boat">
      <g class="ship-reflect" opacity=".22" transform="scale(1,-0.75)"><use href="#${o.id}-ship"/></g>
      <path class="wake" d="M4,-1 Q-70,3 -220,10 M8,1 Q-60,8 -200,22" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.3" stroke-dasharray="14 10"/>
      <use href="#${o.id}-ship"/>
      <g class="smoke" fill="#ffffff">
        <circle cx="99" cy="-88" r="5"/><circle cx="99" cy="-88" r="5"/><circle cx="99" cy="-88" r="5"/><circle cx="99" cy="-88" r="5"/>
      </g>
    </g>`;
    return { svg: s };
  }

  function mount(el, svg) {
    if (typeof el === 'string') el = document.getElementById(el);
    if (el) el.innerHTML = svg;
    return el;
  }

  window.Scenery = { mountains, forest, poplars, clouds, lake, lakeFx, shipShape, mount, mulberry, X0, X1 };
})();
