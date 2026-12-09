/* Interactive ASCII field — flowing noise of characters that bends, brightens
   and turns green around the cursor. Click sends a shockwave ripple. */
(function () {
  const RAMP = ' .·:-=+*≡#%@';
  function AsciiField(canvas, opts = {}) {
    const ctx = canvas.getContext('2d');
    const cell = opts.cell || 14;
    let W, H, cols, rows, dpr, colors;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, inside: false };
    const ripples = [];
    let running = true, last = 0;

    function readColors() {
      const cs = getComputedStyle(document.documentElement);
      colors = { fg: cs.getPropertyValue('--ascii-fg').trim() || '#3a3f3b', acc: cs.getPropertyValue('--acc').trim() || '#5f5', hot: cs.getPropertyValue('--fg').trim() };
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / (cell * 0.62)); rows = Math.ceil(H / cell);
      ctx.font = `700 ${cell - 2}px 'JetBrains Mono', monospace`;
      ctx.textBaseline = 'top';
    }
    const host = opts.host || canvas.parentElement;
    host.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top; if (!mouse.inside) { mouse.x = mouse.tx; mouse.y = mouse.ty; } mouse.inside = true; });
    host.addEventListener('pointerleave', () => { mouse.inside = false; });
    host.addEventListener('pointerdown', e => { const r = canvas.getBoundingClientRect(); ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: 0 }); });

    function noise(x, y, t) {
      return (Math.sin(x * 0.09 + t * 0.6) + Math.sin(y * 0.13 - t * 0.4) + Math.sin((x + y) * 0.05 + t * 0.3) + Math.sin(Math.hypot(x - cols * .7, y - rows * .3) * 0.12 - t * 0.9)) / 4;
    }

    function frame(now) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (now - last < 33) return; // ~30fps
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const t = now / 1000;
      mouse.x += (mouse.tx - mouse.x) * 0.18; mouse.y += (mouse.ty - mouse.y) * 0.18;
      ctx.clearRect(0, 0, W, H);
      const cw = cell * 0.62;
      const R = 170;
      for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].t += dt; if (ripples[i].t > 1.6) ripples.splice(i, 1); }
      for (let y = 0; y < rows; y++) {
        const py = y * cell;
        for (let x = 0; x < cols; x++) {
          const px = x * cw;
          let v = noise(x, y, t) * 0.5 + 0.5; // 0..1
          v = v * v * 0.55;
          let hot = 0;
          if (mouse.inside) {
            const dx = px - mouse.x, dy = py - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
            if (d < R) { hot = 1 - d / R; hot = hot * hot; v += hot * 0.9; }
          }
          for (const rp of ripples) {
            const d = Math.hypot(px - rp.x, py - rp.y), front = rp.t * 700, w = 50;
            const k = Math.max(0, 1 - Math.abs(d - front) / w) * (1 - rp.t / 1.6);
            if (k > 0) { v += k; hot = Math.max(hot, k); }
          }
          if (v < 0.09) continue;
          const ch = RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))];
          if (hot > 0.04) {
            ctx.globalAlpha = Math.min(1, 0.25 + hot * 1.1);
            ctx.fillStyle = hot > 0.75 ? colors.hot : colors.acc;
          } else {
            ctx.globalAlpha = Math.min(1, v * 1.1);
            ctx.fillStyle = colors.fg;
          }
          ctx.fillText(ch, px, py);
        }
      }
      ctx.globalAlpha = 1;
    }

    readColors(); resize();
    window.addEventListener('resize', resize);
    new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    document.fonts && document.fonts.ready.then(resize);
    requestAnimationFrame(frame);
    return { stop() { running = false; }, start() { if (!running) { running = true; requestAnimationFrame(frame); } } };
  }
  window.AsciiField = AsciiField;
})();
