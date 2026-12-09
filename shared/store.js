/* Site data store — everything the site shows lives here.
   Will be edited through the Admin dashboard, persisted to localStorage. */
(function () {
  const KEY = 'musnad.site.v2';
  const uid = () => Math.random().toString(36).slice(2, 9);

  const defaults = {
    settings: {
      adminPassword: 'musnad',
      showLoader: true,
      theme: 'light'
    },
    profile: {
      name: 'Ahnaf Abrar Musnad',
      signature: 'Musnad',
      alias: 'NAAD',
      handle: 'ahnafmusnad',
      role: 'Student · Developer · Linux enthusiast',
      rotating: ['web apps', 'terminal tools', 'Django backends', 'things that break', 'my Arch install'],
      tagline: 'A student who\'s passionate about tech, programming, gaming, and Linux distributions. I use Arch, btw.',
      location: 'Chattogram, Bangladesh',
      timezone: 'Asia/Dhaka',
      available: true,
      currently: 'Learning penetration testing & kernel internals',
      bio: 'I am a student from Chattogram, Bangladesh, immersing myself in the world of technology. After the annual exam of class seven, my father bought me a laptop — and from then, there was no stopping me. Four years of coding, 25+ Linux distros later, and still breaking things to understand them.',
      photo: 'assets/portrait.jpg'
    },
    stats: [
      { id: uid(), value: '4+', label: 'years coding' },
      { id: uid(), value: '25+', label: 'distros hopped' },
      { id: uid(), value: '300+', label: 'books, series & anime' }
    ],
    achievements: [
      { id: uid(), title: 'Three non-government scholarships', org: 'Chittagong Ideal School', date: '2013–2014', desc: 'Earned 3 non-government scholarships during primary school.' },
      { id: uid(), title: 'Academic excellence', org: 'Ongoing', date: 'Ongoing', desc: 'Consistent high grades throughout school, plus multiple academic awards.' }
    ],
    skills: [
      { id: uid(), group: 'frontend', items: ['React', 'Vue', 'Tailwind CSS', 'JavaScript', 'HTML', 'CSS'] },
      { id: uid(), group: 'backend', items: ['Python', 'Django'] },
      { id: uid(), group: 'system', items: ['Arch Linux', 'Bash', 'Git'] }
    ],
    learning: [
      { id: uid(), label: 'Penetration testing', pct: 35 },
      { id: uid(), label: 'Kernel development', pct: 30 },
      { id: uid(), label: 'DevOps engineering', pct: 25 },
      { id: uid(), label: 'AI prompting', pct: 20 }
    ],
    projects: [
      { id: uid(), title: 'Kobramusic', kind: 'Terminal music player', desc: 'A terminal music player built on Textual that respects your RAM — local files and YouTube in one queue, synced lyrics, artwork and a real visualiser.', tags: ['Python', 'Textual', 'libmpv', 'yt-dlp'], image: 'assets/proj-kobramusic.jpg', year: '2026', link: '' },
      { id: uid(), title: 'The Museum of Almost', kind: 'Full-stack website', desc: 'A five-wing virtual museum of documented historical near-misses — Django backend, mood-first hand-built frontend.', tags: ['Python', 'Django', 'Vanilla JS'], image: 'assets/proj-museum.jpg', year: '2026', link: '' },
      { id: uid(), title: 'Zero-framework portfolio', kind: 'Portfolio', desc: 'Built with raw, vanilla web tech — zero frameworks, zero build step. But I don\'t like Vanilla OS!!', tags: ['HTML', 'CSS', 'Vanilla JS'], image: 'assets/proj-portfolio.jpg', year: '2026', link: 'https://muzie-dev.vercel.app' }
    ],
    posts: [
      { id: uid(), title: 'Hello, world — why I rebuilt my site (again)', slug: 'hello-world', date: '2026-12-01', published: true, excerpt: 'A new home, an admin panel, and a promise to actually write things down.', tags: ['meta'], blocks: [{ id: uid(), type: 'paragraph', text: 'Every developer eventually builds their own corner of the internet. This is mine.' }] },
      { id: uid(), title: '25 distros later: what distro-hopping actually taught me', slug: 'distro-hopping', date: '2026-11-14', published: true, excerpt: 'From Ubuntu to Arch to NixOS and back.', tags: ['linux'], blocks: [{ id: uid(), type: 'paragraph', text: 'Draft.' }] }
    ],
    interests: [
      { id: uid(), label: 'Minecraft & Fortnite', note: 'how I disconnect' },
      { id: uid(), label: 'UFC', note: 'never miss a card' },
      { id: uid(), label: 'Books, series, anime', note: '300+ finished' },
      { id: uid(), label: 'Distro-hopping', note: 'a hobby in itself' },
      { id: uid(), label: 'Chess', note: 'slow games, sharp focus' }
    ],
    contacts: [
      { id: uid(), label: 'email', value: 'ahnafabrarmusnad@gmail.com', url: 'mailto:ahnafabrarmusnad@gmail.com' },
      { id: uid(), label: 'github', value: '@ahnafmusnad', url: 'https://github.com/ahnafmusnad' },
      { id: uid(), label: 'instagram', value: '@_.ahnaf_abrar._', url: 'https://www.instagram.com/_.ahnaf_abrar._/' }
    ]
  };

  function deepMerge(base, over) {
    if (Array.isArray(base)) return Array.isArray(over) ? over : base;
    if (base && typeof base === 'object') {
      const out = { ...base };
      if (over && typeof over === 'object') for (const k in over) out[k] = k in base ? deepMerge(base[k], over[k]) : over[k];
      return out;
    }
    return over === undefined ? base : over;
  }

  const Store = {
    KEY, uid,
    defaults: () => JSON.parse(JSON.stringify(defaults)),
    load() {
      try { const raw = localStorage.getItem(KEY); if (raw) return deepMerge(Store.defaults(), JSON.parse(raw)); } catch (e) {}
      return Store.defaults();
    },
    save(data) {
      try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
      catch (e) { alert('Storage is full — try a smaller image.'); return false; }
    },
    reset() { localStorage.removeItem(KEY); },
    onChange(fn) { window.addEventListener('storage', e => { if (e.key === KEY) fn(Store.load()); }); }
  };
  window.SiteStore = Store;
})();
