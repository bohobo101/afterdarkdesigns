// Layout check for the public playbook page: no sideways scroll, every section inside the page column,
// and no broken images. Usage: node scripts/check-playbook-layout.cjs http://localhost:4300/playbook/
const { chromium } = require('playwright');
(async () => {
  const url = process.argv[2] || 'http://localhost:4300/playbook/';
  const b = await chromium.launch();
  let fail = 0;
  for (const [name, vp] of [['phone', { width: 390, height: 844 }], ['desktop', { width: 1280, height: 900 }]]) {
    const p = await b.newPage({ viewport: vp });
    await p.goto(url, { waitUntil: 'load' });
    await p.waitForTimeout(400);
    // images load as you scroll (loading="lazy"), so scroll the page through before checking them
    // lazy images load as you scroll and never load inside closed folds, so load them all for the check
    await p.evaluate(() => {
      document.querySelectorAll('details').forEach(d => { d.open = true; });
      document.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
    });
    await p.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 30000 }).catch(() => {});
    const r = await p.evaluate(() => {
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const wrapL = document.querySelector('#start').getBoundingClientRect().left;
      const bad = [...document.querySelectorAll('section.block')].filter(s => Math.abs(s.getBoundingClientRect().left - wrapL) > 2 && s.getBoundingClientRect().width > 0).map(s => s.id);
      const broken = [...document.images].filter(i => !(i.complete && i.naturalWidth > 0)).map(i => i.getAttribute('src'));
      return { overflow, bad, broken };
    });
    console.log(name, JSON.stringify(r));
    if (r.overflow > 0 || r.bad.length || r.broken.length) fail++;
    await p.close();
  }
  await b.close();
  process.exit(fail ? 1 : 0);
})();
