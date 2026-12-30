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
