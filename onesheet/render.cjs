// Renders the one-sheet to PNG and PDF in both themes. Usage: node render.cjs
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const url = 'file://' + path.resolve(__dirname, 'index.html');
  for (const theme of ['dark', 'light']) {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => console.log('PAGE ERROR', e.message));
    await p.goto(url + '?theme=' + theme); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
    const typeset = await p.$$eval('.tile[data-typeset]', ts => ts.map(t => t.dataset.name));
    const n = await p.$$eval('.tile', ts => ts.length);
    const over = await p.evaluate(() => { const s = document.querySelector('.sheet'); const g = document.querySelector('.grid').getBoundingClientRect(); return Math.round(s.getBoundingClientRect().bottom - g.bottom); });
    console.log(theme, n, 'tiles; set in type:', typeset.join(', ') || 'none', '; bottom margin', over);
    await p.screenshot({ path: `out/worked-with-${theme}.png` });
    await p.pdf({ path: `out/worked-with-${theme}.pdf`, width: '1920px', height: '1080px', printBackground: true });
    await p.close();
  }
  await b.close();
})();
