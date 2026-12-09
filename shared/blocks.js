/* Renders blog blocks → HTML. Shared by Blog.html and Admin preview. */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function inline(s) {
    let t = esc(s);
    const codes = [];
    t = t.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, u) => `<a href="${u}" target="_blank" rel="noopener">${a}</a>`);
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
    t = t.replace(/\n/g, '<br>');
    t = t.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code class="inl">${codes[i]}</code>`);
    return t;
  }

  const KW = /\b(const|let|var|function|return|if|else|for|while|import|from|export|default|class|new|async|await|def|in|of|try|catch|throw|true|false|null|undefined|None|True|False|package|func|struct|type|interface|public|private|static|void|int|string|fn|use|mut|impl|self|this|print|lambda|with|as|yield)\b/g;
  function highlight(code) {
    const out = []; let i = 0; const src = String(code || '');
    const re = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/g;
    let m;
    const plain = s => esc(s).replace(KW, '<span class="tk-k">$1</span>').replace(/\b(\d+(\.\d+)?)\b/g, '<span class="tk-n">$1</span>').replace(/\b([a-zA-Z_]\w*)(?=\()/g, '<span class="tk-f">$1</span>');
    while ((m = re.exec(src))) {
      out.push(plain(src.slice(i, m.index)));
      out.push(m[1] ? `<span class="tk-c">${esc(m[1])}</span>` : `<span class="tk-s">${esc(m[2])}</span>`);
      i = re.lastIndex;
    }
    out.push(plain(src.slice(i)));
    return out.join('');
  }

  function ytId(url) {
    const m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : null;
  }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } }

  function block(b) {
    switch (b.type) {
      case 'paragraph': return b.text ? `<p>${inline(b.text)}</p>` : '';
      case 'heading': return `<h${b.level === 3 ? 3 : 2}>${inline(b.text)}</h${b.level === 3 ? 3 : 2}>`;
      case 'image': return b.src ? `<figure class="${b.size || ''}"><img src="${esc(b.src)}" alt="${esc(b.alt || b.caption || '')}">${b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ''}</figure>` : '';
      case 'gallery': return (b.images || []).length ? `<figure><div class="gallery">${b.images.map(s => `<img src="${esc(s)}" alt="">`).join('')}</div>${b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ''}</figure>` : '';
      case 'code': return `<div class="code"><div class="bar"><span>${esc(b.lang || 'code')}</span><button onclick="navigator.clipboard.writeText(this.closest('.code').querySelector('pre').innerText);this.textContent='copied ✓';setTimeout(()=>this.textContent='copy',1200)">copy</button></div><pre><code>${highlight(b.code)}</code></pre></div>`;
      case 'quote': return `<blockquote>${inline(b.text)}${b.cite ? `<cite>${esc(b.cite)}</cite>` : ''}</blockquote>`;
      case 'callout': return `<div class="callout ${b.tone === 'warn' ? 'warn' : ''}"><span class="ci">${b.tone === 'warn' ? '[!]' : '[i]'}</span><div>${inline(b.text)}</div></div>`;
      case 'list': { const t = b.ordered ? 'ol' : 'ul'; return `<${t}>${(b.items || []).filter(Boolean).map(i => `<li>${inline(i)}</li>`).join('')}</${t}>`; }
      case 'divider': return '<hr>';
      case 'embed': { const id = ytId(b.url); return id ? `<figure><div class="embed"><iframe src="https://www.youtube.com/embed/${id}" allowfullscreen></iframe></div>${b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ''}</figure>` : (b.url ? `<p><a href="${esc(b.url)}" target="_blank">${esc(b.url)}</a></p>` : ''); }
      case 'link': return b.url ? `<a class="linkcard" href="${esc(b.url)}" target="_blank" rel="noopener"><div><div class="lt">${esc(b.title || host(b.url))}</div>${b.desc ? `<div class="ld">${esc(b.desc)}</div>` : ''}<div class="lu">${esc(host(b.url))}</div></div><span class="la">↗</span></a>` : '';
      default: return '';
    }
  }

  function readingTime(blocks) {
    const words = (blocks || []).map(b => [b.text, b.code, (b.items || []).join(' ')].join(' ')).join(' ').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 220));
  }

  window.Blocks = { render: blocks => (blocks || []).map(block).join('\n'), inline, esc, readingTime, highlight };
})();
