/* Handwritten signature loader.
   Loads a subset of Caveat Bold, converts the word into glyph contours, and
   reveals the ink along each contour at constant "pen speed" — you see the
   writing, never the pen. Swap SHARED FONT below for a different hand, then
   re-subset it to keep the download small. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, a = {}) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };

  let fontPromise;
  function loadFont() {
    if (!fontPromise) fontPromise = new Promise((res, rej) => opentype.load('shared/Caveat-Bold.ttf', (e, f) => e ? rej(e) : res(f)));
    return fontPromise;
  }

  // Build an SVG of the word. Returns { svg, contours:[{path,len}], fill }
  async function buildSignature(word, opts = {}) {
    const font = await loadFont();
    const size = 200;
    const glyphPaths = font.getPaths(word, 0, 0, size);
    const full = font.getPath(word, 0, 0, size);
    const bb = full.getBoundingBox();
    const pad = size * 0.12;
    const vb = [bb.x1 - pad, bb.y1 - pad, (bb.x2 - bb.x1) + pad * 2, (bb.y2 - bb.y1) + pad * 2];
    const svg = el('svg', { viewBox: vb.join(' '), 'aria-label': word, role: 'img' });
    svg.style.overflow = 'visible';
    const uid = 'sig' + Math.random().toString(36).slice(2, 7);

    const defs = el('defs');
    const mask = el('mask', { id: uid + 'm', maskUnits: 'userSpaceOnUse', x: vb[0] - 50, y: vb[1] - 50, width: vb[2] + 100, height: vb[3] + 100 });
    defs.appendChild(mask);
    const glow = el('filter', { id: uid + 'g', x: '-20%', y: '-40%', width: '140%', height: '180%' });
    glow.innerHTML = `<feGaussianBlur stdDeviation="${opts.glow ?? 6}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>`;
    defs.appendChild(glow);
    svg.appendChild(defs);

    const contours = [];
    const strokeW = size * 0.11;
    glyphPaths.forEach(gp => {
      const d = gp.toPathData(2);
      d.split(/(?=M)/).filter(s => s.trim().length > 4).forEach(sub => {
        const p = el('path', { d: sub, fill: 'none', stroke: '#fff', 'stroke-width': strokeW, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        mask.appendChild(p);
        contours.push({ path: p });
      });
    });

    const fill = el('path', { d: full.toPathData(2), fill: 'currentColor', mask: `url(#${uid}m)` });
    if (opts.glowOn === true) fill.setAttribute('filter', `url(#${uid}g)`);
    svg.appendChild(fill);
    return { svg, contours, fill, mask, setStatic() { fill.removeAttribute('mask'); } };
  }

  // Animate the reveal. Must be in the DOM so getTotalLength works.
  function write(sig, duration = 2600) {
    let total = 0;
    sig.contours.forEach(c => { c.len = (typeof c.path.getTotalLength === 'function' ? c.path.getTotalLength() : 0) || 120; total += c.len; });
    let t = 0;
    const anims = sig.contours.map(c => {
      c.path.style.strokeDasharray = c.len + ' ' + (c.len + 10);
      c.path.style.strokeDashoffset = c.len;
      // only half the outline length is needed to cover a stroke (outline goes out and back)
      const d = Math.max(60, (c.len / total) * duration);
      const a = c.path.animate([{ strokeDashoffset: c.len }, { strokeDashoffset: 0 }],
        { duration: d, delay: t, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'forwards' });
      t += d * 0.82; // slight overlap = fluid hand
      return a;
    });
    return { finished: Promise.all(anims.map(a => a.finished)), finish() { anims.forEach(a => a.finish()); } };
  }

  window.Signature = { buildSignature, write, loadFont };
})();
