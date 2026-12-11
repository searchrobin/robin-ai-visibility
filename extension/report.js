(async () => {
  const { sr_report: r } = await chrome.storage.local.get('sr_report');
  const doc = document.getElementById('doc');
  if (!r) { doc.innerHTML = '<div class="page"><div class="rp-body"><p>No report found. Run a check first.</p></div></div>'; return; }
  const { cfg, res, score } = r;
  const ord = { fail: 0, warn: 1, pass: 2, info: 3 };
  res.categories.forEach((c) => c.items.sort((a, b) => ord[a.status] - ord[b.status]));
  const esc = SR.esc;
  const [grade, sub] = SR.grade(score.total);
  const date = new Date(res.scannedAt).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' });
  const lab = { pass: 'Passed', warn: 'Worth fixing', fail: 'Fix this', info: 'Info' };
  document.title = `${cfg.name} report – ${res.host}`;
  doc.innerHTML = `<div class="page">
    <div class="rp-head">
      <div class="rp-brand"><i></i>Search Robin<small>${esc(cfg.name)} report</small></div>
      <div class="rp-title">${esc(cfg.eyebrow)}: <em>${esc(res.host)}</em></div>
      <div class="rp-meta">${esc(res.url)}<br>Checked on ${esc(date)}</div>
    </div>
    <div class="rp-body">
      <div class="rp-score"><div class="big">${score.total}<small>/100</small></div><div><h2>${grade}</h2><p>${esc(sub)}</p></div></div>
      <div class="rp-cats">${res.categories.map((c, k) => `<div><b>${score.per[k]}</b>${esc(c.name)}<div class="bar"><i style="width:${score.per[k]}%"></i></div></div>`).join('')}</div>
      ${res.categories.map((c, k) => `<div class="rp-sec"><h3>${esc(c.name)}<span>${score.per[k]}/100</span></h3>
        ${c.items.map((i) => `<div class="rp-item"><span class="rp-st ${i.status}">${lab[i.status]}</span><div>
          <b>${esc(i.title)}</b>${i.summary ? `<p>${esc(i.summary)}</p>` : ''}
          ${i.details && i.details.length ? `<ul>${i.details.slice(0, 8).map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
          ${i.status !== 'pass' && i.status !== 'info' && i.fix ? `<div class="rp-fix"><b>How to fix:</b> ${esc(i.fix)}</div>` : ''}
        </div></div>`).join('')}</div>`).join('')}
    </div>
    <div class="rp-cta"><h3>Want us to <em>fix this for you?</em></h3>
      <p>${esc(cfg.ctaText)}</p>
      <div class="c"><a href="${SR.ctaUrl(cfg.campaign, 'pdf-cta')}">Book a free strategy call</a><a href="mailto:hey@searchrobin.com">hey@searchrobin.com</a><a href="${SR.siteUrl(cfg.campaign, 'pdf')}">searchrobin.com</a></div>
    </div>
    <div class="rp-foot">Made with ${esc(cfg.name)}, a free Chrome extension by Search Robin. This report was created in your browser from the page as it loaded on ${esc(date)}. Results are a guide, not a guarantee of rankings or AI mentions.</div>
  </div>`;
  document.getElementById('print').addEventListener('click', () => window.print());
  await document.fonts.ready;
  setTimeout(() => window.print(), 500);
})();
