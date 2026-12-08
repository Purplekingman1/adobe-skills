// Renders the one-sheet to PNG and PDF: horizontal and vertical, dark and light. Usage: node render.cjs
const { chromium } = require('playwright'); const path = require('path');
const FORMATS = { horizontal: { w: 1920, h: 1080, tag: '' }, vertical: { w: 1080, h: 1920, tag: '-vertical' } };
(async () => {
  const b = await chromium.launch(); const url = 'file://' + path.resolve(__dirname, 'index.html');
  for (const [format, f] of Object.entries(FORMATS)) for (const theme of ['dark', 'light']) {
    const p = await b.newPage({ viewport: { width: f.w, height: f.h }, deviceScaleFactor: 2 });
    p.on('pageerror', e => console.log('PAGE ERROR', e.message));
    await p.goto(`${url}?format=${format}&theme=${theme}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
    const info = await p.evaluate(() => {
      const s = document.querySelector('.sheet').getBoundingClientRect(), g = document.querySelector('.grid').getBoundingClientRect();
      return { tiles: document.querySelectorAll('.tile').length,
               typeset: [...document.querySelectorAll('.tile[data-typeset]')].map(t => t.dataset.name),
               bottom: Math.round(s.bottom - g.bottom) };
    });
    console.log(format, theme, info.tiles, 'tiles; set in type:', info.typeset.join(', ') || 'none', '; space under wall', info.bottom);
    const name = `out/worked-with${f.tag}-${theme}`;
    await p.screenshot({ path: name + '.png' });
    await p.pdf({ path: name + '.pdf', width: f.w + 'px', height: f.h + 'px', printBackground: true });
    await p.close();
  }
  await b.close();
})();
