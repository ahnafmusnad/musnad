(function () {
  const S = window.SiteStore;
  let data = S.load();
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const root = document.documentElement;

  /* ---------- theme ---------- */
  const savedTheme = localStorage.getItem('musnad.theme') || data.settings.theme || 'dark';
  root.dataset.theme = savedTheme;
  function toggleTheme() {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t; localStorage.setItem('musnad.theme', t);
    $('#tbtn').textContent = t === 'dark' ? '◑' : '◐';
  }

  /* ---------- render ---------- */
  function render() {
    const p = data.profile;
    const [first, ...rest] = p.name.split(' ');
    const last = rest.pop() || '';
    $('#name').innerHTML = `
      <span class="row"><span class="glitch" data-text="${esc(first)}">${esc(first)}</span></span>
      <span class="row"><span class="thin">${esc(rest.join(' '))}</span></span>
      <span class="row"><span class="glitch" data-text="${esc(last)}">${esc(last)}</span><span class="dot">.</span></span>`;
    $('#tagline').textContent = p.tagline;
    $('#loc').textContent = p.location;
    $('#avail').innerHTML = p.available ? '<span class="live"></span>open to collab' : 'heads down';
    $('#handle').textContent = '~/' + (p.handle || 'me');
    $('#promptUser').textContent = (p.handle || 'guest') + '@' + (p.alias || 'site').toLowerCase();
    renderPhoto();

    $('#stats').innerHTML = data.stats.map(s => {
      const m = String(s.value).match(/^(\d+)(.*)$/);
      return `<div class="stat"><span class="v" data-count="${m ? m[1] : ''}">${m ? '0' : esc(s.value)}${m && m[2] ? `<sup>${esc(m[2])}</sup>` : ''}</span><span class="l">${esc(s.label)}</span></div>`;
    }).join('');

    $('#aboutBig').innerHTML = esc(p.bio.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.'))
      .replace(/(Linux|Arch|laptop)/, '<em>$1</em>');
    $('#aboutChips').innerHTML = data.skills.flatMap(g => g.items).slice(0, 6).map(s => `<span class="chip">${esc(s)}</span>`).join('');

    $('#termBody').innerHTML = [
      `<span class="g">➜</span> <span class="a">~</span> whoami`,
      esc(p.name) + ` <span class="d">(aka ${esc(p.alias)})</span>`,
      `<span class="g">➜</span> <span class="a">~</span> cat /etc/os-release | grep NAME`,
      `NAME="Arch Linux" <span class="d"># btw</span>`,
      `<span class="g">➜</span> <span class="a">~</span> echo $CURRENTLY`,
      esc(p.currently),
      `<span class="g">➜</span> <span class="a">~</span> uptime --since`,
      `coding for ${esc((data.stats[0] || {}).value || '')} years <span class="d">· load avg: caffeine</span>`,
      `<span class="g">➜</span> <span class="a">~</span> <span class="caret"></span>`
    ].join('\n');

    $('#projs').innerHTML = data.projects.slice(0, 3).map(pr => `
      <div class="proj"><div class="shot">${pr.image ? `<img src="${esc(pr.image)}" alt="${esc(pr.title)}" loading="lazy">` : '<div class="ph" style="height:100%">project shot</div>'}</div>
      <div class="pl"><b>${esc(pr.title)}</b><span>${esc(pr.kind || pr.tags.join(' · '))}</span></div></div>`).join('');
    $('#projCount').textContent = String(data.projects.length).padStart(2, '0') + ' projects';

    $('#ach').innerHTML = data.achievements.slice(0, 3).map(a => `<li><span class="dt">${esc(a.date)}</span><div><b>${esc(a.title)}</b><span>${esc(a.org !== a.date ? a.org : a.desc)}</span></div></li>`).join('');

    $('#skg').innerHTML = data.skills.map(g => `<div><div class="gl">${esc(g.group)}</div><div class="chips">${g.items.map(i => `<span class="chip">${esc(i)}</span>`).join('')}</div></div>`).join('');
    $('#bars').innerHTML = data.learning.map(l => `<div class="bar"><div class="bl"><span>${esc(l.label)}</span><span>${l.pct}%</span></div><div class="bt"><i style="--p:${l.pct}%"></i></div></div>`).join('');

    const posts = data.posts.filter(p => p.published).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
    $('#posts').innerHTML = posts.length ? posts.map(po => `<li><a href="#blog/${esc(po.slug)}"><span class="pd">${new Date(po.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span><div><div class="pt">${esc(po.title)}</div><div class="pe">${esc(po.excerpt)}</div></div><span class="pa">→</span></a></li>`).join('')
      : '<li style="padding:20px 0;color:var(--fg-3);font:13px var(--mono)">// no posts yet</li>';

    $('#ints').innerHTML = data.interests.map(i => `<div class="int"><b>${esc(i.label)}</b>${i.note ? `<span>${esc(i.note)}</span>` : ''}</div>`).join('');

    const email = data.contacts.find(c => c.label === 'email');
    $('#mail').innerHTML = `${esc(email ? email.value : 'say hi')} <span class="cp">copy</span>`;
    $('#mail').href = email ? email.url : '#';
    $('#socials').innerHTML = data.contacts.filter(c => c.label !== 'email').map(c => `<a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.label)} <span class="ar">↗</span></a>`).join('');
    $('#year').textContent = new Date().getFullYear();
  }

  /* ---------- photo slot ---------- */
  function renderPhoto() {
    const ph = $('#photo');
    const src = data.profile.photo || 'assets/portrait.jpg';
    ph.querySelector('.slot').innerHTML = src ? `<img src="${src}" alt="${esc(data.profile.name)}">`
      : `<div class="ph">[ your photo ]<br>click or drop an image<br><span style="opacity:.6">4:5 portrait works best</span></div>`;
  }
  function setPhotoFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const img = new Image();
    img.onload = () => {
      const max = 900, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      data.profile.photo = c.toDataURL('image/jpeg', 0.85);
      S.save(data); renderPhoto(); toast('photo saved ✓');
    };
    img.src = URL.createObjectURL(file);
  }
  function wirePhoto() {
    const ph = $('#photo'), input = $('#photoInput');
    ph.addEventListener('click', () => input.click());
    input.addEventListener('change', () => setPhotoFile(input.files[0]));
    ph.addEventListener('dragover', e => { e.preventDefault(); ph.classList.add('drag'); });
    ph.addEventListener('dragleave', () => ph.classList.remove('drag'));
    ph.addEventListener('drop', e => { e.preventDefault(); ph.classList.remove('drag'); setPhotoFile(e.dataTransfer.files[0]); });
  }

  /* ---------- text scramble ---------- */
  function scrambler(el, words) {
    const chars = '!<>-_\\/[]{}=+*^?#01';
    let i = 0;
    function to(text) {
      const from = el.textContent, len = Math.max(from.length, text.length), q = [];
      for (let n = 0; n < len; n++) { const s = Math.floor(Math.random() * 20), e = s + Math.floor(Math.random() * 20); q.push({ f: from[n] || '', t: text[n] || '', s, e }); }
      let fr = 0;
      return new Promise(res => {
        (function tick() {
          let out = '', done = 0;
          for (const c of q) {
            if (fr >= c.e) { done++; out += c.t; }
            else if (fr >= c.s) out += `<span style="opacity:.5">${chars[Math.floor(Math.random() * chars.length)]}</span>`;
            else out += c.f;
          }
          el.innerHTML = out;
          if (done === q.length) res(); else { fr++; requestAnimationFrame(tick); }
        })();
      });
    }
    (async function loop() { while (true) { await to(words[i++ % words.length]); await new Promise(r => setTimeout(r, 2200)); } })();
  }

  /* ---------- clock / status ---------- */
  function clock() {
    const tz = data.profile.timezone || 'Asia/Dhaka';
    const f = () => { $('#clock').textContent = new Date().toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' }); };
    f(); setInterval(f, 1000);
  }

  /* ---------- count-up ---------- */
  function countUp(el) {
    const target = +el.dataset.count; if (!target) return;
    const sup = el.querySelector('sup'); const supH = sup ? sup.outerHTML : '';
    const t0 = performance.now(), d = 1400;
    (function tick(now) { const k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 4);
      el.innerHTML = Math.round(target * e) + supH; if (k < 1) requestAnimationFrame(tick); })(t0);
  }

  /* ---------- scroll reveals ---------- */
  function reveals() {
    const check = () => {
      document.querySelectorAll('[data-rv]:not(.in)').forEach(el => {
        if (el.getBoundingClientRect().top < innerHeight * 0.9) {
          el.classList.add('in');
          el.querySelectorAll('[data-count]').forEach(countUp);
        }
      });
    };
    window._rvCheck = check;
    addEventListener('scroll', () => { $('.nav').classList.toggle('scrolled', scrollY > 20); check(); }, { passive: true });
    addEventListener('resize', check);
  }

  /* ---------- ticker ---------- */
  function ticker() {
    const track = $('#tickerTrack');
    if (!track) return;
    const items = [...new Set([...data.skills.flatMap(g => g.items), ...data.learning.map(l => l.label)])].slice(0, 12);
    if (!items.length) return;
    const run = items.map(t => `<span>${esc(t)}</span><i>∗</i>`).join('');
    track.innerHTML = run + run;   // duplicated so translateX(-50%) loops seamlessly
  }

  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800); }

  /* ---------- loader: write → fly into nav logo ---------- */
  async function intro() {
    const word = data.profile.signature || 'Musnad';
    const logoSig = await Signature.buildSignature(word, { glowOn: false });
    logoSig.setStatic(); $('#logo').appendChild(logoSig.svg);
    const footSig = await Signature.buildSignature(word, { glowOn: false });
    footSig.setStatic(); $('#fsig').appendChild(footSig.svg);

    const skip = !data.settings.showLoader || sessionStorage.getItem('musnad.seen') && location.hash === '#skip';
    const loader = $('#loader');
    if (!data.settings.showLoader) { loader.remove(); start(); return; }

    const sig = await Signature.buildSignature(word, { glow: 5 });
    $('#loaderSig').appendChild(sig.svg);
    const pct = $('#lpct');
    const w = Signature.write(sig, 2900);
    const t0 = performance.now();
    (function tick(n) { const k = Math.min(1, (n - t0) / 3100); pct.textContent = String(Math.round(k * 100)).padStart(3, ' '); if (k < 1) requestAnimationFrame(tick); })(t0);
    let skipped = false;
    loader.addEventListener('click', () => { skipped = true; w.finish(); }, { once: true });
    await w.finished;
    if (!skipped) await new Promise(r => setTimeout(r, 450));

    // FLIP: fly the big signature into the nav logo
    const from = $('#loaderSig').getBoundingClientRect();
    const to = $('#logo').getBoundingClientRect();
    const sx = to.width / from.width;
    const fill = sig.fill; fill.removeAttribute('filter');
    loader.classList.add('out');
    document.body.classList.add('ready-pre');
    const anim = $('#loaderSig').animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${to.left - from.left}px, ${to.top - from.top + (to.height - from.height * sx) / 2}px) scale(${sx})` }
    ], { duration: 1100, easing: 'cubic-bezier(.75,0,.15,1)', fill: 'forwards' });
    setTimeout(start, 500);
    await anim.finished;
    $('#logo').classList.remove('hidden');
    loader.remove();
    sessionStorage.setItem('musnad.seen', '1');
  }

  let started = false;
  function start() {
    if (started) return; started = true;
    $('#logo').classList.remove('hidden');
    document.body.classList.remove('locked');
    document.body.classList.add('ready');
    AsciiField($('#ascii'), { host: $('.ascii-panel') });
    scrambler($('#scr'), data.profile.rotating);
    setTimeout(() => window._rvCheck && window._rvCheck(), 600);
  }


  /* ---------- motion: progress, cursor, magnetics, tilt ---------- */
  function motion() {
    const mm = typeof window.matchMedia === 'function' ? window.matchMedia.bind(window) : () => ({ matches: false });
    const reduce = mm('(prefers-reduced-motion: reduce)').matches;
    const barEl = $('#progress');
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      barEl.style.width = (h > 0 ? Math.min(1, scrollY / h) * 100 : 0) + '%';
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();
    if (reduce) return;

    const fine = mm('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;

    const dot = $('#cursor'), ring = $('#cursorRing');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      document.body.classList.toggle('cursor-hot', !!e.target.closest('a, button, .photo, [data-magnetic]'));
    }, { passive: true });
    (function loop() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();

    document.querySelectorAll('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform = `translate(${dx * 9}px, ${dy * 9}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    const portrait = $('#portrait'), hero = portrait && portrait.closest('.hero');
    if (hero) {
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - .5;
        const dy = (e.clientY - r.top) / r.height - .5;
        portrait.style.transform = `perspective(1000px) rotateY(${dx * 5}deg) rotateX(${-dy * 5}deg) translate3d(${dx * -8}px, ${dy * -8}px, 0)`;
      });
      hero.addEventListener('pointerleave', () => { portrait.style.transform = ''; });
    }
  }

  /* ---------- keyboard ---------- */
  addEventListener('keydown', e => {
    if (e.target.matches('input, textarea')) return;
    const map = { a: '#about', p: '#work', b: '#writing', c: '#contact' };
    if (e.key === 't') toggleTheme();
    else if (map[e.key]) { const el = document.querySelector(map[e.key]); window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 80, behavior: 'smooth' }); }
  });

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    $('#tbtn').textContent = root.dataset.theme === 'dark' ? '◑' : '◐';
    $('#tbtn').addEventListener('click', toggleTheme);
    render(); wirePhoto(); clock(); reveals(); ticker(); motion();
    $('#mail').addEventListener('click', e => {
      if (e.target.classList.contains('cp')) { e.preventDefault(); navigator.clipboard.writeText(data.contacts.find(c => c.label === 'email').value); toast('email copied ✓'); }
    });
    intro().catch(err => { console.warn(err); $('#loader') && $('#loader').remove(); start(); });
    S.onChange(d => { data = d; render(); ticker(); });
  });
})();
