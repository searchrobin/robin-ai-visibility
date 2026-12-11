/* Search Robin extension UI — shared by Robin AI Visibility and Robin Page Inspector */
(() => {
  const SR = (window.SR = window.SR || {});
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  SR.esc = esc;

  SR.score = (cats) => {
    let got = 0, tot = 0;
    const per = cats.map((c) => {
      let g = 0, t = 0;
      c.items.forEach((i) => {
        if (i.status === 'info') return;
        const w = i.weight || 1;
        t += w;
        g += w * (i.status === 'pass' ? 1 : i.status === 'warn' ? 0.5 : 0);
      });
      got += g; tot += t;
      return t ? Math.round((g / t) * 100) : 100;
    });
    return { total: tot ? Math.round((got / tot) * 100) : 100, per };
  };

  SR.grade = (s) =>
    s >= 85 ? ['Looking <em>strong</em>', 'Great work. Only a few small wins left.']
    : s >= 65 ? ['Good, with <em>room to grow</em>', 'Fix the red items first, then the amber ones.']
    : s >= 40 ? ['Needs <em>some work</em>', 'A few things are holding this page back.']
    : ['Needs <em>urgent attention</em>', 'Big issues found. Start with the red items.'];

  SR.ctaUrl = (campaign, content) =>
    `https://searchrobin.com/book-a-call/?utm_source=chrome-extension&utm_medium=extension&utm_campaign=${campaign}&utm_content=${content}`;

  SR.siteUrl = (campaign, content) =>
    `https://searchrobin.com/?utm_source=chrome-extension&utm_medium=extension&utm_campaign=${campaign}&utm_content=${content}`;

  const tally = (cats) => {
    const t = { pass: 0, warn: 0, fail: 0 };
    cats.forEach((c) => c.items.forEach((i) => { if (t[i.status] !== undefined) t[i.status]++; }));
    return t;
  };
  SR.tally = tally;

  const header = (cfg) => `
    <header class="sr-head">
      <a class="sr-logo" href="${SR.siteUrl(cfg.campaign, 'logo')}" target="_blank" rel="noopener">
        <span class="sr-logo-mark"></span>
        <span class="sr-logo-text"><b>${esc(cfg.name)}</b><small>by Search Robin</small></span>
      </a>
      <a class="sr-by" href="${SR.siteUrl(cfg.campaign, 'header')}" target="_blank" rel="noopener">searchrobin.com</a>
    </header>`;

  const footer = (cfg) => `
    <div class="sr-foot">Free tool by <a href="${SR.siteUrl(cfg.campaign, 'footer')}" target="_blank" rel="noopener">Search Robin</a> · Runs in your browser. Nothing is sent to us.</div>`;

  const statusLabel = { pass: 'Passed', warn: 'Worth fixing', fail: 'Fix this', info: 'Info' };

  const itemHtml = (i) => `
    <details>
      <summary><span class="dot ${i.status}" title="${statusLabel[i.status]}"></span>
        <span>${esc(i.title)}<small>${esc(i.summary || '')}</small></span></summary>
      <div class="sr-ans">
        ${i.explain ? `<p>${esc(i.explain)}</p>` : ''}
        ${i.details && i.details.length ? `<ul>${i.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
        ${i.status !== 'pass' && i.status !== 'info' && i.fix ? `<div class="sr-fix"><b>How to fix:</b> ${esc(i.fix)}</div>` : ''}
      </div>
    </details>`;

  const ogHtml = (og) => og ? `
    <div class="sr-og">
      ${og.image ? `<img src="${esc(og.image)}" alt="" referrerpolicy="no-referrer">` : `<div class="noimg">No share image set</div>`}
      <div class="t"><small>${esc(og.domain)}</small><b>${esc(og.title || 'No share title')}</b><p>${esc(og.description || 'No share description')}</p></div>
    </div>` : '';

  SR.render = (app, cfg, res) => {
    const order = { fail: 0, warn: 1, pass: 2, info: 3 };
    res.categories.forEach((c) => c.items.sort((a, b) => order[a.status] - order[b.status]));
    const sc = SR.score(res.categories);
    const t = tally(res.categories);
    const [grade, sub] = SR.grade(sc.total);
    let d = 0;
    const rv = () => `class="reveal" style="animation-delay:${(d++ * 0.07).toFixed(2)}s"`;
    app.innerHTML = `${header(cfg)}
    <main class="sr-wrap">
      <div ${rv()}><div class="sr-eyebrow">${esc(cfg.eyebrow)}</div></div>
      <div class="sr-card sr-score reveal" style="animation-delay:${(d++ * 0.07).toFixed(2)}s">
        <div class="sr-ring"><svg viewBox="0 0 104 104"><circle class="trk" cx="52" cy="52" r="46"/><circle class="val" cx="52" cy="52" r="46" stroke-dasharray="289.03" stroke-dashoffset="289.03"/></svg>
          <div class="num"><b data-count="${sc.total}">0</b><small>out of 100</small></div></div>
        <div class="sr-score-txt">
          <div class="sr-grade">${grade}</div>
          <div class="sr-host" title="${esc(res.url)}">${esc(res.host)}</div>
          <div class="sr-tally"><span><i class="dot fail"></i>${t.fail} to fix</span><span><i class="dot warn"></i>${t.warn} worth fixing</span><span><i class="dot pass"></i>${t.pass} passed</span></div>
        </div>
      </div>
      <p class="sr-note reveal" style="margin-top:10px;animation-delay:${(d++ * 0.07).toFixed(2)}s">${esc(sub)}</p>
      <ul class="sr-metrics reveal" style="animation-delay:${(d++ * 0.07).toFixed(2)}s">
        ${res.categories.map((c, k) => `<li data-jump="sec-${k}"><strong>${sc.per[k]}<small>/100</small></strong>${esc(c.name)}<div class="sr-bar"><i data-w="${sc.per[k]}"></i></div></li>`).join('')}
      </ul>
      <div class="sr-actions reveal" style="animation-delay:${(d++ * 0.07).toFixed(2)}s">
        <button class="sr-btn2" id="sr-hl">Highlight on page</button>
        <button class="sr-btn2" id="sr-pdf">Export PDF report</button>
      </div>
      ${res.categories.map((c, k) => `
        <section class="sr-sec reveal" id="sec-${k}" style="animation-delay:${(d++ * 0.07).toFixed(2)}s">
          <div class="sr-sec-head"><h2 class="sr-h2">${esc(c.name)}</h2><span>${sc.per[k]}/100</span></div>
          ${c.intro ? `<p class="sr-note">${esc(c.intro)}</p>` : ''}
          ${c.og ? ogHtml(c.og) : ''}
          <div class="sr-faq">${c.items.map(itemHtml).join('')}</div>
        </section>`).join('')}
      <div class="sr-cta reveal" style="animation-delay:${(d++ * 0.07).toFixed(2)}s">
        <h3>${esc(cfg.ctaTitle)}</h3>
        <p>${esc(cfg.ctaText)}</p>
        <a class="sr-btn" href="${SR.ctaUrl(cfg.campaign, 'popup-cta')}" target="_blank" rel="noopener">Get a free audit <i></i></a>
      </div>
      ${footer(cfg)}
    </main>`;

    requestAnimationFrame(() => setTimeout(() => {
      const ring = app.querySelector('.sr-ring .val');
      ring.style.strokeDashoffset = String(289.03 * (1 - sc.total / 100));
      app.querySelectorAll('.sr-bar i').forEach((b) => (b.style.width = b.dataset.w + '%'));
      const n = app.querySelector('[data-count]');
      const end = +n.dataset.count, t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / 1300);
        n.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 250));

    app.querySelectorAll('[data-jump]').forEach((li) => li.addEventListener('click', () => {
      document.getElementById(li.dataset.jump).scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  };

  const loading = (app, cfg) => {
    app.innerHTML = `${header(cfg)}<main class="sr-wrap"><div class="sr-loading">
      <div class="bird"></div><div class="track"><i></i></div><p id="sr-step">${esc(cfg.steps[0])}</p>
      <span class="sr-note">Everything runs in your browser.</span></div></main>`;
    let k = 0;
    return setInterval(() => {
      k = (k + 1) % cfg.steps.length;
      const el = document.getElementById('sr-step');
      if (el) el.textContent = cfg.steps[k];
    }, 900);
  };

  const empty = (app, cfg, title, text) => {
    app.innerHTML = `${header(cfg)}<main class="sr-wrap"><div class="sr-empty reveal">
      <div class="sr-eyebrow">${esc(cfg.eyebrow)}</div>
      <h2 class="sr-h2">${title}</h2><p class="sr-lead">${esc(text)}</p>
      <div class="sr-cta"><h3>${esc(cfg.ctaTitle)}</h3><p>${esc(cfg.ctaText)}</p>
      <a class="sr-btn" href="${SR.ctaUrl(cfg.campaign, 'empty-cta')}" target="_blank" rel="noopener">Get a free audit <i></i></a></div>
      ${footer(cfg)}</div></main>`;
  };

  SR.initPopup = async (cfg) => {
    const app = document.getElementById('app');
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !/^https?:/i.test(tab.url || '') || /^https:\/\/(chrome|chromewebstore)\.google\.com\/webstore|chromewebstore\.google\.com/i.test(tab.url || '')) {
      return empty(app, cfg, 'Open a website <em>to check it</em>', 'This tool works on normal web pages. Open any site, then click the robin again.');
    }
    const timer = loading(app, cfg);
    let res;
    try {
      res = await cfg.run(tab);
    } catch (e) {
      clearInterval(timer);
      return empty(app, cfg, 'We couldn’t <em>read this page</em>', 'Some pages block extensions (like the Chrome Web Store or browser settings). Try reloading the page, or open a different site.');
    }
    clearInterval(timer);
    const host = new URL(tab.url).host;
    res.url = tab.url; res.host = host; res.title = tab.title; res.scannedAt = new Date().toISOString();
    SR.render(app, cfg, res);

    let on = false;
    const hl = document.getElementById('sr-hl');
    hl.addEventListener('click', async () => {
      on = !on;
      try {
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: SR.highlightInPage, args: [cfg.highlightMode, on] });
        hl.classList.toggle('is-on', on);
        hl.textContent = on ? 'Turn off highlights' : 'Highlight on page';
      } catch (e) { on = !on; }
    });
    document.getElementById('sr-pdf').addEventListener('click', async () => {
      const sc = SR.score(res.categories);
      await chrome.storage.local.set({ sr_report: { cfg: { name: cfg.name, eyebrow: cfg.eyebrow, campaign: cfg.campaign, ctaTitle: cfg.ctaTitle, ctaText: cfg.ctaText }, res, score: sc } });
      chrome.tabs.create({ url: chrome.runtime.getURL('report.html') });
    });
  };

  /* Injected into the page. Must stay self-contained. */
  SR.highlightInPage = (mode, on) => {
    const KEY = 'data-sr-hl';
    document.querySelectorAll('[' + KEY + ']').forEach((n) => n.remove());
    document.querySelectorAll('.sr-hl-o').forEach((n) => { n.classList.remove('sr-hl-o', 'sr-hl-red', 'sr-hl-amb', 'sr-hl-ok'); });
    if (!on) return 'off';
    const st = document.createElement('style');
    st.setAttribute(KEY, '');
    st.textContent = `.sr-hl-o{outline:2px solid #F54F2A!important;outline-offset:2px!important}
      .sr-hl-amb{outline:2px dashed #F5B92A!important}.sr-hl-red{outline:2px dashed #F54F2A!important}.sr-hl-ok{outline:2px solid #4CC38A!important}
      .sr-hl-tag{position:absolute;z-index:2147483646;font:600 11px/1 Poppins,Arial,sans-serif;color:#fff;background:#F54F2A;padding:4px 7px;border-radius:999px;pointer-events:none;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.35)}
      .sr-hl-tag.amb{background:#F5B92A;color:#111}.sr-hl-tag.ok{background:#4CC38A;color:#0b0b0b}.sr-hl-tag.dark{background:#111;border:1px solid #333}
      .sr-hl-bar{position:fixed;z-index:2147483647;right:16px;bottom:16px;display:flex;align-items:center;gap:10px;background:#0E0E0E;border:1px solid #262626;color:#fff;font:500 13px/1.2 Poppins,Arial,sans-serif;padding:10px 12px 10px 14px;border-radius:999px;box-shadow:0 12px 30px rgba(0,0,0,.45)}
      .sr-hl-bar i{width:20px;height:17px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 134 111'%3E%3Cpath fill='%23F54F2A' d='M1 110L62 26C68 16 76 6 86 2C92 0 98 0 104 1C109 2 113 5 117 9L121 13L134 16L119 25C117 27 116 31 116 35L116 72C116 86 110 97 99 104C91 109 82 110 72 110Z'/%3E%3C/svg%3E") no-repeat center/contain}
      .sr-hl-bar button{all:unset;cursor:pointer;background:#F54F2A;color:#fff;border-radius:999px;padding:6px 12px;font:600 12px Poppins,Arial,sans-serif}`;
    document.head.appendChild(st);
    const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const tag = (el, text, cls) => {
      if (!vis(el)) return;
      const r = el.getBoundingClientRect();
      const t = document.createElement('div');
      t.setAttribute(KEY, '');
      t.className = 'sr-hl-tag ' + (cls || '');
      t.textContent = text;
      t.style.left = Math.max(4, r.left + window.scrollX - 4) + 'px';
      t.style.top = Math.max(4, r.top + window.scrollY - 12) + 'px';
      document.body.appendChild(t);
    };
    const mark = (el, cls) => { el.classList.add('sr-hl-o'); if (cls) el.classList.add(cls); };
    let n = 0;
    const h1s = document.querySelectorAll('h1');
    document.querySelectorAll('h1,h2,h3').forEach((h) => {
      if (!vis(h)) return;
      const lvl = h.tagName;
      const bad = lvl === 'H1' && h1s.length > 1;
      mark(h, bad ? 'sr-hl-red' : '');
      tag(h, lvl + (bad ? ' (extra H1)' : ''), lvl === 'H1' ? '' : 'dark');
      n++;
    });
    if (mode === 'ai') {
      const qre = /\?\s*$|^(what|how|why|when|where|who|which|can|does|do|is|are|should|will)\b/i;
      document.querySelectorAll('h2,h3,h4').forEach((h) => { if (qre.test(h.textContent.trim()) && vis(h)) { tag(h, 'Question heading ✓', 'ok'); } });
      document.querySelectorAll('main ul, main ol, article ul, article ol, table').forEach((l) => {
        if (!vis(l) || l.closest('nav,header,footer')) return;
        mark(l, 'sr-hl-ok'); tag(l, l.tagName === 'TABLE' ? 'Table ✓' : 'List ✓', 'ok'); n++;
      });
    } else {
      document.querySelectorAll('img').forEach((im) => {
        if (!vis(im) || (im.width < 24 && im.height < 24)) return;
        if (!im.hasAttribute('alt') || !im.getAttribute('alt').trim()) { mark(im, 'sr-hl-red'); tag(im, 'Missing alt text'); n++; }
      });
      document.querySelectorAll('a[rel]').forEach((a) => {
        const rel = (a.getAttribute('rel') || '').toLowerCase();
        const m = ['nofollow', 'sponsored', 'ugc'].filter((x) => rel.includes(x));
        if (m.length && vis(a)) { mark(a, 'sr-hl-amb'); tag(a, m.join(' + '), 'amb'); n++; }
      });
    }
    const bar = document.createElement('div');
    bar.setAttribute(KEY, '');
    bar.className = 'sr-hl-bar';
    bar.innerHTML = '<i></i><span>Search Robin highlights: ' + n + '</span><button type="button">Turn off</button>';
    bar.querySelector('button').addEventListener('click', () => {
      document.querySelectorAll('[' + KEY + ']').forEach((x) => x.remove());
      document.querySelectorAll('.sr-hl-o').forEach((x) => x.classList.remove('sr-hl-o', 'sr-hl-red', 'sr-hl-amb', 'sr-hl-ok'));
    });
    document.body.appendChild(bar);
    return 'on:' + n;
  };
})();
