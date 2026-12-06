/* Inpatient diabetes: concepts and cases (easy + hard).
   Sources: Diabetes Australia and ADS, Diabetes in hospital guide (v2, July 2022); ADS-ANZCA Perioperative Diabetes and Hyperglycaemia Guidelines (November 2022), as quoted in the Malleus deck;
   ADS, ADEA, ANZCA and NZSSD SGLT2 inhibitor DKA alert (July 2022); Lee, Ng and Stranks, Endocrinology Today 2014 (steroid hyperglycaemia); eTG Hypoglycaemia in patients with diabetes (2022), as quoted in the Malleus deck. */
(function (w) {
  var o = function (q, t, fb, vit) { var r = { q: q, t: t, fb: fb }; if (vit) r.vit = vit; return r; };
  var rule = function (q) { return function (why, x) { var r = { q: q, why: why }; for (var k in x || {}) r[k] = x[k]; return r; }; };
  var N = rule('need'), G = rule('good'), S = rule('skip'), X = rule('harm');
  var PL = function (c, m, r) { return { call: { best: [c[0]], ok: c[1] || [], why: c[2], crit: !!c[3] }, monitor: { best: [m[0]], ok: m[1] || [], why: m[2] }, review: { best: [r[0]], ok: r[1] || [], why: r[2] } }; };
  w.RMO_CONCEPTS = {
    'id-call': { n: 'The high glucose call: ketones first', tab: 1, r: 'Type 1 or SGLT2 inhibitor and unwell: blood ketones and a gas before anything else.' },
    'id-reg': { n: 'A regimen, not a correction scale', tab: 2, r: 'Basal, mealtime and correction insulin; frequent correction means raise the regimen. Type 1 always keeps basal.' },
    'id-fast': { n: 'Fasting and procedures', tab: 3, r: 'SGLT2 inhibitor off for 3 days; other tablets off on the day; basal insulin continued, rapid-acting held while fasting.' },
    'id-ster': { n: 'Steroid hyperglycaemia', tab: 4, r: 'Morning prednisolone → afternoon highs → morning isophane insulin, cut as the steroid comes down.' }
  };
  w.RMO_CASES = [
  {
    id: 'idm1', title: 'The 22 on the respiratory ward', time: '21:30', where: 'Respiratory ward',
    blurb: 'A COPD patient on prednisolone has evening glucose readings above 20. Tests the steroid pattern and the insulin plan.',
    intro: '74-year-old woman with a COPD flare, day 3 of prednisolone 40 mg each morning. Type 2 diabetes on metformin. The nurse calls: glucose 22 at 9 pm, and 19 at 5 pm.',
    vit: { rhythm: 'sinus', hr: 92, sbp: 138, dbp: 76, spo2: 91, rr: 20 },
    facts: ['74F, COPD flare, prednisolone 40 mg each morning (day 3)', 'Type 2 diabetes: metformin', 'Fasting glucose 7.1 to 7.8', 'Afternoon and evening glucose 17 to 22', 'Eating normally, weight 70 kg'],
    decisions: [
      { tag: 'id-call', scene: 'Glucose 22. She feels well. What do you check before deciding?', opts: [
        o('best', 'Ask about symptoms and eating; she is type 2, not on an SGLT2 inhibitor, and well, so ketones are not urgent', 'Ketones matter most in type 1 and with SGLT2 inhibitors (ADS). Here the pattern points to the steroid.'),
        o('ok', 'Blood ketones anyway', 'Not wrong, and cheap. But the key is seeing the steroid pattern.'),
        o('poor', 'Nothing: steroid highs are expected and harmless', 'Glucose above 20 every evening needs a plan: it slows healing and raises infection risk.'),
        o('harm', 'Stop the prednisolone', 'She needs the steroid for her COPD. Treat the glucose instead.')] },
      { tag: 'id-ster', scene: 'Fasting fine, afternoon and evening high. What fits?', opts: [
        o('best', 'Morning isophane (NPH) insulin, about 0.3 units/kg for 40 mg prednisolone: 21 units', 'Morning prednisolone peaks in the afternoon; isophane given in the morning matches it (Lee 2014: 0.3 units/kg at 30 to 40 mg).', { hr: 90 }),
        o('ok', 'A correction dose tonight and a regular plan tomorrow', 'A correction dose now is reasonable, but the regular plan is what fixes the pattern.'),
        o('poor', 'Night-time glargine', 'Long-acting insulin at night lowers the fasting glucose, which is already fine; it can cause a hypo before breakfast.'),
        o('harm', 'Correction insulin by a sliding scale, no regular insulin', 'A correction scale alone always chases the number (ADS).')] },
      { tag: 'id-ster', scene: 'Which readings will show you if the isophane is right?', opts: [
        o('best', 'Before lunch and before dinner, or 2 hours after lunch', 'These catch the steroid peak. The fasting glucose alone misses it (Lee 2014).'),
        o('poor', 'Fasting glucose only', 'The fasting glucose is spared by morning steroids.'),
        o('poor', 'HbA1c in 3 months', 'Too late to guide insulin in hospital.'),
        o('ok', 'Every 2 hours around the clock', 'Gives the answer, but needlessly often for a stable patient.')] },
      { tag: 'id-ster', scene: 'Day 7: the prednisolone is being weaned to 20 mg. What happens to the isophane?', opts: [
        o('best', 'Reduce it in step with the steroid: about 0.2 units/kg for 20 mg, then guided by readings', 'Insulin comes down with the steroid, or hypos follow (Lee 2014).'),
        o('poor', 'Keep the same dose until the steroid is stopped', 'A falling steroid with the same insulin → afternoon hypos.'),
        o('poor', 'Stop the isophane as soon as the steroid starts coming down', 'At 20 mg she still needs some insulin. Reduce, do not stop.'),
        o('harm', 'Discharge on the full dose with the prednisolone stopping in 3 days', 'Insulin left at full dose after the steroid stops causes hypos at home.')] }
    ],
    ends: { hi: 'Morning isophane matched to the steroid, then weaned with it. Her glucose sits at 7 to 11.', mid: 'Her glucose improved, but the plan missed a step.', lo: 'Highs then hypos: the insulin never matched the steroid.' },
    hard: { debrief: 'Morning prednisolone raises the afternoon glucose. Morning isophane matches it; check before lunch and dinner, and plan to cut the insulin as the steroid comes down.', steps: [
      { label: 'Glucose 22 at 9 pm', tag: 'id-ster', time: '21:30', window: 'Tonight and tomorrow',
        scene: 'Prednisolone 40 mg each morning, day 3. Fasting 7 to 8, afternoon and evening 17 to 22. Well, eating, type 2 on metformin, weight 70 kg. What do you order?',
        plan: PL(['none', ['reg'], 'Well, with a clear pattern: no call needed.'], ['routine', [], 'Routine obs.'], ['am', ['h4'], 'Look at tomorrow\'s afternoon readings.']),
        orders: {
          isophane: N('From tomorrow morning: isophane 0.3 units/kg for 40 mg prednisolone, about 21 units (Lee 2014).', { d: [2], harmDose: [3], crit: true }),
          corr_ins: G('A correction dose tonight is reasonable, as part of a plan.', { d: [0], harmDose: [1] }),
          bsl: N('Before lunch and dinner, or 2 hours after lunch: the fasting glucose misses the steroid.'),
          ketones: S('Type 2, well, not on an SGLT2 inhibitor: not needed.'),
          basal_start: S('Night-time long-acting insulin lowers a fasting glucose that is already fine.'),
          diab_team: G('Fine to involve them if the readings stay above 10.')
        },
        ok: { text: 'Next day: 4 pm glucose 11, 9 pm 10.', facts: ['Day 4: 4 pm 11, 9 pm 10'] },
        miss: { text: 'Correction doses only: 21 again the next evening. The day team started morning isophane on day 5, and by day 7 her readings are 7 to 12.', facts: ['Day 5: isophane started by the day team'] } },
      { label: 'The steroid is coming off', tag: 'id-ster', time: '10:00', window: 'Discharge planning',
        scene: 'Day 7. Prednisolone is down to 20 mg and stops in 3 days. She is going home on isophane. What do you set up?',
        plan: PL(['none', [], 'A plan for discharge.'], ['routine', [], 'Routine obs.'], ['am', [], 'Review on tomorrow\'s round.']),
        orders: {
          hypo_teach: N('Hypo plan: as the steroid stops, the isophane must come down and stop, or she will go hypo.', { crit: true }),
          gp: N('GP review within days to wean the insulin with the steroid.'),
          bsl: N('Home glucose checks before lunch and dinner while on insulin.'),
          diab_team: G('Diabetes educator for injection and meter teaching.')
        },
        ok: { text: 'She goes home with a written plan to cut the isophane as the steroid stops. No hypos.' },
        miss: { text: 'No plan for the insulin. Three days after the steroid stops she has a hypo at home.' } }
    ] }
  },
  {
    id: 'idm2', title: 'Fasting for theatre', time: '22:15', where: 'Surgical ward',
    blurb: 'Two patients fasting for tomorrow\'s list: one type 1 on glargine, one type 2 on an SGLT2 inhibitor. Tests the perioperative rules.',
    intro: 'The nurse in charge has two questions about patients fasting from midnight for tomorrow morning\'s theatre list.',
    vit: { rhythm: 'sinus', hr: 78, sbp: 128, dbp: 74, spo2: 98, rr: 14 },
    facts: ['Bed 4: 32M, type 1 diabetes, glargine 20 units at 9 pm, aspart with meals; laparoscopic cholecystectomy at 8 am', 'Bed 9: 66M, type 2 diabetes on metformin and dapagliflozin; bowel resection at 9 am; dapagliflozin taken this morning'],
    decisions: [
      { tag: 'id-reg', scene: 'Bed 4: "He is fasting from midnight. Should I give the 9 pm glargine?"', opts: [
        o('best', 'Yes, the usual glargine dose tonight; omit the morning aspart while fasting', 'Basal insulin at the usual dose; omit short-acting insulin while fasting (ADS-ANZCA). Type 1 always needs basal.'),
        o('ok', 'Give it, reduced by 20%', 'ADS-ANZCA keeps the usual basal dose; reductions are for a recent overnight hypo. Not dangerous, but not needed.'),
        o('poor', 'Omit it: he is fasting', 'No basal insulin in type 1 → DKA by morning.'),
        o('harm', 'Omit all insulin until he is eating after surgery', 'Hours without insulin in type 1 cause DKA.')] },
      { tag: 'id-fast', scene: 'Bed 9 took dapagliflozin this morning and is booked for 9 am tomorrow.', opts: [
        o('best', 'Tell the surgical team and anaesthetist: it should have stopped 2 days before; check blood ketones and a gas in the morning before theatre', 'SGLT2 inhibitors stop for 3 days: the 2 days before and the day of surgery (ADS-ANZCA, ADS alert). Not stopped: ketones and a gas guide whether to proceed.'),
        o('ok', 'Hold tomorrow\'s dose and let the anaesthetist decide', 'Holding it is right, but the team needs to know now and ketones need checking before theatre.'),
        o('poor', 'Hold tomorrow\'s dose only: that is enough', 'For major surgery it should be off for 3 days.'),
        o('harm', 'Give it as usual tomorrow morning', 'Fasting plus surgery on an SGLT2 inhibitor is the classic setting for euglycaemic DKA.')] },
      { tag: 'id-fast', scene: 'And his metformin?', opts: [
        o('best', 'Omit it on the morning of surgery', 'Metformin and other non-insulin tablets are omitted on the day of surgery (ADS-ANZCA).'),
        o('poor', 'Stop it 3 days before, like the SGLT2 inhibitor', 'Only SGLT2 inhibitors need the 3-day stop.'),
        o('poor', 'Give it as usual with a sip of water', 'All other diabetes tablets are omitted on the day of surgery.'),
        o('ok', 'Omit it and also tonight\'s dose', 'Tonight\'s dose is fine with dinner; the rule is the day of surgery.')] },
      { tag: 'id-call', scene: '6 am: bed 9\'s ketones are 1.4 and the base excess is -3. He feels well.', reveal: ['Bed 9: ketones 1.4, base excess -3, glucose 8.8'], opts: [
        o('best', 'Ketosis without acidosis: tell the anaesthetist and the medical registrar; proceed only with an insulin and glucose plan', 'ADS alert: ketones above 1.0 with base excess above -5 → seek advice, and consider proceeding with insulin and glucose.'),
        o('poor', 'Normal: the glucose is 8.8', 'The glucose does not rule out ketosis on an SGLT2 inhibitor.'),
        o('poor', 'Cancel the surgery and discharge', 'He needs a plan, not discharge. The team decides about theatre.'),
        o('harm', 'Proceed with no changes', 'Ketosis on an SGLT2 inhibitor can become DKA during surgery.')] }
    ],
    ends: { hi: 'Basal kept for the type 1 patient, the SGLT2 inhibitor problem flagged. Both get to theatre safely.', mid: 'Both are safe, but one problem was caught late.', lo: 'One patient was ketotic by morning.' },
    hard: { debrief: 'Type 1 always keeps basal insulin when fasting; hold the rapid-acting. SGLT2 inhibitors stop for 3 days before surgery; if one was not stopped, check ketones and a gas and tell the team.', steps: [
      { label: 'Two fasting patients', tag: 'id-fast', time: '22:15', window: 'Tonight',
        scene: 'Bed 4: type 1, glargine 20 units at 9 pm, fasting from midnight. Bed 9: type 2 on metformin and dapagliflozin, taken this morning, bowel resection at 9 am. What do you order?',
        plan: PL(['none', ['reg'], 'Chart changes and a message to the team: no urgent call.'], ['routine', [], 'Both well: routine obs.'], ['am', ['h4'], 'Check both before theatre.']),
        orders: {
          basal: N('Bed 4: usual glargine tonight. Type 1 always keeps basal insulin.', { d: [0, 1], harmDose: [2], crit: true }),
          prandial: N('Bed 4: hold rapid-acting insulin while fasting.', { d: [0], harmDose: [2] }),
          hold_sglt2: N('Bed 9: withhold the dapagliflozin. It should have stopped 2 days before surgery.', { crit: true }),
          team: N('Tell the surgical team and the anaesthetist about the dapagliflozin.'),
          ketones: N('Bed 9: blood ketones in the morning before theatre.'),
          stop_metformin: G('Bed 9: omit metformin on the morning of surgery.'),
          bsl: N('Both: glucose overnight and before theatre.'),
          dka_ins: S('Neither is unwell or ketotic: no insulin infusion now.', { harmDose: [0, 2, 3] })
        },
        ok: { text: '6 am: bed 4 glucose 7.4. Bed 9 ketones 1.4, base excess -3, glucose 8.8.', facts: ['Bed 9 at 6 am: ketones 1.4, base excess -3, glucose 8.8'] },
        miss: { text: 'Part of tonight\'s plan was missed. The night nurse caught the gap and called your registrar. At 6 am: bed 4 glucose 7.4. Bed 9 ketones 1.4, base excess -3, glucose 8.8.', facts: ['Bed 9 at 6 am: ketones 1.4, base excess -3, glucose 8.8'] } },
      { label: '6 am ketones', tag: 'id-call', time: '06:00', window: 'Before theatre',
        scene: 'Bed 9: ketones 1.4, base excess -3, glucose 8.8. He feels well. Theatre at 9. What do you do?',
        plan: PL(['reg', [], 'Ketosis on an SGLT2 inhibitor before surgery: the medical registrar and the anaesthetist decide.'], ['routine', ['q15'], 'Well: routine obs.'], ['h1', [], 'Recheck ketones before he goes to theatre.']),
        orders: {
          vbg: N('Venous gas: base excess -3 means ketosis without acidosis.'),
          team: N('Tell the anaesthetist: proceed only with an insulin and glucose plan (ADS alert).', { crit: true }),
          ketones: N('Recheck before theatre.'), bsl: G('Glucose before theatre.'),
          dka_ins: S('Not your call alone: the anaesthetist and medical registrar decide on any perioperative insulin and glucose infusion.', { harmDose: [2, 3] }),
          dc_now: X('He is booked for major surgery and ketotic.')
        },
        ok: { text: 'He goes to theatre on an insulin and glucose infusion with hourly ketones. No DKA.' },
        miss: { text: 'He went to theatre with no plan. In recovery: pH 7.22, ketones 3.8.' } }
    ] }
  },
  {
    id: 'idm3', title: 'Corrections every meal', time: '16:30', where: 'General medicine ward',
    blurb: 'A man with pneumonia is getting a correction dose before every meal and stays above 15. Tests building a regimen.',
    intro: '61-year-old man with pneumonia, type 2 diabetes on metformin at home, now on IV antibiotics. Charted correction insulin only. Readings 14 to 19 for two days. Weight 90 kg.',
    vit: { rhythm: 'sinus', hr: 94, sbp: 132, dbp: 80, spo2: 94, rr: 20 },
    facts: ['61M, community-acquired pneumonia, day 2', 'Type 2 diabetes on metformin', 'Correction (sliding scale) insulin only', 'Glucose 14 to 19 before every meal for 2 days', 'Eating about half his meals, weight 90 kg'],
    decisions: [
      { tag: 'id-reg', scene: 'What is wrong with the current plan?', opts: [
        o('best', 'Correction insulin alone only reacts to highs; he needs regular basal (and maybe mealtime) insulin', 'A correction scale alone is not recommended; frequent corrections mean the regimen needs raising (ADS).'),
        o('poor', 'Nothing: the correction doses are working', 'Two days at 14 to 19 means they are not.'),
        o('poor', 'The scale is too small: double every step', 'A bigger scale still only reacts. He needs regular insulin.'),
        o('ok', 'Increase the metformin', 'May help a little, but slowly. He needs insulin while acutely unwell.')] },
      { tag: 'id-call', scene: 'Before changing insulin, is there anything to check?', opts: [
        o('best', 'Why it is high (infection, any steroid, a dextrose drip) and whether he is eating; ketones are less urgent in a well type 2 patient not on an SGLT2 inhibitor', 'Infection raises the glucose. Know how much he eats before giving mealtime insulin.'),
        o('poor', 'Nothing: just start insulin', 'A glucose rise has a reason. Knowing it shapes the plan.'),
        o('ok', 'HbA1c', 'Useful for the discharge plan, but it does not change tonight.'),
        o('harm', 'Restrict his food to bring the glucose down', 'He is unwell and eating half his meals. Do not starve him.')] },
      { tag: 'id-reg', scene: 'You start basal insulin with the correction scale. Who checks it, and when?', opts: [
        o('best', 'Review the readings and the corrections given every day, and raise the basal if corrections are still needed', 'The regimen is reviewed and adjusted daily (ADS).'),
        o('poor', 'Leave it until discharge', 'Daily review is the rule while doses are being found.'),
        o('poor', 'Stop the basal as soon as one reading is under 10', 'One good reading is not a trend.'),
        o('ok', 'Call the diabetes team for all changes', 'Reasonable if the readings stay above 10 and do not improve (ADS), but the ward team can make the first changes.')] }
    ],
    ends: { hi: 'A regimen in place, reviewed daily. His glucose is 7 to 12 by day 4.', mid: 'Better, but slowly.', lo: 'Still chasing highs with correction doses at discharge.' },
    hard: { debrief: 'A correction scale alone only chases highs. Start regular basal insulin, keep the correction scale alongside it, and review every day.', steps: [
      { label: 'Corrections every meal', tag: 'id-reg', time: '16:30', window: 'Today',
        scene: 'Pneumonia, day 2. Type 2 on metformin. Correction insulin only; 14 to 19 before every meal for 2 days. Eating half his meals. What do you order?',
        plan: PL(['none', ['reg'], 'A regimen change you can make.'], ['routine', [], 'Routine obs.'], ['am', [], 'Review the readings tomorrow.']),
        orders: {
          basal_start: N('Start regular basal insulin by the hospital subcutaneous insulin chart.', { d: [0], crit: true }),
          corr_ins: N('Keep the correction scale, but only alongside regular insulin.', { d: [0], harmDose: [1] }),
          bsl: N('Before meals and at bedtime.'),
          drugchart: G('Look for a dextrose drip or a steroid pushing the glucose up.'),
          diab_team: G('Above 10 and not improving: a reason to call the diabetes team (ADS).'),
          ketones: S('Type 2, well, not on an SGLT2 inhibitor: not needed now.')
        },
        ok: { text: 'Next day: 9 to 13 before meals, with two small correction doses.', facts: ['Day 3: 9 to 13 before meals'] },
        miss: { text: 'Still 15 to 19 the next day on correction doses alone. The day team started basal insulin, and the following day he is 9 to 13 before meals.', facts: ['Basal insulin started by the day team'] } },
      { label: 'The next review', tag: 'id-reg', time: '09:00', window: 'The ward round',
        scene: 'Ward round: before meals 9 to 13, two correction doses yesterday. What do you do?',
        plan: PL(['none', [], 'Routine adjustment.'], ['routine', [], 'Routine obs.'], ['am', [], 'Review again tomorrow.']),
        orders: {
          drugchart: N('Review the readings and the corrections given; raise the basal if corrections are still needed (ADS: review daily).', { crit: true }),
          bsl: N('Before meals and at bedtime.'),
          diab_team: G('Optional now that it is improving.'),
          corr_ins: G('Keep it alongside the basal.', { d: [0], harmDose: [1] })
        },
        ok: { text: 'A small rise in basal. By day 4 his glucose is 7 to 11.' },
        miss: { text: 'No one reviewed the readings. Still above 12 at discharge.' } }
    ] }
  }
  ];
})(window);
