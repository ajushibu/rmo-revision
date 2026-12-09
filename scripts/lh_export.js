// Export RMO topics for the LearnHarness bridge plugin (lh/).
// For each topic in TOPICS: renders its study kit step by step, takes the text the learner sees
// (including embedded labs), adds the recall cards from kindle/cards.json, and writes
//   lh/topics/<id>.json  read by the plugin's rmo_topic tool
//   lh/topics/<id>.md    a notes file to import into LearnHarness, so it can build its map
//   lh/index.json        the list of topics the plugin offers
// Run from the repo root after scripts/kindle_export.py:  node scripts/lh_export.js
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');

const TOPICS = [{ id: 'hyponatremia', kit: 'tools/hypona_kit.html' }, { id: 'hyperkalemia', kit: 'tools/hyperk_kit.html' }];
const ROOT = path.resolve(__dirname, '..');
const SECT = { R: 'Recognise', A: 'Assess and investigate', T: 'Treat now', C: 'Complications and traps', F: 'After and follow-up' };

function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
  const s = http.createServer((req, res) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0].split('#')[0]));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => s.listen(0, '127.0.0.1', () => r(s)));
}

const tidy = t => t.replace(/ /g, ' ').split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');

(async () => {
  const cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'kindle/cards.json'), 'utf8'));
  const server = await serve(), base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
  fs.mkdirSync(path.join(ROOT, 'lh/topics'), { recursive: true });
  const index = [];
  for (const tp of TOPICS) {
    const topic = cards.topics.find(t => t.id === tp.id);
    if (!topic) throw new Error('No cards for ' + tp.id);
    await page.goto(base + tp.kit + '#1'); await page.waitForTimeout(500);
    const meta = await page.evaluate(() => ({ title: window.KIT.title, lede: (window.KIT.lede || '').replace(/\s*Press Next\.?$/, ''), flag: (window.KIT.flag || '').replace(/<[^>]+>/g, ''), n: document.querySelectorAll('#dots i').length }));
    const steps = [];
    for (let i = 1; i <= meta.n; i++) {
      await page.goto(base + tp.kit + '#' + i); await page.reload(); await page.waitForTimeout(700);
      const main = await page.$eval('#stage', e => e.innerText);
      let labs = '';
      for (const f of page.frames().slice(1)) { try { labs += '\n' + await f.evaluate(() => document.body.innerText); } catch (e) {} }
      const h = await page.evaluate(i => (window.KIT.steps[i - 1] || {}).h || '', i);
      if (!h && i === meta.n) {   // the closing drill: every scenario with its answer and why
        const drill = await page.evaluate(() => { const K = window.KIT, o = {}; (K.opts || []).forEach(x => { o[x[0]] = x[1]; }); return (K.items || []).map(it => ({ t: it.t, a: o[it.a] || it.a, why: it.why || '' })); });
        if (drill.length) { steps.push({ n: i, h: 'Check yourself: ward scenarios', text: tidy(drill.map(d => 'Scenario: ' + d.t + '\nAnswer: ' + d.a + '\nWhy: ' + d.why).join('\n')).replace(/<[^>]+>/g, '') }); continue; }
      }
      steps.push({ n: i, h, text: tidy(main + (labs ? '\n[Interactive lab text]\n' + labs : '')).split('\n').filter(l => !/^Step \d+ of \d+$/.test(l) && l !== h).join('\n') });
    }
    const out = { id: tp.id, name: topic.name, kit: tp.kit, lede: meta.lede, flag: meta.flag, steps,
      cards: topic.cards.map(c => ({ id: c.id, g: c.g, p: c.p || 0, t: c.t, k: c.k })), at: new Date().toISOString() };
    fs.writeFileSync(path.join(ROOT, 'lh/topics', tp.id + '.json'), JSON.stringify(out));
    // Notes file for LearnHarness: the kit in order, then the cards grouped by ward order.
    let md = '# ' + topic.name + ' (RMO Revision, Australia)\n\n' + (meta.lede ? meta.lede + '\n\n' : '') +
      (meta.flag ? '> ' + meta.flag + '\n\n' : '') + 'Source rules: Australian guidance first (eTG, then Victorian, then national bodies). Where a local number is a stand-in protocol, the note above says so.\n\n';
    for (const s of steps) md += '## Step ' + s.n + ': ' + s.h + '\n\n' + s.text.split('\n').join('\n\n') + '\n\n';
    md += '## Recall cards\n\n';
    for (const g of Object.keys(SECT)) {
      const cs = out.cards.filter(c => c.g === g); if (!cs.length) continue;
      md += '### ' + SECT[g] + '\n\n';
      for (const c of cs) md += '**' + c.t.replace(/\n/g, ' ') + '** (card ' + c.id + (c.p ? ', must know' : '') + ')\n\n' + c.k.split('\n').map(l => '- ' + l).join('\n') + '\n\n';
    }
    fs.writeFileSync(path.join(ROOT, 'lh/topics', tp.id + '.md'), md);
    index.push({ id: tp.id, name: topic.name, cards: out.cards.length, steps: steps.length });
    console.log(tp.id + ': ' + steps.length + ' steps, ' + out.cards.length + ' cards, ' + md.length + ' chars of notes');
  }
  fs.writeFileSync(path.join(ROOT, 'lh/index.json'), JSON.stringify({ v: 1, topics: index }));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
