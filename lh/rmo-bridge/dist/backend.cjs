'use strict';
/* RMO Revision bridge for LearnHarness (backend).
   Gives the prober, teacher and practice agents three tools:
     rmo_topics  which RMO topics can be studied here, with the learner's due/weak counts
     rmo_topic   the topic's study kit (text), its recall cards, and the learner's state, notes and context for each card
     rmo_rate    rate one card Again/Hard/Good/Easy from the learner's answer; scheduled exactly as the RMO app does
   Ratings are sent to RMO through the same server functions as the Kindle plugin (rmo_kindle_push), so they
   merge into the app like a Kindle rating (newest wins). A rating is cleared here only once the server shows it back.
   Built by scripts/lh_build.js, which copies the scheduler from app.js into the marked block below. */
const fs = require('node:fs');
const path = require('node:path');

const SB = 'https://omuzlqabwlzhbrfipwqx.supabase.co';
const SBK = 'sb_publishable_wQHqdu55ZO72ujh-1iq98A_gBS5E3FB';   // public key; the link code is what authorises
const SITE = 'https://rmo-revision-app.vercel.app/';
const SECT = { R: 'Recognise', A: 'Assess and investigate', T: 'Treat now', C: 'Complications and traps', F: 'After and follow-up' };
const HOW_WORD = { again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy' };

/* ---------- scheduler copied from app.js (do not edit here; run scripts/lh_build.js) ---------- */
var INT = [1, 3, 7, 14, 28];
function pad(n) { return (n < 10 ? '0' : '') + n; }
function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function today() { return iso(new Date()); }
function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
function diff(a, b) { return Math.round((parse(a) - parse(b)) / 86400000); }
var SR = { learn: [10], relearn: [10], grad: 1, easyGrad: 4, f: 2500, minF: 1300, max: 36500, ahead: 20, mature: 21 };
var HOWS = { again: 1, hard: 1, good: 1, easy: 1 };
function normHow(h) { return h === 'shaky' ? 'again' : h === 'got' ? 'good' : h; }
function srOf(s) {
  if (!s) return null;
  if (s.q) return s;
  return { q: 'r', ivl: INT[Math.min(Math.max(+s.step || 0, 0), INT.length - 1)], f: SR.f, ls: 0, lapses: 0, due: s.due, last: s.last, r: normHow(s.r), t: s.t };
}
function srLearning(s) { return !!s && (s.q === 'l' || s.q === 'rl'); }
function srHash(x) { var h = 5381; for (var i = 0; i < x.length; i++) h = (h * 33 + x.charCodeAt(i)) % 4294967296; return h; }
/* Mixes a 32-bit number so near-identical inputs give unrelated outputs (exact unsigned maths, so the Kindle gets the same result). */
function srMul(a, b) { return ((Math.floor(a / 65536) * b % 65536) * 65536 + (a % 65536) * b) % 4294967296; }
function srMix(x) { x = (x ^ (x >>> 16)) >>> 0; x = srMul(x, 0x85ebca6b); x = (x ^ (x >>> 13)) >>> 0; x = srMul(x, 0xc2b2ae35); return (x ^ (x >>> 16)) >>> 0; }  // MurmurHash3 finaliser
function srKey(day, id) { return srMix((srHash(id) ^ srMix(srHash(day))) >>> 0); }  // daily shuffle key for due reviews
function srFuzz(id, day, ivl) {
  if (ivl < 2) return ivl;
  var lo = 2, hi = 3;
  if (ivl > 2) { var d = ivl < 7 ? Math.max(1, Math.floor(ivl * 0.25)) : ivl < 30 ? Math.max(2, Math.floor(ivl * 0.15)) : Math.max(4, Math.floor(ivl * 0.05)); lo = ivl - d; hi = ivl + d; }
  return lo + Math.floor(srHash(id + '|' + day) / 4294967296 * (hi - lo + 1));
}
/* The next state of a card for one answer. now is ms, day is 'YYYY-MM-DD'. nofuzz gives the plain number for the button labels. */
function srNext(prev, how, id, now, day, nofuzz) {
  var s = srOf(prev), st, ls;
  function lrn(q, i, mins, ivl, f, lapses) { var at = now + Math.round(mins * 60000); return { q: q, ls: i, at: at, due: iso(new Date(at)), ivl: ivl, f: f, lapses: lapses }; }
  function rev(ivl, f, lapses, min) { ivl = Math.max(1, ivl); if (!nofuzz) ivl = srFuzz(id, day, ivl); ivl = Math.min(SR.max, Math.max(ivl, min || 1)); return { q: 'r', ls: 0, ivl: ivl, f: f, lapses: lapses, due: addDays(day, ivl) }; }
  function hardMins(steps, i) { return i > 0 ? steps[i] : steps.length > 1 ? (steps[0] + steps[1]) / 2 : Math.min(steps[0] * 1.5, steps[0] + 1440); }
  if (!s || s.q === 'l') {
    st = SR.learn; ls = s ? Math.min(+s.ls || 0, st.length - 1) : 0;
    if (how === 'again') return lrn('l', 0, st[0], 0, SR.f, 0);
    if (how === 'hard') return lrn('l', ls, hardMins(st, ls), 0, SR.f, 0);
    if (how === 'good' && ls + 1 < st.length) return lrn('l', ls + 1, st[ls + 1], 0, SR.f, 0);
    return rev(how === 'easy' ? SR.easyGrad : SR.grad, SR.f, 0);
  }
  var f = +s.f || SR.f, ivl = Math.max(1, +s.ivl || 1), lapses = +s.lapses || 0;
  if (s.q === 'rl') {
    st = SR.relearn; ls = Math.min(+s.ls || 0, st.length - 1);
    if (how === 'again') return lrn('rl', 0, st[0], ivl, f, lapses);
    if (how === 'hard') return lrn('rl', ls, hardMins(st, ls), ivl, f, lapses);
    if (how === 'good' && ls + 1 < st.length) return lrn('rl', ls + 1, st[ls + 1], ivl, f, lapses);
    return rev(how === 'easy' ? ivl + 1 : ivl, f, lapses);
  }
  var late = Math.max(0, diff(day, s.due));
  if (how === 'again') return lrn('rl', 0, SR.relearn[0], 1, Math.max(SR.minF, f - 200), lapses + 1);
  var hard = Math.max(ivl + 1, Math.floor(ivl * 1.2));
  if (how === 'hard') return rev(hard, Math.max(SR.minF, f - 150), lapses, ivl + 1);
  var good = Math.max(hard + 1, Math.floor((ivl + Math.floor(late / 2)) * f / 1000));
  if (how === 'good') return rev(good, f, lapses, ivl + 1);
  return rev(Math.max(good + 1, Math.floor((ivl + late) * f * 13 / 10000)), f + 150, lapses, ivl + 1);
}
/* "10 min", "1 day", "12 days", "2.1 mo", "1.3 yr" */
function srSpan(n, now) {
  if (n.at && srLearning(n)) { var m = Math.max(0, (n.at - (now || Date.now())) / 60000); return m < 1 ? '<1 min' : m < 60 ? Math.round(m) + ' min' : Math.round(m / 60) + ' h'; }
  var d = n.ivl;
  if (d < 30) return d === 1 ? '1 day' : d + ' days';
  if (d < 365) return (Math.round(d / 3) / 10) + ' mo';
  return (Math.round(d / 36.5) / 10) + ' yr';
}
/* ---------- end of copied scheduler ---------- */

const STALE_MS = 2 * 60 * 1000;

exports.activate = (ctx) => {
  const file = path.join(ctx.dataDirectory, 'state.json');
  let st = load();
  const topicCache = new Map();   // id -> {at, data}
  let indexCache = null;
  let busy = Promise.resolve();   // serialise network syncs

  function load() {
    try {
      const s = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (s && s.v > 1) throw new Error('This RMO bridge data was written by a newer version of the plugin. Update the plugin.');
      return Object.assign({ v: 1, token: null, pending: {}, missq: [], log: [], snap: null, lastSync: null, lastError: null }, s);
    } catch (e) {
      if (e.code === 'ENOENT') return { v: 1, token: null, pending: {}, missq: [], log: [], snap: null, lastSync: null, lastError: null };
      throw e;
    }
  }
  function save() {
    fs.mkdirSync(ctx.dataDirectory, { recursive: true });
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(st));
    fs.renameSync(tmp, file);
  }

  async function rpc(fn, args) {
    const res = await fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: SBK, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}), signal: ctx.signal });
    const text = await res.text();
    if (!res.ok) {
      if (/bad_token/.test(text)) throw new Error('The RMO link code is no longer accepted. Make a new Kindle code in the RMO app (Settings > Kindle) and link again in this plugin\'s settings.');
      if (/bad_pin/.test(text)) throw new Error('That code was wrong or has run out (codes last 10 minutes). Make a new one in the RMO app (Settings > Kindle).');
      if (/locked/.test(text)) throw new Error('Too many wrong codes. Wait 10 minutes, then make a new code in the RMO app.');
      throw new Error('RMO server said ' + res.status + ': ' + text.slice(0, 160));
    }
    return text ? JSON.parse(text) : null;
  }
  async function getJSON(rel) {
    const res = await fetch(SITE + rel, { signal: ctx.signal });
    if (!res.ok) throw new Error('Could not download ' + rel + ' from the RMO site (' + res.status + ').');
    return res.json();
  }
  async function index() {
    if (!indexCache || Date.now() - indexCache.at > 10 * 60 * 1000) indexCache = { at: Date.now(), data: await getJSON('lh/index.json') };
    return indexCache.data;
  }
  async function topic(id) {
    const c = topicCache.get(id);
    if (c && Date.now() - c.at < 10 * 60 * 1000) return c.data;
    const idx = await index();
    const hit = idx.topics.find(t => t.id === id || t.name.toLowerCase() === String(id).toLowerCase());
    if (!hit) throw new Error('No RMO topic "' + id + '" here yet. Available: ' + idx.topics.map(t => t.id).join(', '));
    const data = await getJSON('lh/topics/' + hit.id + '.json');
    topicCache.set(hit.id, { at: Date.now(), data });
    return data;
  }

  /* The learner's schedule: what the app has, plus Kindle/LearnHarness ratings on the server, plus ratings still waiting here. Newest wins. */
  function items() {
    const s = st.snap || {}, resetAt = +s.resetAt || 0, dead = s.dead || {}, out = {};
    function add(src, fromServer) {
      for (const id in src || {}) {
        const it = src[id], t = +(it && it.t) || 0;
        if (!it || !it.due || t < resetAt) continue;
        if (fromServer && (dead[id] || 0) >= t) continue;
        if (!out[id] || (+out[id].t || 0) < t) out[id] = it;
      }
    }
    add(s.items, false); add(s.kindle, true); add(st.pending, false);
    return out;
  }
  function stateOf(all, id, now) {
    const s = srOf(all[id]);
    if (!s) return { k: 'new', level: 'new' };
    const level = normHow(s.r) === 'again' ? 'weak' : srLearning(s) ? 'learning' : (+s.ivl || 0) >= SR.mature ? 'mature' : 'young';
    if (srLearning(s) && s.at) return { k: s.at <= now ? 'due' : 'ok', lrn: true, s, level };
    return { k: diff(today(), s.due) >= 0 ? 'due' : 'ok', s, level };
  }
  function whenText(stt, now) {
    if (stt.k === 'new') return 'new (never rated)';
    if (stt.lrn) return stt.k === 'due' ? 'in learning, due now' : 'in learning, back in ' + srSpan(stt.s, now);
    const d = diff(stt.s.due, today());
    return d <= 0 ? (d === 0 ? 'due today' : 'overdue by ' + (-d) + ' day' + (d === -1 ? '' : 's')) : 'not due for ' + d + ' day' + (d === 1 ? '' : 's');
  }

  // The answer lines a learner can miss: what the RMO app offers to tap (no blank lines, no "(" notes or sources).
  function ansLines(a) { return String(a || '').split('\n').map(l => l.trim()).filter(l => l && l.charAt(0) !== '('); }
  function norm(x) { return String(x).toLowerCase().replace(/[\W_]+/g, ''); }

  async function syncNow() {
    if (!st.token) throw new Error('Not linked to RMO yet. Open this plugin\'s settings and type the 4-digit Kindle code from the RMO app (Settings > Kindle).');
    const run = busy.then(async () => {
      const sent = Object.assign({}, st.pending);
      if (Object.keys(sent).length) await rpc('rmo_kindle_push', { tok: st.token, ratings: sent });
      const misq = (st.missq || []).slice();   // which answer lines were missed (after the ratings, so the counts line up)
      if (misq.length) { await rpc('rmo_bridge_misses', { tok: st.token, events: misq }); st.missq = (st.missq || []).filter(e => misq.indexOf(e) < 0); save(); }
      const snap = await rpc('rmo_bridge_pull', { tok: st.token });
      st.snap = snap;
      // keep anything the server did not show back, so nothing is lost silently
      const srv = snap.kindle || {}, resetAt = +snap.resetAt || 0;
      for (const id in sent) {
        const t = +sent[id].t || 0, back = srv[id];
        if (t < resetAt || (back && (+back.t || 0) >= t)) { if (st.pending[id] && (+st.pending[id].t || 0) === t) delete st.pending[id]; }
      }
      st.lastSync = Date.now(); st.lastError = Object.keys(st.pending).length ? Object.keys(st.pending).length + ' rating(s) not yet accepted by the RMO server' : null;
      save();
      return snap;
    });
    busy = run.catch(() => {});
    try { return await run; } catch (e) { st.lastError = e.message; save(); throw e; }
  }
  async function fresh() { if (!st.snap || !st.lastSync || Date.now() - st.lastSync > STALE_MS) { try { await syncNow(); } catch (e) { if (!st.snap) throw e; } } }

  /* ---------- tools ---------- */
  function text(t, details) { return { content: [{ type: 'text', text: t }], details: details || {} }; }

  async function toolTopics() {
    const idx = await index();
    let all = null;
    if (st.token) { try { await fresh(); all = items(); } catch (e) { /* list still useful offline */ } }
    const now = Date.now(), lines = [];
    for (const t of idx.topics) {
      let extra = '';
      if (all) {
        const data = await topic(t.id), c = { due: 0, new: 0, weak: 0 };
        for (const cd of data.cards) { if ((st.snap.skipRev || {})[cd.id] && st.snap.skipRev[cd.id].on) continue; const s = stateOf(all, cd.id, now); if (s.k === 'new') c.new++; else if (s.k === 'due') c.due++; if (s.level === 'weak') c.weak++; }
        extra = ': ' + c.due + ' due, ' + c.weak + ' weak, ' + c.new + ' new';
      }
      lines.push('- ' + t.id + ' (' + t.name + ', ' + t.cards + ' cards, ' + t.steps + ' kit steps' + extra + ')');
    }
    return text('RMO Revision topics available in LearnHarness:\n' + lines.join('\n') + (st.token ? '' : '\n(Not linked to the learner\'s RMO account, so no schedule is shown and ratings cannot be saved.)'));
  }

  async function toolTopic(input) {
    const data = await topic(String(input.topic || '').trim());
    let all = {}, linked = false;
    if (st.token) { await fresh(); all = items(); linked = true; }
    const s = st.snap || {}, notes = s.notes || {}, cx = s.ctx || {}, edits = s.edits || {}, skip = s.skipRev || {}, misses = s.misses || {};
    const now = Date.now();
    let out = '# RMO topic: ' + data.name + ' (id ' + data.id + ')\n';
    if (data.flag) out += '\nHow far to trust the local numbers: ' + data.flag + '\n';
    out += '\n## Study kit, in teaching order\n';
    for (const st2 of data.steps) out += '\n### Step ' + st2.n + ': ' + st2.h + '\n' + st2.text + '\n';
    out += '\n## Recall cards (in ward order; the answer is what the learner must produce)\n';
    out += linked ? '' : '\n(Not linked to RMO: schedule, notes and ratings unavailable.)\n';
    for (const g of Object.keys(SECT)) {
      const cs = data.cards.filter(c => c.g === g); if (!cs.length) continue;
      out += '\n### ' + SECT[g] + '\n';
      for (const c of cs) {
        const e = edits[c.id] || {}, q = e.q || c.t, a = e.a || c.k;
        const stt = stateOf(all, c.id, now);
        out += '\nCard ' + c.id + (c.p ? ' (must know)' : '') + (linked ? ' | ' + stt.level + ', ' + whenText(stt, now) : '') + ((skip[c.id] || {}).on ? ' | removed from revision by the learner' : '') + '\n';
        const lines = ansLines(a), notesOnly = String(a).split('\n').filter(l => l.trim().charAt(0) === '(');
        out += 'Question: ' + q.replace(/\n/g, ' ') + '\nAnswer (numbered lines):\n' + lines.map((l, i) => 'L' + (i + 1) + ' ' + l).join('\n') + (notesOnly.length ? '\n' + notesOnly.join('\n') : '') + '\n';
        const ms = (misses[c.id] || []);
        if (ms.length) out += 'KEEPS MISSING (shown on the front of this card in the RMO app and Kindle): ' + ms.map(m => { const k = lines.findIndex(l => norm(l) === norm(m.line)); return (k >= 0 ? 'L' + (k + 1) : '"' + m.line + '"') + ' missed ' + m.n + 'x' + (m.ok ? ' (' + m.ok + ' correct since)' : '') + ', prompt: "' + m.cue + '"'; }).join('; ') + '\n';
        if (notes[c.id]) out += 'Learner\'s note (what they missed before): ' + notes[c.id] + '\n';
        if (cx[c.id]) out += 'Learner\'s extra context: ' + cx[c.id] + '\n';
      }
    }
    return text(out, { topic: data.id, name: data.name, cards: data.cards.length, linked });
  }

  /* One rating, saved locally (no network). Returns {line, details}; throws on bad input. */
  async function rateOne(input, context) {
    const id = String(input.card || '').trim(), how = normHow(String(input.rating || '').toLowerCase()), reason = String(input.reason || '').trim().slice(0, 400);
    if (!HOWS[how]) throw new Error(id + ': rating must be again, hard, good or easy');
    if (!reason) throw new Error(id + ': give a short reason for the rating (what the learner got right or missed).');
    const idx = await index();
    let card = null, tp = null;
    for (const t of idx.topics) { const d = await topic(t.id); const c = d.cards.find(x => x.id === id); if (c) { card = c; tp = d; break; } }
    if (!card) throw new Error('No RMO card with id "' + id + '". Use the card ids shown by rmo_topic.');
    const now = Date.now(), all = items();
    let base = all[id], fixing = null;
    if (input.correct_previous) {
      fixing = [...st.log].reverse().find(l => l.card === id && l.chatId === context.chatId && l.applied && !l.replaced);
      if (!fixing) throw new Error('There is no earlier rating of ' + id + ' in this session to correct.');
      base = fixing.prev || undefined;
    } else {
      const dup = [...st.log].reverse().find(l => l.card === id && l.chatId === context.chatId && l.applied && now - l.at < 2 * 60 * 1000);
      if (dup && dup.rating === how) return { line: id + ': already rated ' + HOW_WORD[how] + ' a moment ago in this session, not counted twice', details: { card: id, rating: how, applied: false, note: 'duplicate' } };
    }
    const all2 = Object.assign({}, all); if (base) all2[id] = base; else delete all2[id];
    const stt = stateOf(all2, id, now);
    const entry = { at: now, chatId: context.chatId, agent: context.agent, topic: tp.id, card: id, q: card.t.split('\n')[0].slice(0, 140), rating: how, reason, prev: base || null, applied: false };
    if ((how === 'good' || how === 'easy') && stt.k === 'ok' && !stt.lrn) {
      entry.result = 'Not changed: not due until ' + stt.s.due + ' (as in the app, a review card cannot be marked known early)';
      st.log.push(entry); trimLog(); save();
      return { line: id + ': not changed, not due until ' + stt.s.due + ' (a correct answer before the due date does not move a review card)', details: { card: id, rating: how, applied: false, note: 'early' } };
    }
    let missedOut = [];
    if (Array.isArray(input.missed) && input.missed.length) {
      if (how !== 'again' && how !== 'hard') throw new Error(id + ': missed lines go only with again or hard.');
      const ed = (st.snap && st.snap.edits || {})[id] || {}, lines = ansLines(ed.a || card.k);
      for (const m of input.missed.slice(0, 12)) {
        const k = Math.round(+m.line) - 1;
        if (!(k >= 0 && k < lines.length)) throw new Error(id + ': missed line ' + m.line + ' does not exist (the answer has ' + lines.length + ' numbered lines).');
        const qn = String(m.question || '').trim().slice(0, 120);
        missedOut.push({ line: lines[k], cue: qn || 'Line ' + (k + 1) + ' of ' + lines.length, strong: !!qn });
      }
    }
    const n = srNext(base, how, id, now, today());
    n.last = today(); n.r = how; n.t = now;
    st.pending[id] = n;
    if (missedOut.length) { st.missq = st.missq || []; st.missq.push({ card: id, r: how, t: now, lines: missedOut }); entry.missed = missedOut.map(m => m.cue); }
    entry.applied = true; entry.next = srSpan(n, now); entry.due = n.due;
    if (fixing) fixing.replaced = true;
    st.log.push(entry); trimLog(); save();
    return { entry, line: id + ' rated ' + HOW_WORD[how] + (fixing ? ' (corrected)' : '') + ': back in ' + entry.next + (entry.missed ? '; missed part(s) recorded: ' + entry.missed.join(' / ') : ''), details: { card: id, rating: how, applied: true, next: entry.next, q: entry.q, missed: entry.missed || [] } };
  }
  /* Rate one or many cards, then send them to RMO in one sync. */
  async function rateBatch(list, context) {
    if (!st.token) throw new Error('Not linked to RMO: ratings cannot be saved. Ask the learner to link the plugin in its settings (Kindle code from RMO Settings > Kindle).');
    await fresh();
    const done = [], lines = [];
    for (const input of list) {
      try { const r = await rateOne(input, context); done.push(r); lines.push(r.line); }
      catch (e) { lines.push('ERROR ' + e.message); }
    }
    const applied = done.filter(r => r.entry);
    let where = 'nothing to send';
    if (applied.length) {
      try { await syncNow(); const left = applied.filter(r => st.pending[r.entry.card]).length; where = left ? left + ' saved here; the RMO server has not accepted them yet, will retry' : 'saved to RMO'; }
      catch (e) { where = 'saved here, will send to RMO at the next sync (' + e.message + ')'; }
      for (const r of applied) { r.entry.result = where; r.details.where = where; }
      save();
    }
    return { lines, where, details: done.map(r => r.details) };
  }
  async function toolRate(input, context) {
    const r = await rateBatch([input], context);
    if (!r.details.length) throw new Error(r.lines[0].replace(/^ERROR /, ''));
    return text(r.lines[0] + (r.details[0].applied ? ' (' + r.where + ').' : '.'), r.details[0]);
  }
  async function toolRateMany(input, context) {
    const list = Array.isArray(input.ratings) ? input.ratings : [];
    if (!list.length) throw new Error('ratings must list at least one card');
    const r = await rateBatch(list, context);
    return text(r.lines.join('\n') + '\n(' + r.where + ')', { many: r.details, where: r.where });
  }
  function trimLog() { if (st.log.length > 500) st.log = st.log.slice(-500); }

  ctx.registerInstructions({
    agents: ['prober', 'teacher', 'practice'],
    text: [
      'RMO Revision bridge (plugin). The learner is an Indian-trained doctor about to start as an RMO (junior doctor) at GV Health, Shepparton, Victoria, Australia. They revise with flashcards in their RMO Revision app and find they lose the bigger picture.',
      'When the learner wants to study a topic that RMO Revision covers (call rmo_topics to see the list), call rmo_topic and teach from what it returns.',
      'Source: the kit and cards are the learner\'s Australian source (eTG first, then Victorian, then national bodies). Keep their numbers, doses and steps. If you believe something differs elsewhere, say so plainly and suggest checking with a senior; do not swap in another country\'s guideline. The trust note names any stand-in local protocol: say so when you use those numbers.',
      'Big picture: make the goal understanding the topic as one connected picture in ward order (recognise, assess and investigate, treat now, complications and traps, after and follow-up): why each step follows from the one before, and which findings change the plan. Teach it with your usual method, one reasoning step at a time from what the learner already holds. The cards are separate facts; your job is to show what generates them. When a card comes up, place it in that picture.',
      'Two ways to run a session. Full lesson (the learner is new to the topic, or asks to be taught): probe first, then teach the picture, then re-ask what they missed. Quick review (the learner says they already know it, asks for review or revision, or time is short; the default for a topic they have studied): aim for about 15 minutes. Ask the cards that are due, weak or in learning first (cards not due cannot be moved by a correct answer, so skip them unless the learner asks), mostly as short ward scenarios that each test two to four cards. Rate as you go, teach only what was missed (briefly, tied into the picture), re-ask each miss once near the end, and finish with a short list of the ratings.',
      'Asking: one card or one scenario at a time, in your own words, without giving the answer away. Use the learner\'s notes (what they missed before) to aim the questions.',
      'Rating, as Anki would: the first time a card comes up in this session (in your probe, a quiz or a scenario) and the learner answers before you have explained it, rate it straight away with rmo_rate (or rmo_rate_many for several cards in one scenario). Missed or wrong = again. After teaching, ask a missed card once more later in the session (after other material, not immediately): rate that second answer too (it is the relearning step; good brings it back tomorrow). Rate each card at most twice per session, and never rate a card on an answer given right after you explained it. again = wrong, or missed a must-know part (a number, dose or key step); hard = right but needed a hint, unsure, or missed a minor part; good = right and complete; easy = instant, complete and confident. Give a short reason. Tell the learner the rating; if they disagree, call rmo_rate again with correct_previous true. These ratings change the learner\'s real revision schedule, so rate as an honest examiner, not generously.',
      'Missed parts: rmo_topic numbers each answer line (L1, L2...) and marks parts the learner KEEPS MISSING, with counts. Whenever such a card comes up, ask for those parts explicitly, every time, and do not rate the card good unless they produced them. When you rate again or hard, list the missed lines in missed, each with a short question that asks for that part without giving the answer (for example: How often do you check the sodium during correction?). Those questions appear on the front of the card in the RMO app and on the Kindle until the learner gets the card right twice in a row.',
      'If the learner asks you to rate an earlier part of the session, rate each card from their first answer to it in this session, only where they answered before you explained that point, with the same rules, using rmo_rate_many.'
    ].join('\n')
  });

  ctx.registerTools({
    agents: ['prober', 'teacher', 'practice'],
    create: (context) => [
      { name: 'rmo_topics', label: 'RMO topics', description: 'List the RMO Revision topics available to study, with how many of the learner\'s cards are due, weak or new.',
        parameters: { type: 'object', properties: {}, additionalProperties: false },
        execute: async (_id, _input, signal) => { if (signal && signal.aborted) throw new Error('cancelled'); return toolTopics(); } },
      { name: 'rmo_topic', label: 'RMO topic', description: 'Get one RMO Revision topic: its study kit in teaching order, its recall cards (question and answer), and for each card the learner\'s level, due state, notes and context.',
        parameters: { type: 'object', properties: { topic: { type: 'string', minLength: 1, maxLength: 80, description: 'Topic id from rmo_topics, for example hyponatremia' } }, required: ['topic'], additionalProperties: false },
        execute: async (_id, input, signal) => { if (signal && signal.aborted) throw new Error('cancelled'); return toolTopic(input); } },
      { name: 'rmo_rate', label: 'RMO rating', description: 'Rate one RMO recall card from the learner\'s own answer. This changes their real revision schedule in the RMO app, exactly as pressing Again, Hard, Good or Easy there.',
        parameters: { type: 'object', properties: {
          card: { type: 'string', minLength: 1, maxLength: 40, description: 'Card id from rmo_topic, for example hn3' },
          rating: { type: 'string', enum: ['again', 'hard', 'good', 'easy'] },
          reason: { type: 'string', minLength: 1, maxLength: 400, description: 'What the learner got right or missed' },
          correct_previous: { type: 'boolean', description: 'True to replace your earlier rating of this card in this session (the learner disagreed)' },
          missed: { type: 'array', maxItems: 12, description: 'With again or hard: the answer lines (L numbers from rmo_topic) the learner missed, each with a short question that asks for that part without giving the answer, e.g. How often do you check the sodium during correction?', items: { type: 'object', properties: { line: { type: 'integer', minimum: 1 }, question: { type: 'string', maxLength: 120 } }, required: ['line', 'question'], additionalProperties: false } } },
          required: ['card', 'rating', 'reason'], additionalProperties: false },
        execute: async (_id, input, signal) => { if (signal && signal.aborted) throw new Error('cancelled'); return toolRate(input, context); } },
      { name: 'rmo_rate_many', label: 'RMO ratings', description: 'Rate several RMO recall cards at once (for example all the cards one ward scenario tested), from the learner\'s own answers. Same rules and effect as rmo_rate.',
        parameters: { type: 'object', properties: { ratings: { type: 'array', minItems: 1, maxItems: 30, items: { type: 'object', properties: {
          card: { type: 'string', minLength: 1, maxLength: 40 }, rating: { type: 'string', enum: ['again', 'hard', 'good', 'easy'] },
          reason: { type: 'string', minLength: 1, maxLength: 400 }, correct_previous: { type: 'boolean' }, missed: { type: 'array', maxItems: 12, description: 'With again or hard: the answer lines (L numbers from rmo_topic) the learner missed, each with a short question that asks for that part without giving the answer, e.g. How often do you check the sodium during correction?', items: { type: 'object', properties: { line: { type: 'integer', minimum: 1 }, question: { type: 'string', maxLength: 120 } }, required: ['line', 'question'], additionalProperties: false } } }, required: ['card', 'rating', 'reason'], additionalProperties: false } } },
          required: ['ratings'], additionalProperties: false },
        execute: async (_id, input, signal) => { if (signal && signal.aborted) throw new Error('cancelled'); return toolRateMany(input, context); } }
    ]
  });

  /* ---------- settings and log (called from main.js) ---------- */
  ctx.handle('status', async () => {
    let idx = null; try { idx = await index(); } catch (e) {}
    return { linked: !!st.token, lastSync: st.lastSync, lastError: st.lastError, pending: Object.keys(st.pending).length,
      log: st.log.slice(-60).reverse().map(l => ({ at: l.at, card: l.card, q: l.q, topic: l.topic, rating: l.rating, reason: l.reason, applied: l.applied, replaced: !!l.replaced, next: l.next || null, result: l.result || '' })),
      topics: idx ? idx.topics.map(t => ({ id: t.id, name: t.name, cards: t.cards, notes: SITE + 'lh/topics/' + t.id + '.md' })) : [] };
  });
  ctx.handle('link', async (input) => {
    const code = String((input && input.code) || '').replace(/\D/g, '');
    if (code.length !== 4) throw new Error('Type the 4 digits shown in the RMO app (Settings > Kindle).');
    const tok = await rpc('rmo_kindle_claim', { pin: code });
    if (typeof tok !== 'string' || !tok) throw new Error('That code was not accepted. Make a new one in the RMO app.');
    st.token = tok.toUpperCase(); st.snap = null; save();
    await syncNow();
    return { linked: true };
  });
  ctx.handle('unlink', async () => { st.token = null; st.snap = null; save(); return { linked: false, pending: Object.keys(st.pending).length }; });
  ctx.handle('sync', async () => { await syncNow(); return { ok: true, pending: Object.keys(st.pending).length }; });
};
