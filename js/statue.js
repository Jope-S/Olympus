/* Olympus statue: composites per-muscle finishes onto a canvas from the label maps.
   Label map pixels: R = main group (0 = body without a group), G = neighbour group, B = blend weight. */
(function () {
  const O = window.O;
  const W = 1024, H = 2048;
  const FIN = ['untrained', 'wood', 'stone', 'iron', 'marble', 'gold', 'olympian'];
  const cache = {}; // key view-name -> Uint8ClampedArray
  const pending = {};

  // Some hosts (sandboxed previews) block reading pixels from image files. Then the same
  // images are read from an embedded copy (js/imgdata.js), loaded only when needed.
  let embedded = null;
  function loadEmbedded() {
    if (embedded) return embedded;
    embedded = new Promise((res, rej) => {
      if (O.IMGDATA) return res();
      const sc = document.createElement('script'); sc.src = 'js/imgdata.js';
      sc.onload = () => (O.IMGDATA ? res() : rej(new Error('no image data')));
      sc.onerror = () => rej(new Error('no image data'));
      document.head.appendChild(sc);
    });
    return embedded;
  }
  function readImage(url) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement('canvas'); c.width = W; c.height = H;
          const x = c.getContext('2d', { willReadFrequently: true });
          x.drawImage(img, 0, 0, W, H);
          res(x.getImageData(0, 0, W, H).data);
        } catch (e) { rej(e); }
      };
      img.onerror = () => rej(new Error('Could not load ' + url));
      img.src = url;
    });
  }
  function loadPixels(src) {
    if (cache[src]) return Promise.resolve(cache[src]);
    if (pending[src]) return pending[src];
    const key = src.replace('img/', '');
    pending[src] = (O.IMGDATA ? readImage(O.IMGDATA[key]) : readImage(src))
      .catch(() => loadEmbedded().then(() => readImage(O.IMGDATA[key])))
      .then((d) => { cache[src] = d; delete pending[src]; return d; }, (e) => { delete pending[src]; throw e; });
    return pending[src];
  }
  const finSrc = (view, f) => 'img/' + view + '-' + f + '.webp';
  const labSrc = (view) => 'img/' + view + '-labels.png';

  // tiers: map groupId -> finish index (0 untrained, 1..6 tiers); base: finish index for body without a group
  O.Statue = function (canvas) {
    this.canvas = canvas; canvas.width = W; canvas.height = H;
    this.ctx = canvas.getContext('2d');
    this.view = 'front';
    this.sel = 0;
    this.out = this.ctx.createImageData(W, H);
    this.token = 0;
  };
  O.Statue.prototype.render = async function (view, finishByGroup, baseFinish, selectedGroupId) {
    const tok = ++this.token;
    this.view = view;
    const need = new Set([baseFinish]);
    const map = new Uint8Array(20);
    map[0] = baseFinish;
    O.GROUPS.forEach((g, i) => { map[i + 1] = finishByGroup[g.id] || 0; need.add(map[i + 1]); });
    const sel = selectedGroupId ? O.GROUP_INDEX[selectedGroupId] : 0;
    for (const k in cache) if (k.indexOf('/' + view + '-') < 0) delete cache[k]; // keep memory low on phones
    const lab = await loadPixels(labSrc(view));
    const fins = {};
    await Promise.all([...need].map((f) => loadPixels(finSrc(view, FIN[f])).then((p) => (fins[f] = p))));
    if (tok !== this.token) return;
    this.lab = lab;
    const out = this.out.data;
    const n = W * H * 4;
    for (let i = 0; i < n; i += 4) {
      const l1 = lab[i], l2 = lab[i + 1], w = lab[i + 2];
      const a = fins[map[l1]];
      let r, g, b;
      if (w === 255 || map[l1] === map[l2]) { r = a[i]; g = a[i + 1]; b = a[i + 2]; }
      else {
        const c = fins[map[l2]], wf = w / 255, wc = 1 - wf;
        r = a[i] * wf + c[i] * wc; g = a[i + 1] * wf + c[i + 1] * wc; b = a[i + 2] * wf + c[i + 2] * wc;
      }
      if (sel) {
        // focus: selected group stays bright, rest dims
        const s = (l1 === sel ? w : l2 === sel ? 255 - w : 0) / 255;
        const k = 0.42 + 0.58 * s;
        const lift = 14 * s;
        r = r * k + lift; g = g * k + lift; b = b * k + lift;
      }
      out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = 255;
    }
    this.ctx.putImageData(this.out, 0, 0);
  };
  // returns group id under a client point, or null
  O.Statue.prototype.hit = function (clientX, clientY) {
    if (!this.lab) return null;
    const r = this.canvas.getBoundingClientRect();
    // canvas uses object-fit: contain inside its box
    const scale = Math.min(r.width / W, r.height / H);
    const dw = W * scale, dh = H * scale;
    const x = Math.floor((clientX - r.left - (r.width - dw) / 2) / scale);
    const y = Math.floor((clientY - r.top - (r.height - dh) / 2) / scale);
    if (x < 0 || y < 0 || x >= W || y >= H) return null;
    // search a small radius so thin parts are easy to tap
    let best = 0;
    for (let rad = 0; rad <= 18 && !best; rad += 6) {
      for (let dy = -rad; dy <= rad && !best; dy += 6) for (let dx = -rad; dx <= rad && !best; dx += 6) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const i = (yy * W + xx) * 4;
        const l = this.lab[i + 2] >= 128 ? this.lab[i] : this.lab[i + 1];
        if (l) best = l;
      }
    }
    return best ? O.GROUPS[best - 1].id : null;
  };
  O.preloadStatue = function (view) {
    loadPixels(labSrc(view)).catch(() => {});
  };
  O.FINISHES = FIN;
})();
