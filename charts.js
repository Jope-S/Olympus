/* Small SVG charts in greyscale. */
(function () {
  const O = window.O;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  O.esc = esc;

  // points: [{x: 'YYYY-MM-DD', y: number, label?}], opts: {yFmt, yMin, yMax, bands (tier bands), height}
  O.lineChart = function (points, opts) {
    opts = opts || {};
    const Wd = 340, Ht = opts.height || 180, pl = 34, pr = 10, pt = 12, pb = 24;
    if (!points.length) return '<div class="empty">Nothing logged yet.</div>';
    const xs = points.map((p) => O.parse(p.x).getTime());
    let x0 = Math.min(...xs), x1 = Math.max(...xs);
    if (x1 === x0) { x0 -= 864e5 * 3; x1 += 864e5 * 3; }
    let y0 = opts.yMin != null ? opts.yMin : Math.min(...points.map((p) => p.y));
    let y1 = opts.yMax != null ? opts.yMax : Math.max(...points.map((p) => p.y));
    if (y1 === y0) { y0 -= 1; y1 += 1; }
    const padY = (y1 - y0) * 0.08; if (opts.yMin == null) y0 -= padY; if (opts.yMax == null) y1 += padY;
    const X = (t) => pl + ((t - x0) / (x1 - x0)) * (Wd - pl - pr);
    const Y = (v) => pt + (1 - (v - y0) / (y1 - y0)) * (Ht - pt - pb);
    let s = `<svg class="chart" viewBox="0 0 ${Wd} ${Ht}" preserveAspectRatio="none" role="img">`;
    if (opts.bands) {
      // tier bands every 5 levels
      for (let t = 0; t < 6; t++) {
        const a = t * 5, b = a + 5;
        if (b < y0 || a > y1) continue;
        const ya = Y(Math.max(a, y0)), yb = Y(Math.min(b, y1));
        s += `<rect x="${pl}" y="${yb}" width="${Wd - pl - pr}" height="${ya - yb}" fill="rgba(255,255,255,${t % 2 ? 0.035 : 0.0})"/>`;
        s += `<text x="${Wd - pr - 2}" y="${(ya + yb) / 2 + 3}" text-anchor="end" class="ct dim">${O.TIERS[t].name}</text>`;
      }
    }
    // grid
    for (let i = 0; i <= 3; i++) {
      const v = y0 + ((y1 - y0) * i) / 3;
      const y = Y(v);
      s += `<line x1="${pl}" x2="${Wd - pr}" y1="${y}" y2="${y}" class="grid"/>`;
      if (!opts.bands) s += `<text x="${pl - 4}" y="${y + 3}" text-anchor="end" class="ct">${esc(opts.yFmt ? opts.yFmt(v) : Math.round(v))}</text>`;
    }
    s += `<text x="${pl}" y="${Ht - 6}" class="ct">${O.fmtDate(points[0].x)}</text>`;
    s += `<text x="${Wd - pr}" y="${Ht - 6}" text-anchor="end" class="ct">${O.fmtDate(points[points.length - 1].x)}</text>`;
    const d = points.map((p, i) => (i ? 'L' : 'M') + X(xs[i]).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ');
    const area = d + ` L${X(xs[xs.length - 1]).toFixed(1)} ${Ht - pb} L${X(xs[0]).toFixed(1)} ${Ht - pb} Z`;
    s += `<path d="${area}" class="area"/><path d="${d}" class="line"/>`;
    if (points.length <= 40) points.forEach((p, i) => (s += `<circle cx="${X(xs[i]).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="2.6" class="dot"/>`));
    return s + '</svg>';
  };

  // bars: [{label, value}]
  O.barChart = function (bars, opts) {
    opts = opts || {};
    const Wd = 340, Ht = opts.height || 150, pb = 22, pt = 14;
    if (!bars.length) return '<div class="empty">Nothing logged yet.</div>';
    const max = Math.max(1, ...bars.map((b) => b.value));
    const bw = (Wd - 8) / bars.length;
    let s = `<svg class="chart" viewBox="0 0 ${Wd} ${Ht}" preserveAspectRatio="none">`;
    bars.forEach((b, i) => {
      const h = (b.value / max) * (Ht - pb - pt);
      const x = 4 + i * bw + bw * 0.15;
      s += `<rect x="${x}" y="${Ht - pb - h}" width="${bw * 0.7}" height="${Math.max(h, b.value ? 1.5 : 0)}" rx="2" class="bar"/>`;
      if (b.value) s += `<text x="${x + bw * 0.35}" y="${Ht - pb - h - 3}" text-anchor="middle" class="ct">${Math.round(b.value)}</text>`;
      if (bars.length <= 14 || i % 2 === 0) s += `<text x="${x + bw * 0.35}" y="${Ht - 7}" text-anchor="middle" class="ct dim">${esc(b.label)}</text>`;
    });
    return s + '</svg>';
  };

  // radar: [{label, value(0-30), avg?}]
  O.radar = function (items, avg) {
    const S = 400, c = S / 2, R = 122;
    const n = items.length;
    const pt = (i, v) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; const r = (v / 30) * R; return [c + Math.cos(a) * r, c + Math.sin(a) * r]; };
    let s = `<svg class="chart radar" viewBox="0 0 ${S} ${S}">`;
    for (let t = 1; t <= 6; t++) {
      const ring = items.map((_, i) => pt(i, t * 5).map((v) => v.toFixed(1)).join(',')).join(' ');
      s += `<polygon points="${ring}" class="ring${t === 6 ? ' outer' : ''}"/>`;
    }
    items.forEach((it, i) => {
      const [x, y] = pt(i, 30);
      s += `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" class="grid"/>`;
      const [lx, ly] = pt(i, 34.5);
      const anchor = Math.abs(lx - c) < 8 ? 'middle' : lx > c ? 'start' : 'end';
      s += `<text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="${anchor}" class="ct${it.behind ? ' strong' : ''}">${esc(it.label)}</text>`;
    });
    if (avg != null) s += `<circle cx="${c}" cy="${c}" r="${((avg / 30) * R).toFixed(1)}" class="avg"/>`;
    const poly = items.map((it, i) => pt(i, Math.max(0.3, it.value)).map((v) => v.toFixed(1)).join(',')).join(' ');
    s += `<polygon points="${poly}" class="shape"/>`;
    items.forEach((it, i) => { const [x, y] = pt(i, Math.max(0.3, it.value)); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" class="dot"/>`; });
    return s + '</svg>';
  };
})();
