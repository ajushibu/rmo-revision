/* RMO Revision bridge for LearnHarness (frontend): link to the RMO account, see every rating the tutor sent, and the topic notes files. */
const COLORS = { again: '#d9534f', hard: '#d99a2b', good: '#3f9b57', easy: '#3d7fd9' };
const WORD = { again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy' };

function el(doc, tag, cls, text) { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function ago(ms) {
  if (!ms) return 'never';
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60); if (h < 24) return h + ' h ago';
  return new Date(ms).toLocaleDateString();
}

export function activate(ctx) {
  function panel(container, signal) {
    const doc = container.ownerDocument, root = el(doc, 'div', 'rmob');
    container.append(root);
    const widgets = [];
    const keep = (w) => { widgets.push(w); return w; };
    const clear = () => { while (widgets.length) { try { widgets.pop().dispose(); } catch (e) {} } root.replaceChildren(); };

    async function draw(msg, isErr) {
      let s;
      try { s = await ctx.call('status'); } catch (e) { s = null; msg = msg || e.message; isErr = true; }
      if (signal.aborted) return;
      clear();
      root.append(el(doc, 'h2', 'rmob-h', 'RMO Revision'));
      root.append(el(doc, 'p', 'rmob-muted', 'Lets the LearnHarness tutor teach your RMO topics as a connected picture, quiz your cards, and rate them in your RMO schedule, as if you had pressed the button in the app.'));
      if (msg) root.append(el(doc, 'p', isErr ? 'rmob-err' : 'rmob-ok', msg));
      if (!s) return;

      const box = el(doc, 'div', 'rmob-box'); root.append(box);
      if (!s.linked) {
        box.append(el(doc, 'p', null, 'Not linked. In the RMO app open Settings > Kindle and make a code, then type its 4 digits here (it lasts 10 minutes). Your Kindle stays linked.'));
        const row = el(doc, 'div', 'rmob-row'), input = el(doc, 'input', 'rmob-input');
        input.type = 'text'; input.inputMode = 'numeric'; input.maxLength = 4; input.placeholder = '1234'; input.setAttribute('aria-label', '4-digit code from the RMO app');
        const b = el(doc, 'div'); row.append(input, b); box.append(row);
        const go = async () => { try { await ctx.call('link', { code: input.value }); draw('Linked. Your schedule, notes and context are now visible to the tutor.'); } catch (e) { draw(e.message, true); } };
        keep(ctx.ui.mountButton(b, { label: 'Link', onClick: go }, { signal }));
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      } else {
        box.append(el(doc, 'p', null, 'Linked to your RMO account. Last sync ' + ago(s.lastSync) + '.' + (s.pending ? ' ' + s.pending + ' rating(s) waiting to be sent.' : '')));
        if (s.lastError) box.append(el(doc, 'p', 'rmob-err', s.lastError));
        const row = el(doc, 'div', 'rmob-row'), b1 = el(doc, 'div'), b2 = el(doc, 'div'); row.append(b1, b2); box.append(row);
        keep(ctx.ui.mountButton(b1, { label: 'Sync now', onClick: async () => { try { const r = await ctx.call('sync'); draw(r.pending ? r.pending + ' rating(s) still waiting.' : 'Synced.'); } catch (e) { draw(e.message, true); } } }, { signal }));
        keep(ctx.ui.mountButton(b2, { label: 'Unlink', variant: 'secondary', onClick: async () => { await ctx.call('unlink'); draw('Unlinked. Ratings already sent stay in RMO.'); } }, { signal }));
      }

      root.append(el(doc, 'h3', 'rmob-h3', 'Topics'));
      if (!s.topics.length) root.append(el(doc, 'p', 'rmob-muted', 'Could not reach the RMO site for the topic list.'));
      const how = el(doc, 'p', 'rmob-muted', 'For the map: download a topic\'s notes file and import it into your LearnHarness knowledge, so it can build the topic\'s map. Then start a teaching session and ask to study the RMO topic.');
      root.append(how);
      for (const t of s.topics) {
        const p = el(doc, 'p', 'rmob-topic'); p.append(el(doc, 'b', null, t.name), doc.createTextNode(' (' + t.cards + ' cards) · '));
        const a = el(doc, 'a', null, 'notes file'); a.href = t.notes; a.target = '_blank'; a.rel = 'noopener noreferrer'; p.append(a);
        root.append(p);
      }

      root.append(el(doc, 'h3', 'rmob-h3', 'Ratings the tutor sent'));
      if (!s.log.length) root.append(el(doc, 'p', 'rmob-muted', 'None yet.'));
      for (const l of s.log) {
        const r = el(doc, 'div', 'rmob-log' + (l.replaced ? ' rmob-replaced' : ''));
        const top = el(doc, 'div', 'rmob-logtop'), badge = el(doc, 'span');
        top.append(badge, el(doc, 'b', null, ' ' + l.card + ' '), el(doc, 'span', null, l.q), el(doc, 'span', 'rmob-muted', ' · ' + ago(l.at)));
        keep(ctx.ui.mountBadge(badge, { text: WORD[l.rating] || l.rating, color: COLORS[l.rating] }, { signal }));
        r.append(top);
        r.append(el(doc, 'div', 'rmob-muted', (l.replaced ? 'Corrected later. ' : '') + (l.applied ? 'Back in ' + l.next + '. ' : '') + (l.result ? l.result.charAt(0).toUpperCase() + l.result.slice(1) + '.' : '')));
        r.append(el(doc, 'div', 'rmob-reason', 'Why: ' + l.reason));
        root.append(r);
      }
    }
    draw();
    return () => clear();
  }

  ctx.registerSettings((container, signal) => panel(container, signal));
  ctx.registerView({ id: 'ratings', name: 'RMO Revision', mount: (container, signal) => panel(container, signal) });
  ctx.registerAction({ id: 'open', name: 'RMO Revision ratings', run: () => ctx.app.openView('ratings') });
  ctx.placeAction({ id: 'sidebar-open', actionId: 'open', location: 'sidebar' });

  // Several cards rated from one scenario: one line per card.
  ctx.registerToolRenderer({
    toolName: 'rmo_rate_many',
    mount(container, tool) {
      const doc = container.ownerDocument, box = el(doc, 'div', 'rmob-tool rmob-many'), badges = [];
      container.append(box);
      if (tool.state === 'output-error') box.append(el(doc, 'span', 'rmob-err', 'RMO ratings failed: ' + (tool.errorText || 'error')));
      else if (tool.state === 'output-available' && tool.output && Array.isArray(tool.output.many)) {
        for (const o of tool.output.many) {
          const row = el(doc, 'div', 'rmob-tool'), b = el(doc, 'span');
          row.append(b, el(doc, 'b', null, ' ' + o.card + ' '), el(doc, 'span', 'rmob-muted', o.applied ? 'back in ' + o.next : (o.note === 'early' ? 'not due yet, schedule unchanged' : 'not counted twice')));
          if (o.missed && o.missed.length) row.append(el(doc, 'span', 'rmob-missed', ' · missed: ' + o.missed.join(' / ')));
          badges.push(ctx.ui.mountBadge(b, { text: WORD[o.rating] || o.rating, color: COLORS[o.rating] }, { signal: tool.signal }));
          box.append(row);
        }
        if (tool.output.where) box.append(el(doc, 'div', 'rmob-muted', tool.output.where.charAt(0).toUpperCase() + tool.output.where.slice(1) + '.'));
      } else box.append(el(doc, 'span', 'rmob-muted', 'Rating RMO cards…'));
      return () => { badges.forEach(b => b.dispose()); container.replaceChildren(); };
    }
  });

  // A small card in the lesson each time a card is rated, so you can see what was sent.
  ctx.registerToolRenderer({
    toolName: 'rmo_rate',
    mount(container, tool) {
      const doc = container.ownerDocument, box = el(doc, 'div', 'rmob-tool');
      container.append(box);
      let badge = null;
      if (tool.state === 'output-error') box.append(el(doc, 'span', 'rmob-err', 'RMO rating failed: ' + (tool.errorText || 'error')));
      else if (tool.state === 'output-available' && tool.output) {
        const o = tool.output, b = el(doc, 'span');
        box.append(b, el(doc, 'b', null, ' ' + o.card + ' '), el(doc, 'span', 'rmob-muted', o.applied ? 'back in ' + o.next + ' · ' + o.where : (o.note === 'early' ? 'not due yet, schedule unchanged' : 'not counted twice')));
        if (o.missed && o.missed.length) box.append(el(doc, 'div', 'rmob-missed', 'Missed, shown on the card front: ' + o.missed.join(' / ')));
        badge = ctx.ui.mountBadge(b, { text: WORD[o.rating] || o.rating, color: COLORS[o.rating] }, { signal: tool.signal });
      } else box.append(el(doc, 'span', 'rmob-muted', 'Rating an RMO card…'));
      return () => { if (badge) badge.dispose(); container.replaceChildren(); };
    }
  });
}
