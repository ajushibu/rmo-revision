// Export RMO topics for the LearnHarness bridge plugin (lh/).
// For each topic in TOPICS: renders its study kit step by step, takes the text the learner sees
// (including embedded labs), adds the recall cards from kindle/cards.json, and writes
//   lh/topics/<id>.json  read by the plugin's rmo_topic tool
//   lh/topics/<id>.md    a notes file to import into LearnHarness, so it can build its map
//   lh/index.json        the list of topics the plugin offers
// Run from the repo root after scripts/kindle_export.py:  node scripts/lh_export.js
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');

const TOPICS = [{ id: 'hyponatremia', kit: 'tools/hypona_kit.html' }, { id: 'hyperkalemia', kit: 'tools/hyperk_kit.html' },
  { id: 'respiratory-distress-rapid-response', kit: 'tools/rd_kit.html' }, { id: 'asthma-exacerbation', kit: 'tools/asth_kit.html' },
  { id: 'copd-exacerbation', kit: 'tools/copd_kit.html' }, { id: 'community-acquired-pneumonia', kit: 'tools/cap_kit.html' },
  { id: 'pneumothorax', kit: 'tools/ptx_kit.html' },
  // Cardio
  { id: 'chest-pain', kit: 'tools/cp_kit.html' }, { id: 'acs-and-mi', kit: 'tools/acs_kit.html' },
  { id: 'pericarditis', kit: 'tools/peri_kit.html' }, { id: 'aortic-dissection', kit: 'tools/ad_kit.html' },
  { id: 'pulmonary-embolism-and-vte', kit: 'tools/pe_kit.html', tabs: ['risk','test','lysis','rv'] },
  { id: 'pericardial-effusion-and-tamponade', kit: 'tools/tamp_kit.html' },
  { id: 'atrial-fibrillation', kit: 'tools/af_kit.html', tabs: ['aus','risk','dose','drill','cv'] },
  { id: 'bradycardia', kit: 'tools/brady_kit.html', tabs: ['aus','triage','block','drill'] },
  { id: 'tachyarrhythmias-rapid-response', kit: 'tools/tachy_kit.html' },
  { id: 'acute-decompensated-heart-failure', kit: 'tools/hf_kit.html' },
  { id: 'hypertensive-urgency-and-emergency', kit: 'tools/htn_kit.html' },
  { id: 'syncope-and-loss-of-consciousness', kit: 'tools/sync_kit.html' }];
// Kits written with a STEPS array in a closure (no window.KIT): the page text is read the same way, and the closing drill (OPTS/ITEMS) is read from the page source.
function srcDrill(file) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8'), grab = n => { const m = src.match(new RegExp('var ' + n + ' = (\\[[\\s\\S]*?\\]);\\s*\\n')); return m ? new Function('return ' + m[1])() : null; };
  const o = grab('OPTS'), it = grab('ITEMS'); if (!o || !it) return null;
  const map = {}; o.forEach(x => { map[x[0]] = x[1]; });
  return it.map(x => ({ t: x.t, a: map[x.a] || x.a, why: x.why || '' }));
}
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
    // Tabbed kits (pe, af, brady): tabs array lists tab names; load page once and read all panels
    if (tp.tabs) {
      await page.goto(base + tp.kit + '#' + tp.tabs[0]); await page.waitForTimeout(1000);
      const meta = await page.evaluate(() => { const t = e => e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; return { lede: t(document.querySelector('.lede')).replace(/\s*Press Next\.?$/, ''), flag: t(document.querySelector('.flag')) }; });
      const steps = [];
      // Read all panels at once (they are all in the DOM, just hidden)
      const allTabs = await page.evaluate(tabNames => {
        return tabNames.map(tn => {
          const btn = document.querySelector('[data-tab="' + tn + '"]');
          const panel = document.getElementById('p-' + tn);
          if (panel) panel.hidden = false; // unhide to get full text
          return { name: tn, h: btn ? btn.innerText.trim() : tn, text: panel ? panel.innerText : '' };
        });
      }, tp.tabs);
      for (let ti = 0; ti < allTabs.length; ti++) {
        const tabData = allTabs[ti];
        steps.push({ n: ti + 1, h: tabData.h, text: tidy(tabData.text).split('\n').filter(l => l !== tabData.h).join('\n') });
      }
      // Add drill scenarios from source if present (OPTS/ITEMS)
      const drill = srcDrill(tp.kit);
      if (drill) steps.push({ n: steps.length + 1, h: 'Check yourself: ward scenarios', text: tidy(drill.map(d => 'Scenario: ' + d.t + '\nAnswer: ' + d.a + '\nWhy: ' + d.why).join('\n')).replace(/<[^>]+>/g, '') });
      const out = { id: tp.id, name: topic.name, kit: tp.kit, lede: meta.lede, flag: meta.flag, steps,
        cards: topic.cards.map(c => ({ id: c.id, g: c.g, p: c.p || 0, t: c.t, k: c.k })), at: new Date().toISOString() };
      fs.writeFileSync(path.join(ROOT, 'lh/topics', tp.id + '.json'), JSON.stringify(out));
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
      continue;
    }
    await page.goto(base + tp.kit + '#1'); await page.waitForTimeout(500);
    const meta = await page.evaluate(() => { const K = window.KIT; if (K) return { kit: true, lede: (K.lede || '').replace(/\s*Press Next\.?$/, ''), flag: (K.flag || '').replace(/<[^>]+>/g, ''), n: document.querySelectorAll('#dots i').length }; const t = e => e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; return { kit: false, lede: t(document.querySelector('.lede')).replace(/\s*Press Next\.?$/, ''), flag: t(document.querySelector('.flag')), n: document.querySelectorAll('#dots i').length }; });
    const steps = [];
    for (let i = 1; i <= meta.n; i++) {
      await page.goto(base + tp.kit + '#' + i); await page.reload(); await page.waitForTimeout(700);
      const main = await page.$eval('#stage', e => e.innerText);
      let labs = '';
      for (const f of page.frames().slice(1)) { try { labs += '\n' + await f.evaluate(() => document.body.innerText); } catch (e) {} }
      const h = meta.kit ? await page.evaluate(i => (window.KIT.steps[i - 1] || {}).h || '', i) : await page.evaluate(() => { const e = document.querySelector('#stage h2'); return e ? e.innerText.trim() : ''; });
      if (!meta.kit && i === meta.n) {
        const drill = srcDrill(tp.kit);
        if (drill) { steps.push({ n: i, h: 'Check yourself: ward scenarios', text: tidy(drill.map(d => 'Scenario: ' + d.t + '\nAnswer: ' + d.a + '\nWhy: ' + d.why).join('\n')).replace(/<[^>]+>/g, '') }); continue; }
      }
      if (meta.kit && !h && i === meta.n) {   // the closing drill: every scenario with its answer and why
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
  // One connected session for a whole system: the topics' steps and cards joined in order, behind a short map of how they connect.
  const GROUPS = [{ id: 'respiratory', name: 'Respiratory (all five topics together)', members: ['respiratory-distress-rapid-response', 'asthma-exacerbation', 'copd-exacerbation', 'community-acquired-pneumonia', 'pneumothorax'],
    lede: 'The breathless patient, from the first two minutes to the cause. Learn it as one picture: look and call for help first, then work out which of four common causes it is, and what each one changes.',
    map: ['Start with the breathless patient (Respiratory distress): look, call for help, give oxygen if hypoxic, then name the cause. The same first two minutes apply to every cause below.',
      'Asthma and COPD are both airflow limitation, but the oxygen target and the rescue differ: COPD uses controlled oxygen aiming 88 to 92%, asthma follows its own Handbook targets. Check each topic for the exact numbers.',
      'Pneumonia is the infective cause: severity decides the antibiotic route and where the patient is managed.',
      'Pneumothorax is the cause that can hide inside the others: a severe asthma or COPD patient who suddenly worsens, with absent air entry on one side and falling BP, is a tension pneumothorax until proven otherwise.',
      'Across all five: reassess after every change, know when to call ICU and your senior, and do not discharge until the discharge checks in each topic are met.'] },
  { id: 'cardiovascular', name: 'Cardiovascular (all twelve topics together)', members: ['chest-pain', 'acs-and-mi', 'pericarditis', 'aortic-dissection', 'pulmonary-embolism-and-vte', 'pericardial-effusion-and-tamponade', 'atrial-fibrillation', 'bradycardia', 'tachyarrhythmias-rapid-response', 'acute-decompensated-heart-failure', 'hypertensive-urgency-and-emergency', 'syncope-and-loss-of-consciousness'],
    lede: 'The chest pain call, the arrhythmia page, the heart failure overnight. Learn it as one ward picture: start from what the patient looks like, work out which of the twelve common presentations it is, and what each one changes.',
    map: ['Start with chest pain: the first ten minutes, the six diagnoses that kill (ACS, PE, dissection, tamponade, tension pneumothorax, oesophageal rupture), troponin rule-out, and when it is safe to send someone home.',
      'ACS and MI is the commonest killer in the chest pain group: STEMI criteria, PCI or lysis, drugs at the door, NSTEACS timing and risk stratification, complications, discharge.',
      'Pericarditis overlaps with ACS on the ECG: learn the diffuse ST elevation, the PR depression, and who to admit.',
      'Aortic dissection is the one you must not miss before anticoagulating for ACS: tearing pain, pulse deficit, widened mediastinum, type A or B.',
      'PE sits in both the chest pain and the breathless patient: risk class, PERC and Wells, when to lyse, why the RV fails.',
      'Tamponade is the effusion that compresses the heart: Beck triad, pulsus paradoxus, bedside echo, pericardiocentesis.',
      'Atrial fibrillation is the commonest arrhythmia you will manage: stroke risk (CHA₂DS₂-VASc), DOAC choice and dose, rate vs rhythm, cardioversion.',
      'Bradycardia: atropine dose (Australian, not the US template), unstable triage, heart block recognition, when to pace.',
      'Tachyarrhythmias: unstable or stable, narrow or wide, regular or irregular — the four-box approach, adenosine, cardioversion, amiodarone.',
      'Acute heart failure: warm or cold, wet or dry, frusemide and GTN, diuresis monitoring, the four pillars, when to call ICU for cardiogenic shock.',
      'Hypertensive emergency: urgency vs emergency, organ damage, how fast to lower BP, which drug, secondary causes.',
      'Syncope: was it syncope, three kinds (reflex, orthostatic, cardiac), red flags, the ECG hunt, Australian driving rules.',
      'Across all twelve: reassess after every intervention, know your escalation pathway, and do not discharge until the discharge criteria in each topic are met.'] }];
  for (const g of GROUPS) {
    const parts = g.members.map(id => JSON.parse(fs.readFileSync(path.join(ROOT, 'lh/topics', id + '.json'), 'utf8')));
    const steps = [{ n: 1, h: 'How the respiratory topics connect', text: g.map.join('\n') }];
    parts.forEach(pt => pt.steps.forEach(st => steps.push({ n: steps.length + 1, h: pt.name + ': ' + st.h, text: st.text })));
    const out = { id: g.id, name: g.name, kit: 'group', group: g.members, lede: g.lede, flag: 'Each topic keeps its own source note and "how far to trust this" box: they are in the first step of each topic below.', steps,
      cards: [].concat(...parts.map(pt => pt.cards.map(c => Object.assign({}, c, { topic: pt.name, t: pt.name.replace(/\s*\(.*\)/, '') + ': ' + c.t })))), at: new Date().toISOString() };
    fs.writeFileSync(path.join(ROOT, 'lh/topics', g.id + '.json'), JSON.stringify(out));
    let md = '# ' + g.name + ' (RMO Revision, Australia)\n\n' + g.lede + '\n\n## How the topics connect\n\n' + g.map.join('\n\n') + '\n\n';
    for (const pt of parts) md += '\n---\n\n' + fs.readFileSync(path.join(ROOT, 'lh/topics', pt.id + '.md'), 'utf8').replace(/^# /m, '# Topic: ').replace(/^## /gm, '### ').replace(/^# Topic: /m, '## Topic: ');
    fs.writeFileSync(path.join(ROOT, 'lh/topics', g.id + '.md'), md);
    index.push({ id: g.id, name: g.name, cards: out.cards.length, steps: steps.length, group: g.members });
    console.log(g.id + ': ' + steps.length + ' steps, ' + out.cards.length + ' cards, ' + md.length + ' chars of notes');
  }
  fs.writeFileSync(path.join(ROOT, 'lh/index.json'), JSON.stringify({ v: 1, topics: index }));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
