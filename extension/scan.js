/* Robin AI Visibility — page scanner. Injected into the active tab; must stay self-contained. */
async function srScanAI() {
  const origin = location.origin;
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => Array.from(r.querySelectorAll(s));
  const meta = (n) => (q(`meta[name="${n}" i]`) || q(`meta[property="${n}" i]`))?.getAttribute('content')?.trim() || '';
  const inChrome = (el) => !!el.closest('nav,header,footer,[role=navigation],[role=banner],[role=contentinfo]');
  const words = (t) => (t || '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const short = (s, n = 90) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

  const get = async (path, method = 'GET') => {
    try {
      const c = new AbortController();
      const t = setTimeout(() => c.abort(), 7000);
      const r = await fetch(path.startsWith('http') ? path : origin + path, { method, signal: c.signal, credentials: 'omit', redirect: 'follow', cache: 'no-store' });
      clearTimeout(t);
      const text = method === 'GET' && r.ok ? (await r.text()).slice(0, 300000) : '';
      return { ok: r.ok, status: r.status, text, ct: r.headers.get('content-type') || '', xr: r.headers.get('x-robots-tag') || '', url: r.url };
    } catch (e) { return { ok: false, status: 0, text: '', ct: '', xr: '' }; }
  };
  const [robots, llms, self] = await Promise.all([get('/robots.txt'), get('/llms.txt'), get(location.href, 'HEAD')]);

  /* ---------- robots.txt ---------- */
  const groups = [];
  if (robots.ok && !/text\/html/i.test(robots.ct)) {
    let cur = null, lastUA = false;
    robots.text.split(/\r?\n/).forEach((raw) => {
      const line = raw.replace(/#.*/, '').trim();
      const i = line.indexOf(':');
      if (!line || i < 0) return;
      const k = line.slice(0, i).trim().toLowerCase(), v = line.slice(i + 1).trim();
      if (k === 'user-agent') {
        if (!cur || !lastUA) { cur = { uas: [], rules: [] }; groups.push(cur); }
        cur.uas.push(v.toLowerCase()); lastUA = true;
      } else {
        lastUA = false;
        if (cur && (k === 'allow' || k === 'disallow')) cur.rules.push({ allow: k === 'allow', path: v });
      }
    });
  }
  const path = location.pathname + location.search;
  const rx = (p) => new RegExp('^' + p.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\$(?=$)/, '$').replace(/\$(?!$)/g, '\\$'));
  const canCrawl = (bot) => {
    const b = bot.toLowerCase();
    let best = '', match = [];
    groups.forEach((g) => g.uas.forEach((u) => {
      if (u !== '*' && b.includes(u)) { if (u.length > best.length) { best = u; match = []; } if (u === best) match.push(g); }
    }));
    if (!best) match = groups.filter((g) => g.uas.includes('*'));
    const rules = match.flatMap((g) => g.rules).filter((r) => r.path);
    let win = null;
    rules.forEach((r) => {
      let ok = false;
      try { ok = rx(r.path).test(path); } catch (e) {}
      if (!ok) return;
      if (!win || r.path.length > win.path.length || (r.path.length === win.path.length && r.allow)) win = r;
    });
    return { allowed: !win || win.allow, rule: win ? (win.allow ? 'Allow: ' : 'Disallow: ') + win.path : '', group: best || (match.length ? '*' : '') };
  };

  const searchBots = [['Googlebot', 'Google Search and AI Overviews'], ['Bingbot', 'Bing and Microsoft Copilot']];
  const aiSearchBots = [['OAI-SearchBot', 'ChatGPT search'], ['ChatGPT-User', 'ChatGPT when a user asks it to open a page'], ['PerplexityBot', 'Perplexity'], ['Claude-SearchBot', 'Claude search']];
  const trainBots = [['GPTBot', 'OpenAI model training'], ['Google-Extended', 'Gemini model training'], ['ClaudeBot', 'Anthropic model training'], ['Applebot-Extended', 'Apple AI training'], ['CCBot', 'Common Crawl, used by many AI models']];
  const check = (list) => list.map(([b, what]) => ({ b, what, ...canCrawl(b) }));
  const sRes = check(searchBots), aRes = check(aiSearchBots), tRes = check(trainBots);
  const robotsNote = !robots.ok ? (robots.status === 404 ? 'No robots.txt file, so nothing is blocked.' : 'Couldn’t read robots.txt, so this is based on the page only.') : '';
  const line = (r) => `${r.b} (${r.what}): ${r.allowed ? 'allowed' : 'BLOCKED'}${r.rule ? ' by “' + r.rule + '”' : ''}`;

  /* ---------- page signals ---------- */
  const robMeta = [meta('robots'), meta('googlebot'), self.xr].join(',').toLowerCase();
  const noindex = /noindex|none/.test(robMeta);
  const nosnippet = /nosnippet|max-snippet\s*:\s*0(?!\d)/.test(robMeta);
  const dataNos = qa('[data-nosnippet]').reduce((n, el) => n + words(el.innerText), 0);

  /* JSON-LD */
  const objs = []; let ldErr = 0;
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) return o.forEach(walk);
    objs.push(o);
    if (o['@graph']) walk(o['@graph']);
    Object.values(o).forEach((v) => { if (v && typeof v === 'object' && v !== o['@graph']) walk(v); });
  };
  qa('script[type="application/ld+json"]').forEach((s) => { try { walk(JSON.parse(s.textContent)); } catch (e) { ldErr++; } });
  const typesOf = (o) => [].concat(o['@type'] || []).map(String);
  const allTypes = [...new Set(objs.flatMap(typesOf).concat(qa('[itemtype]').map((e) => (e.getAttribute('itemtype') || '').split('/').pop())))].filter(Boolean);
  const orgRe = /Organization|LocalBusiness|Corporation|Store|Restaurant|Dentist|Physician|Clinic|Attorney|LegalService|Plumber|Electrician|Contractor|AutoRepair|AutoDealer|Agency|ProfessionalService|MedicalBusiness|HomeAndConstructionBusiness|FinancialService|RealEstateAgent|Hotel|Locksmith|MovingCompany|HVACBusiness|RoofingContractor|CleaningService|AutomotiveBusiness|HealthAndBeautyBusiness|NGO|EducationalOrganization/;
  const org = objs.find((o) => typesOf(o).some((t) => orgRe.test(t)));
  const has = (re) => allTypes.some((t) => re.test(t));
  const art = objs.find((o) => typesOf(o).some((t) => /Article|BlogPosting|NewsArticle/.test(t)));

  /* main content */
  const mainEl = q('main,[role=main]') || q('article') || document.body;
  let text = mainEl.innerText || '';
  if (mainEl === document.body) qa('nav,header,footer').forEach((n) => { const t = n.innerText; if (t) text = text.replace(t, ' '); });
  const wc = words(text);
  const heads = qa('h1,h2,h3,h4').filter((h) => !inChrome(h) && h.innerText.trim());
  const h1 = qa('h1').filter((h) => h.innerText.trim());
  const h2 = heads.filter((h) => h.tagName === 'H2');
  const qre = /\?\s*$|^(what|how|why|when|where|who|which|can|does|do|is|are|should|will)\b/i;
  const qHeads = heads.filter((h) => qre.test(h.innerText.trim()));
  const ps = qa('p').filter((p) => !inChrome(p) && words(p.innerText) >= 6);
  const sub = heads.filter((h) => h.tagName !== 'H1').slice(0, 40);
  let direct = 0, measured = 0;
  sub.forEach((h) => {
    const p = ps.find((x) => h.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (!p) return;
    measured++;
    const n = words(p.innerText);
    if (n >= 8 && n <= 70) direct++;
  });
  const lists = qa('ul,ol').filter((l) => !inChrome(l) && l.querySelectorAll('li').length >= 3).length;
  const tables = qa('table').filter((t) => !inChrome(t)).length;
  const faqLike = has(/FAQPage|QAPage/) || qa('details summary').length >= 2 || qHeads.length >= 3;
  const dateMod = meta('article:modified_time') || meta('og:updated_time') || (art && (art.dateModified || art.datePublished)) || meta('article:published_time') || q('time[datetime]')?.getAttribute('datetime') || '';
  const author = meta('author') || (art && (art.author?.name || (Array.isArray(art.author) && art.author[0]?.name) || (typeof art.author === 'string' && art.author))) || q('[rel=author]')?.innerText || q('.author,.byline,[itemprop=author]')?.innerText || '';

  /* entity */
  const siteName = meta('og:site_name') || org?.name || meta('application-name') || '';
  const tel = q('a[href^="tel:"]')?.getAttribute('href')?.slice(4) || org?.telephone || '';
  const addrSchema = org?.address ? (typeof org.address === 'string' ? org.address : [org.address.streetAddress, org.address.addressLocality, org.address.postalCode].filter(Boolean).join(', ')) : '';
  const addrTag = q('address')?.innerText?.trim() || '';
  const links = qa('a[href]').map((a) => ({ h: a.href, t: (a.innerText || '').trim().toLowerCase() }));
  const aboutL = links.find((l) => /about/i.test(l.h) || /^about/.test(l.t));
  const contactL = links.find((l) => /contact/i.test(l.h) || /^contact/.test(l.t));
  const socialRe = /(linkedin\.com|facebook\.com|instagram\.com|twitter\.com|x\.com|youtube\.com|tiktok\.com|pinterest\.com|threads\.net)\//i;
  const sameAs = [].concat(org?.sameAs || []).filter((u) => typeof u === 'string');
  const socialLinks = [...new Set(links.filter((l) => socialRe.test(l.h) && !/share|sharer|intent\//i.test(l.h)).map((l) => new URL(l.h).host.replace('www.', '')))];
  const logo = org?.logo ? (typeof org.logo === 'string' ? org.logo : org.logo.url) : '';

  /* ---------- build checks ---------- */
  const it = (o) => o;
  const blockedS = sRes.filter((r) => !r.allowed), blockedA = aRes.filter((r) => !r.allowed), blockedT = tRes.filter((r) => !r.allowed);

  const crawl = {
    name: 'AI crawler access', intro: 'Can search engines and AI tools reach this page? If they can’t read it, they can’t mention you.',
    items: [
      it({ title: 'Google and Bing can crawl this page', status: blockedS.length ? 'fail' : 'pass', weight: 3,
        summary: blockedS.length ? `${blockedS.map((r) => r.b).join(' and ')} blocked by robots.txt` : robotsNote || 'Not blocked in robots.txt',
        explain: 'Google’s AI Overviews and AI Mode are built from what the normal Googlebot crawls, and Bing powers Copilot. Blocking these hides you from AI answers too.',
        details: sRes.map(line), fix: 'Remove the Disallow rule for these crawlers in your robots.txt file, or ask your web developer to.' }),
      it({ title: 'AI search tools can read this page', status: blockedA.length ? 'fail' : 'pass', weight: 3,
        summary: blockedA.length ? `Blocked: ${blockedA.map((r) => r.b).join(', ')}` : 'ChatGPT, Perplexity and Claude search crawlers are allowed',
        explain: 'These crawlers fetch pages so AI assistants can answer questions and link to sources. If they’re blocked, you won’t be cited.',
        details: aRes.map(line), fix: 'Allow these user agents in robots.txt. Blocking them stops AI search tools from citing your site.' }),
      it({ title: 'AI training crawlers', status: blockedT.length ? 'warn' : 'pass', weight: 1,
        summary: blockedT.length ? `Blocked: ${blockedT.map((r) => r.b).join(', ')}` : 'All allowed',
        explain: 'These crawlers collect content to train AI models. Blocking them is a business choice. Allowing them helps AI models learn about your brand over time. Blocking Google-Extended does not remove you from AI Overviews.',
        details: tRes.map(line), fix: 'If you want AI models to know your business, allow these crawlers in robots.txt. If you blocked them on purpose, you can ignore this.' }),
      it({ title: 'Page can be shown in search and AI answers', status: noindex || nosnippet ? 'fail' : dataNos > 150 ? 'warn' : 'pass', weight: 3,
        summary: noindex ? 'This page is set to noindex' : nosnippet ? 'Snippets are turned off (nosnippet)' : dataNos > 150 ? `${dataNos} words are hidden from snippets` : 'Indexable, snippets allowed',
        explain: 'A noindex tag keeps the page out of Google. A nosnippet rule stops Google quoting the page, which also keeps it out of AI Overviews.',
        details: [robMeta.replace(/^,+|,+$/g, '') ? 'Robots rules found: ' + robMeta.replace(/^,+|,+$/g, '').replace(/,+/g, ', ') : 'No robots meta tag (that’s fine)'],
        fix: 'Remove noindex / nosnippet from this page’s robots meta tag or X-Robots-Tag header, unless you want it hidden.' }),
    ],
  };

  const llmsOk = llms.ok && !/text\/html/i.test(llms.ct) && /^\s*#/m.test(llms.text);
  const schema = {
    name: 'llms.txt & schema', intro: 'Structured data tells machines exactly who you are and what this page is about.',
    items: [
      it({ title: 'Business identity in structured data', status: org ? 'pass' : 'fail', weight: 3,
        summary: org ? `${typesOf(org).join(', ')}: ${org.name || 'no name set'}` : 'No Organization or LocalBusiness schema found',
        explain: 'Organization or LocalBusiness schema states your business name, logo, contact details and profiles in a format AI tools and Google read directly.',
        details: org ? [org.name && 'Name: ' + org.name, org.url && 'URL: ' + org.url, org.telephone && 'Phone: ' + org.telephone, sameAs.length && 'Profiles linked: ' + sameAs.length].filter(Boolean) : [],
        fix: 'Add Organization (or LocalBusiness) schema with your name, logo, URL, phone, address and social profiles. SEO plugins like Rank Math or Yoast can do this.' }),
      it({ title: 'Page type marked up', status: allTypes.filter((t) => !/^(WebSite|WebPage|SearchAction|ReadAction|ImageObject|ListItem|EntryPoint|PropertyValueSpecification|Person|Place|PostalAddress|ContactPoint)$/.test(t)).length ? 'pass' : 'warn', weight: 2,
        summary: allTypes.length ? 'Found: ' + short(allTypes.slice(0, 10).join(', '), 120) : 'No structured data on this page',
        explain: 'Schema like Service, Product, Article, FAQPage or BreadcrumbList explains what the page is, which makes it easier to quote.',
        details: ldErr ? [`${ldErr} schema block(s) have errors and can’t be read`] : [],
        fix: 'Add schema that matches the page: Service for service pages, Article for blog posts, Product for products, FAQPage for FAQs.' }),
      it({ title: 'No broken schema', status: ldErr ? 'fail' : 'pass', weight: 1,
        summary: ldErr ? `${ldErr} JSON-LD block(s) can’t be read` : 'All structured data parses correctly',
        fix: 'Test the page in Google’s Rich Results Test and fix the JSON errors it reports.' }),
      it({ title: 'llms.txt file', status: llmsOk ? 'pass' : 'warn', weight: 1,
        summary: llmsOk ? 'Found at /llms.txt' : llms.status === 404 || !llms.ok ? 'No /llms.txt file' : '/llms.txt exists but doesn’t look like a valid file',
        explain: 'llms.txt is a new, optional file that gives AI tools a short summary of your site and links to your key pages. Google has said it doesn’t use it, but some AI tools do. It’s quick to add.',
        details: llmsOk ? llms.text.split(/\r?\n/).filter(Boolean).slice(0, 4).map((l) => short(l, 80)) : [],
        fix: 'Create a plain text file at yoursite.com/llms.txt: a # heading with your business name, a one-line summary, then a list of your most important pages.' }),
    ],
  };

  const ratio = measured ? direct / measured : 0;
  const content = {
    name: 'Answer-ready content', intro: 'AI tools quote pages that answer questions clearly and get to the point.',
    items: [
      it({ title: 'One clear main heading (H1)', status: h1.length === 1 ? 'pass' : h1.length ? 'warn' : 'fail', weight: 2,
        summary: h1.length === 1 ? short(h1[0].innerText.trim()) : h1.length ? `${h1.length} H1 headings found` : 'No H1 heading',
        details: h1.slice(0, 4).map((h) => short(h.innerText.trim())), fix: 'Give the page exactly one H1 that says what the page is about, in plain words.' }),
      it({ title: 'Content is broken into sections', status: h2.length >= 2 || wc < 250 ? 'pass' : 'warn', weight: 2,
        summary: `${h2.length} H2 subheadings`, details: h2.slice(0, 6).map((h) => short(h.innerText.trim())),
        fix: 'Split the content into sections with clear H2 subheadings, one topic each.' }),
      it({ title: 'Headings ask real questions', status: qHeads.length >= 2 ? 'pass' : qHeads.length === 1 ? 'warn' : 'warn', weight: 2,
        summary: qHeads.length ? `${qHeads.length} question-style heading${qHeads.length > 1 ? 's' : ''}` : 'No question-style headings',
        explain: 'People ask AI tools questions. Headings like “How much does X cost?” match those questions and make your answer easy to lift.',
        details: qHeads.slice(0, 5).map((h) => short(h.innerText.trim())),
        fix: 'Add headings that match what customers ask, like “How much does it cost?” or “How long does it take?”, with a short answer under each.' }),
      it({ title: 'Short, direct answers under headings', status: !measured ? 'warn' : ratio >= 0.6 ? 'pass' : ratio >= 0.3 ? 'warn' : 'fail', weight: 2,
        summary: measured ? `${direct} of ${measured} sections start with a short answer` : 'No sections to measure',
        explain: 'AI answers usually quote 1–3 sentences. Starting each section with a direct answer (under about 60 words) makes it easy to quote you.',
        fix: 'Open each section with a 1–2 sentence answer, then add the detail below it.' }),
      it({ title: 'Lists, tables or FAQs', status: lists + tables >= 1 || faqLike ? 'pass' : 'warn', weight: 1,
        summary: `${lists} list${lists === 1 ? '' : 's'}, ${tables} table${tables === 1 ? '' : 's'}${faqLike ? ', FAQ-style content' : ''}`,
        fix: 'Use bullet lists for steps and options, a table for prices or comparisons, and a short FAQ at the end.' }),
      it({ title: 'Enough content to be useful', status: wc >= 300 ? 'pass' : wc >= 150 ? 'warn' : 'fail', weight: 2,
        summary: `About ${wc.toLocaleString()} words in the main content`,
        fix: 'Thin pages rarely get cited. Add useful detail: prices, process, areas served, examples and answers to common questions.' }),
      it({ title: 'Shows when it was updated', status: dateMod ? 'pass' : 'warn', weight: 1,
        summary: dateMod ? 'Date found: ' + String(dateMod).slice(0, 10) : 'No published or updated date found',
        fix: 'Show a “Last updated” date and add dateModified to your schema, so AI tools know the info is current.' }),
      it({ title: 'Shows who wrote it', status: author ? 'pass' : 'warn', weight: 1,
        summary: author ? 'Author: ' + short(String(author).trim(), 60) : 'No author found',
        explain: 'Named experts build trust with readers and with AI tools deciding which sources to rely on.',
        fix: 'Add an author name with a short bio, and include author in your Article schema.' }),
    ],
  };

  const entity = {
    name: 'Brand signals', intro: 'AI tools recommend businesses they can clearly identify and trust.',
    items: [
      it({ title: 'Business name is clear', status: siteName ? 'pass' : 'warn', weight: 2, summary: siteName ? siteName : 'No site name in og:site_name or schema',
        fix: 'Set your business name in og:site_name and in your Organization schema, written the same way everywhere.' }),
      it({ title: 'Phone number', status: tel ? 'pass' : 'warn', weight: 1, summary: tel ? tel : 'No clickable phone number or schema telephone',
        fix: 'Add a clickable phone number (tel: link) and include it in your schema.' }),
      it({ title: 'Address or service area', status: addrSchema || addrTag ? 'pass' : 'warn', weight: 1,
        summary: addrSchema ? short(addrSchema) : addrTag ? short(addrTag.replace(/\s+/g, ' ')) : 'No address found on this page or in schema',
        explain: 'For local businesses, a consistent address helps AI tools match you to “near me” questions.',
        fix: 'Show your address or service areas, and add them to LocalBusiness schema. Keep them identical to your Google Business Profile.' }),
      it({ title: 'About and Contact pages linked', status: aboutL && contactL ? 'pass' : aboutL || contactL ? 'warn' : 'fail', weight: 2,
        summary: [aboutL ? 'About ✓' : 'About missing', contactL ? 'Contact ✓' : 'Contact missing'].join(' · '),
        fix: 'Link to an About page (who you are, experience, team) and a Contact page from your menu or footer.' }),
      it({ title: 'Social and business profiles linked', status: sameAs.length || socialLinks.length >= 2 ? 'pass' : socialLinks.length ? 'warn' : 'fail', weight: 2,
        summary: sameAs.length ? `${sameAs.length} profiles in schema (sameAs)` : socialLinks.length ? `Links to: ${socialLinks.join(', ')}` : 'No profiles linked',
        explain: 'Linking your LinkedIn, Facebook, YouTube and directory profiles connects them into one brand that AI tools can verify.',
        details: (sameAs.length ? sameAs : socialLinks).slice(0, 6),
        fix: 'Link your main profiles in the footer and list them in the sameAs field of your Organization schema.' }),
      it({ title: 'Logo for your brand', status: logo ? 'pass' : 'warn', weight: 1, summary: logo ? 'Logo set in schema' : 'No logo in structured data',
        fix: 'Add your logo URL to the logo field of your Organization schema.' }),
    ],
  };

  return { categories: [crawl, schema, content, entity] };
}
