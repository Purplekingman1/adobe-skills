// Renders the one-sheet to PNG (both themes) and a 2-page PDF. Usage: node render.cjs
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const url = 'file://' + path.resolve(__dirname, 'index.html');
  const pdfPages = [];
  for (const theme of ['dark', 'light']) {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
    await p.goto(url + '?theme=' + theme); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    const missing = await p.$$eval('.tile', ts => ts.filter(t => !t.querySelector('img')).map(t => t.dataset.name));
    console.log(theme, 'typeset tiles:', missing.join(', '));
    await p.screenshot({ path: `out/worked-with-${theme}.png` });
    await p.pdf({ path: `out/worked-with-${theme}.pdf`, width: '1920px', height: '1080px', printBackground: true });
    await p.close();
  }
  await b.close();
})();
