/* DKA: concepts and cases (easy + hard).
   Sources: eTG Diabetic ketoacidosis and Hyperosmolar hyperglycaemia in adults (Diabetes, amended August 2022) and the Queensland Health adult DKA guideline (December 2023), as quoted in the Malleus deck;
   WA Country Health Service adult DKA guideline (v3, April 2024), used as the one protocol for rates until GV Health's chart is added; ADS, ADEA, ANZCA and NZSSD SGLT2 inhibitor DKA alert (July 2022). */
(function (w) {
  var o = function (q, t, fb, vit) { var r = { q: q, t: t, fb: fb }; if (vit) r.vit = vit; return r; };
  var rule = function (q) { return function (why, x) { var r = { q: q, why: why }; for (var k in x || {}) r[k] = x[k]; return r; }; };
  var N = rule('need'), G = rule('good'), S = rule('skip'), X = rule('harm');
  var PL = function (c, m, r) { return { call: { best: [c[0]], ok: c[1] || [], why: c[2], crit: !!c[3] }, monitor: { best: [m[0]], ok: m[1] || [], why: m[2] }, review: { best: [r[0]], ok: r[1] || [], why: r[2] } }; };
  w.RMO_CONCEPTS = {
    'dk-dx': { n: 'Is it DKA, and how bad', tab: 1, r: 'Ketones plus acidosis. A normal glucose does not rule it out (SGLT2 inhibitors, pregnancy).' },
    'dk-k': { n: 'Potassium before insulin', tab: 2, r: 'No insulin infusion until potassium is above 3.5. Replace it in the fluids and recheck every 1 to 2 hours.' },
    'dk-ins': { n: 'Fluids and the fixed-rate insulin', tab: 2, r: 'Sodium chloride 0.9% first, then a fixed-rate insulin infusion by weight, basal insulin continued.' },
    'dk-glu': { n: 'Glucose falling: add glucose, keep insulin', tab: 3, r: 'When the glucose is under about 15, add glucose. Never stop the insulin until the ketones are under 0.6.' },
    'dk-off': { n: 'Resolution and the switch to subcutaneous', tab: 4, r: 'Resolved = ketones under 0.6. Subcutaneous insulin at least an hour before the drip stops.' }
  };
  w.RMO_CASES = [
  {
    id: 'dka1', title: 'The student with a stomach bug', time: '23:10', where: 'Emergency department',
    blurb: 'A 19-year-old with type 1 diabetes has vomited all day and stopped her insulin. Tests the diagnosis, the potassium check and the insulin drip.',
    intro: '19-year-old woman, type 1 diabetes. Gastro for a day, could not keep food down, so she skipped her insulin. Now breathing deeply and drowsy. Weight 60 kg.',
    vit: { rhythm: 'sinus', hr: 124, sbp: 102, dbp: 60, spo2: 98, rr: 30 },
    facts: ['19F, type 1 diabetes on glargine and aspart', 'No insulin for 24 hours', 'Vomiting, abdominal pain, deep fast breathing', 'Finger-prick glucose 27 mmol/L', 'Weight 60 kg'],
    decisions: [
      { tag: 'dk-dx', scene: 'Venous gas: pH 7.08, bicarbonate 7, blood ketones 6.1. What is this?', opts: [
        o('best', 'Severe DKA: get your registrar and plan for HDU', 'pH under 7.1, bicarbonate under 10 and ketones above 6 are all severe. She needs senior help and a monitored bed.'),
        o('ok', 'DKA, start the ward protocol and review in the morning', 'Right diagnosis, but severe DKA needs senior help now, not in the morning.'),
        o('poor', 'Gastroenteritis with dehydration: fluids and anti-emetics', 'The ketones and acidosis make this DKA. Fluids alone will not switch off the ketones.'),
        o('harm', 'Wait for the formal lab glucose before treating', 'The gas and ketones already make the diagnosis. Waiting delays treatment of a severe acidosis.')] },
      { tag: 'dk-k', scene: 'The first litre of sodium chloride 0.9% is running. The potassium comes back at 3.2. The nurse has the insulin drip ready.', reveal: ['Potassium 3.2 mmol/L'], opts: [
        o('best', 'Hold the insulin, replace potassium, recheck within the hour, tell your registrar', 'No insulin infusion until potassium is above 3.5 (eTG). Insulin would drive it lower and risk an arrhythmia.', { hr: 118 }),
        o('poor', 'Start the insulin and add potassium to the next bag', 'Insulin will push the potassium even lower. Replace first, then start the insulin above 3.5.'),
        o('poor', 'Start the insulin at half rate', 'Any insulin will drop the potassium further. Hold it until the potassium is above 3.5.'),
        o('harm', 'Give 20 mmol of potassium as an IV push', 'Never push potassium: it can stop the heart. It goes in a bag, at a controlled rate.')] },
      { tag: 'dk-ins', scene: 'An hour later the potassium is 4.1. Your registrar says start the insulin. What do you write?', reveal: ['Potassium 4.1 mmol/L'], opts: [
        o('best', 'Actrapid 50 units in 50 mL, fixed rate 6 units/hour (0.1 units/kg), keep her glargine, potassium in each bag', '0.1 units/kg/hour of actual weight, the usual basal insulin continued, and 40 mmol potassium per litre while potassium is 3.5 to 5.5.', { hr: 110, rr: 26 }),
        o('ok', 'Fixed rate 6 units/hour, and stop her glargine while the drip runs', 'The rate is right, but keep the basal insulin going: it makes the switch back to subcutaneous insulin safe.', { hr: 112, rr: 27 }),
        o('poor', 'Insulin by a sliding scale on the glucose reading', 'DKA needs a fixed-rate insulin infusion to switch off the ketones, not a scale that follows the glucose.'),
        o('harm', 'A 10-unit IV bolus of Actrapid, then the infusion', 'A bolus is not part of Australian DKA protocols and drops the potassium fast.')] },
      { tag: 'dk-glu', scene: 'Three hours on: glucose 13, ketones 3.0, pH 7.21. The nurse asks whether to turn the insulin off as the glucose is "nearly normal".', reveal: ['Glucose 13 mmol/L, ketones 3.0, pH 7.21'], opts: [
        o('best', 'Keep the insulin running and add glucose 10% at 125 mL/hour', 'The ketones are not cleared. Glucose 10% at 125 mL/hour once the glucose is under 14 lets the insulin keep working.', { hr: 100, rr: 22 }),
        o('ok', 'Keep the insulin and add glucose 10% at 50 mL/hour', 'Right idea, but too little glucose: the protocol rate is 125 mL/hour.', { hr: 102, rr: 22 }),
        o('poor', 'Halve the insulin and recheck in 2 hours', 'Cutting the insulin slows ketone clearance. Add glucose instead.'),
        o('harm', 'Stop the insulin: the glucose has come down', 'Stopping insulin lets the ketones climb again. DKA resolves on ketones, not glucose.', { hr: 118, rr: 28 })] },
      { tag: 'dk-off', scene: 'Next morning: ketones 0.4, bicarbonate 20, she wants breakfast. How do you stop the drip?', reveal: ['Ketones 0.4 mmol/L, bicarbonate 20'], opts: [
        o('best', 'Aspart with breakfast, keep the drip running for an hour after it; glargine continued', 'Overlap the insulin so there is no gap: subcutaneous insulin at least an hour before the drip stops (eTG).', { hr: 88, rr: 16 }),
        o('poor', 'Stop the drip now and give her usual insulin at lunch', 'A gap with no insulin can bring the DKA straight back.'),
        o('poor', 'Keep the drip running until the glucose is under 8', 'The glucose is not the target. She is resolved; switch over with a meal.'),
        o('harm', 'Stop all insulin until she is eating well', 'Type 1 diabetes always needs insulin. Without it the DKA returns.')] }
    ],
    ends: { hi: 'Potassium first, insulin with glucose, an overlap at breakfast. She goes home on day 2 with a sick-day plan.', mid: 'She recovers, but a gap or a delay made the night harder than it needed to be.', lo: 'Her potassium dropped and the ketones came back. She went to ICU.' },
    hard: { debrief: 'Fluids first. No insulin until potassium is above 3.5. Then a fixed-rate drip with basal insulin kept, glucose added when it falls under 14, and an hour of overlap when she eats.', steps: [
      { label: 'The first hour', tag: 'dk-k', time: '23:10', window: 'Now: the first hour',
        scene: 'Venous gas: pH 7.08, bicarbonate 7, ketones 6.1. Glucose 27, potassium 3.2. Systolic 102, weight 60 kg. What do you order?',
        first: ['nacl_rx'], firstWhy: 'Fluid first. Insulin has to wait for the potassium.',
        plan: PL(['reg', ['icu'], 'Severe DKA with potassium under 3.5: your registrar now, and an HDU bed.'], ['spo2ecg', [], 'Potassium 3.2 and about to fall: continuous ECG.'], ['h1', ['m20'], 'Potassium, glucose, ketones and gas again within the hour.']),
        orders: {
          nacl_rx: N('Sodium chloride 0.9%: 1 L over the first hour, then by the DKA chart.', { d: [0], harmDose: [3], crit: true }),
          kcl_bag: N('Potassium 3.2: replace it now, 40 mmol in each 1 L bag after the first. In DKA up to 20 mmol an hour can run peripherally for 4 hours, on a monitor.', { d: [0], harmDose: [1, 2], crit: true }),
          kcl_iv: G('Potassium by pump is also fine at a safe rate, on a monitor.', { d: [0], harmDose: [1, 2, 3] }),
          dka_ins: X('No insulin infusion while potassium is under 3.5 (eTG). It would push the potassium lower.', { harmDose: [0, 1, 2, 3] }),
          dka_chart: N('Start the hospital DKA chart: it sets the rates and the checks.'),
          ketones: N('Blood ketones, then hourly.'), vbg: N('Venous gas: pH, bicarbonate and a fast potassium.'), bsl: N('Glucose every hour.'),
          uec: N('Potassium, urea and creatinine: potassium again within the hour.'), ecg: N('Potassium 3.2: look for U waves and ectopics.'),
          ivc: G('Two cannulas: one for fluid and potassium, one for the insulin and glucose later.'), fbal: G('Fluid balance and urine output.'),
          bcult: G('Look for infection as the trigger.'), fbc: G('Part of the trigger screen.'), bhcg: G('A 19-year-old woman: pregnancy changes the risk and the plan.'),
          antiemetic: G('She is vomiting.', { d: [0] }),
          basal: G('Keep her usual glargine going: it makes the switch back safe later.', { d: [0], harmDose: [2] }),
          bicarb: X('Bicarbonate is not indicated in DKA.', { harmDose: [0, 1, 2] }),
          gluc10: S('Glucose 27: no glucose yet. It starts when the glucose is under 14.'),
          corr_ins: X('A correction scale cannot switch off ketones.', { harmDose: [0, 1] })
        },
        ok: { text: 'At 00:15 the potassium is 3.9 and the pH 7.12. The insulin can start.', vit: { hr: 116, sbp: 108 }, facts: ['00:15: potassium 3.9, pH 7.12, glucose 24'] },
        miss: { text: 'Part of the first-hour plan was missed. At midnight the potassium fell to 2.6, with ectopics on the monitor. Your registrar took over: fluids running, potassium replaced, insulin held. By 00:20 the potassium is back to 3.9.', vit: { rhythm: 'sinus', hr: 122 }, facts: ['Midnight: potassium 2.6 with ectopics; replaced, 3.9 by 00:20'] } },
      { label: 'Start the insulin', tag: 'dk-ins', time: '00:20', window: 'The next 3 hours',
        scene: 'Potassium 3.9, glucose 24, ketones 5.6, weight 60 kg. Your registrar says start the insulin. What do you order?',
        plan: PL(['none', ['reg'], 'Your registrar has the plan: update them at the next result.'], ['spo2ecg', ['q15'], 'Potassium is being replaced while insulin pushes it down: keep the ECG.'], ['h1', [], 'Glucose and ketones hourly, potassium at 1, 3 and 5 hours.']),
        orders: {
          dka_ins: N('Fixed-rate insulin 0.1 units/kg/hour: 6 units/hour for 60 kg.', { d: [0], harmDose: [2, 3], crit: true }),
          kcl_bag: N('40 mmol potassium in each 1 L bag while potassium is 3.5 to 5.5.', { d: [0], harmDose: [1, 2] }),
          basal: N('Usual glargine continued (do not omit it).', { d: [0, 1], harmDose: [2] }),
          nacl_rx: N('Fluids continue by the chart.', { d: [0], harmDose: [3] }),
          bsl: N('Glucose every hour.'), ketones: N('Ketones every hour for 6 hours.'), uec: N('Potassium at 1, 3 and 5 hours.'), vbg: G('Gas hourly for 6 hours.'),
          enox: G('VTE prophylaxis.', { d: [0], harmDose: [1] }),
          gluc10: S('Glucose 24: not yet. Start it when the glucose is under 14.'),
          corr_ins: X('A correction scale cannot switch off ketones.', { harmDose: [0, 1] }),
          bicarb: X('Not indicated in DKA.', { harmDose: [0, 1, 2] })
        },
        ok: { text: 'By 03:00 the glucose is 13, ketones 3.0, pH 7.21. The nurse asks whether to stop the insulin now the glucose is nearly normal.', vit: { hr: 104, rr: 24 }, facts: ['03:00: glucose 13, ketones 3.0, pH 7.21, potassium 4.3'] },
        miss: { text: 'Part of the insulin plan was missed. At 02:00 the ketones had barely moved (5.4) and the potassium was 3.1. Your registrar fixed the insulin and the potassium. By 03:00 the glucose is 13, ketones 3.0, pH 7.21.', vit: { hr: 110, rr: 26 }, facts: ['02:00: ketones 5.4, potassium 3.1; corrected by your registrar', '03:00: glucose 13, ketones 3.0, pH 7.21'] } },
      { label: 'The glucose is 13', tag: 'dk-glu', time: '03:00', window: 'Until the ketones clear',
        scene: 'Glucose 13, ketones 3.0, pH 7.21. The insulin is running. What do you change?',
        plan: PL(['none', ['reg'], 'Improving as expected: no new call.'], ['spo2ecg', ['q15'], 'Potassium still being replaced: keep the ECG.'], ['h1', [], 'Hourly glucose and ketones until the ketones are under 0.6.']),
        orders: {
          gluc10: N('Glucose 10% at 125 mL/hour beside the saline, now the glucose is under 14.', { d: [0], harmDose: [], crit: true }),
          dka_ins: N('Keep the insulin at 0.1 units/kg/hour: the ketones are not cleared.', { d: [0], harmDose: [2, 3] }),
          bsl: N('Hourly.'), ketones: N('Hourly until under 0.6.'), uec: G('Potassium at 5 hours, then every 4 to 6 hours.'),
          sc_switch: X('Not resolved: ketones 3.0. Switching now brings the DKA back.'),
          fluids_stop: X('She still needs fluid and potassium.')
        },
        ok: { text: 'At 08:00 the ketones are 0.4 and the bicarbonate 20. She wants breakfast.', vit: { hr: 90, rr: 16 }, facts: ['08:00: ketones 0.4, bicarbonate 20, glucose 8.1'] },
        miss: { text: 'The insulin was not kept going with glucose. By 05:00 the ketones had climbed back to 4.1. Your registrar restarted the full insulin with glucose 10%. At 08:00 the ketones are finally 0.4 and the bicarbonate 20.', vit: { hr: 92, rr: 16 }, facts: ['05:00: ketones back up to 4.1; insulin restarted with glucose', '08:00: ketones 0.4, bicarbonate 20'] } },
      { label: 'Breakfast', tag: 'dk-off', time: '08:00', window: 'Coming off the drip',
        scene: 'Ketones 0.4, bicarbonate 20, eating breakfast. How do you come off the drip?',
        plan: PL(['none', [], 'Resolved: no call needed.'], ['routine', [], 'Off the drip and eating: routine obs.'], ['h4', ['h1'], 'Glucose before meals; check the plan before lunch.']),
        orders: {
          sc_switch: N('Aspart with breakfast, and keep the drip running for an hour after it.', { crit: true }),
          prandial: N('Mealtime aspart with meals.', { d: [1], harmDose: [2] }),
          basal: N('Usual glargine.', { d: [0], harmDose: [2] }),
          diab_team: N('Why did this happen? Education before home.'), sick_day: G('Keep insulin going when unwell, check ketones.'),
          bsl: N('Before meals and at bedtime.'), fluids_stop: G('Once eating and drinking.')
        },
        ok: { text: 'The drip comes off at 09:15. She goes home on day 2 with a sick-day plan.' },
        miss: { text: 'The drip stopped before any subcutaneous insulin. By lunch her ketones are 2.2 and climbing.' } }
    ] }
  },
  {
    id: 'dka2', title: 'Two days after the hip', time: '02:40', where: 'Orthopaedic ward',
    blurb: 'A 68-year-old with type 2 diabetes on empagliflozin is vomiting after a hip replacement. Glucose 9. Tests euglycaemic DKA.',
    intro: '68-year-old man, day 2 after a hip replacement. Type 2 diabetes on metformin and empagliflozin. Eating little since surgery, now vomiting with abdominal pain and breathing fast.',
    vit: { rhythm: 'sinus', hr: 112, sbp: 118, dbp: 70, spo2: 95, rr: 26 },
    facts: ['68M, day 2 after a right hip replacement', 'Type 2 diabetes: metformin, empagliflozin (taken the morning before surgery)', 'Eating very little since surgery', 'Nausea, vomiting, abdominal pain', 'Finger-prick glucose 9.2 mmol/L'],
    decisions: [
      { tag: 'dk-dx', scene: 'The surgical team thinks it is an ileus. What do you check first?', opts: [
        o('best', 'Blood ketones and a venous gas now', 'On an SGLT2 inhibitor and unwell: ketones above 1.0 means a gas; base excess under -5 means DKA even with a normal glucose (ADS alert).'),
        o('ok', 'Abdominal X-ray, then ketones if it is clear', 'Ileus is possible, but euglycaemic DKA is the dangerous miss. Check ketones first: it is quick.'),
        o('poor', 'The glucose is 9, so DKA is ruled out: anti-emetic and review', 'SGLT2 inhibitors cause DKA with a near-normal glucose.'),
        o('harm', 'Urine dipstick for ketones and treat if strongly positive', 'Urine ketones can be falsely reassuring. Use blood ketones (ADS alert).')] },
      { tag: 'dk-dx', scene: 'Ketones 4.8, pH 7.19, bicarbonate 11, base excess -14. What does this mean?', reveal: ['Ketones 4.8, pH 7.19, bicarbonate 11, base excess -14'], opts: [
        o('best', 'Euglycaemic DKA from the SGLT2 inhibitor: stop it and start DKA treatment', 'Ketones plus acidosis is DKA, whatever the glucose. Stop the empagliflozin now (eTG).'),
        o('poor', 'Lactic acidosis from metformin: stop the metformin', 'Possible, so check a lactate, but the ketones of 4.8 make this DKA.'),
        o('poor', 'Starvation ketosis: start him eating', 'Starvation does not cause a pH of 7.19. This is DKA.'),
        o('harm', 'Bicarbonate infusion to correct the pH', 'Bicarbonate is not indicated in DKA.')] },
      { tag: 'dk-ins', scene: 'Potassium 4.4. How is the insulin different with a glucose of 9?', reveal: ['Potassium 4.4 mmol/L'], opts: [
        o('best', 'Fixed-rate insulin with glucose running from the start, and fluids', 'The insulin is for the ketones. Glucose goes up at the same time so he does not go hypo.', { hr: 104, rr: 22 }),
        o('poor', 'No insulin: the glucose is already normal', 'Without insulin the ketones keep rising. He needs insulin with glucose.'),
        o('poor', 'Insulin only when the glucose goes above 14', 'The ketones drive the danger here, not the glucose.'),
        o('harm', 'Insulin infusion without any glucose', 'With a glucose of 9 he will go hypo within hours.', { hr: 118 })] },
      { tag: 'dk-off', scene: 'He recovers. The surgical team asks when to restart the empagliflozin.', opts: [
        o('best', 'Not now: diabetes team review first, and never while he is not eating', 'Do not restart an SGLT2 inhibitor after DKA without specialist advice; restart only when eating and drinking normally (ADS).'),
        o('poor', 'Restart it tomorrow with his breakfast', 'Too soon after DKA, and without specialist advice.'),
        o('poor', 'Restart once the glucose is above 10', 'The glucose does not tell you the risk of DKA coming back.'),
        o('ok', 'Leave the decision to the GP', 'Better than restarting it now, but the diabetes team should decide before discharge.')] }
    ],
    ends: { hi: 'Euglycaemic DKA caught early. He is home on day 6 without the SGLT2 inhibitor.', mid: 'He recovers, but the ketones were checked late.', lo: 'It was treated as an ileus. He went to ICU with a pH of 6.9.' },
    hard: { debrief: 'On an SGLT2 inhibitor, check blood ketones and a gas even when the glucose is normal. Euglycaemic DKA needs insulin with glucose from the start, and the drug stays stopped.', steps: [
      { label: 'The ileus call', tag: 'dk-dx', time: '02:40', window: 'Now: the first 20 minutes',
        scene: 'Day 2 after a hip replacement, on empagliflozin, vomiting, breathing fast. Glucose 9.2. The surgical team thinks it is an ileus. What do you order?',
        first: ['ketones'], firstWhy: 'Blood ketones answer the question in a minute.',
        plan: PL(['reg', ['icu'], 'Possible DKA after surgery: your registrar now.'], ['q15', ['spo2ecg'], 'Fast breathing after surgery: close obs.'], ['m20', ['h1'], 'Back with the ketones and gas within 20 minutes.']),
        orders: {
          ketones: N('Blood ketones: on an SGLT2 inhibitor and unwell, above 1.0 means a gas.', { crit: true }),
          vbg: N('Venous gas: base excess under -5 with ketones means DKA, whatever the glucose.', { crit: true }),
          hold_sglt2: N('Stop the empagliflozin now.'), uec: N('Potassium and creatinine.'),
          lactate: G('Metformin lactic acidosis is the other cause to exclude.'), stop_metformin: G('Hold the metformin while this is sorted out.'),
          ecg: G('MI can trigger DKA and hide after surgery.'), trop: G('With the ECG.'), fbc: G('Trigger screen.'), bsl: G('Glucose hourly.'),
          antiemetic: G('He is vomiting.', { d: [0] }),
          urine_dip: S('Urine ketones can mislead. Use blood ketones.'),
          dka_ins: S('Not until the diagnosis is confirmed.', { harmDose: [2, 3] })
        },
        ok: { text: 'Ketones 4.8, pH 7.19, bicarbonate 11, base excess -14, potassium 4.4: euglycaemic DKA.', facts: ['Ketones 4.8, pH 7.19, base excess -14, potassium 4.4, glucose 9.2'] },
        miss: { text: 'The ketones and gas were not checked at first. At 03:10 your registrar asked for them: ketones 5.6, pH 7.12, base excess -17, potassium 4.4. It is euglycaemic DKA, and worse for the delay.', vit: { hr: 120, rr: 30 }, facts: ['03:10: ketones 5.6, pH 7.12, base excess -17, potassium 4.4, glucose 9.2'] } },
      { label: 'Treat it', tag: 'dk-ins', time: '03:15', window: 'The next few hours',
        scene: 'Euglycaemic DKA. Glucose 9.2, potassium 4.4, weight 85 kg. What do you order?',
        plan: PL(['reg', ['icu'], 'DKA on a surgical ward: your registrar, and a monitored bed.'], ['spo2ecg', ['q15'], 'Insulin and potassium: continuous ECG.'], ['h1', [], 'Glucose and ketones hourly.']),
        orders: {
          dka_chart: N('Start the DKA chart.'),
          dka_ins: N('Fixed-rate insulin 0.1 units/kg/hour: the insulin is for the ketones.', { d: [0], harmDose: [2, 3], crit: true }),
          gluc10: N('Glucose 10% at 125 mL/hour from the start: the glucose is already under 14.', { d: [0], crit: true }),
          nacl_rx: N('Sodium chloride 0.9% by the chart.', { d: [0], harmDose: [3] }),
          kcl_bag: N('Potassium 4.4: 40 mmol in each 1 L bag.', { d: [0], harmDose: [1, 2] }),
          hold_sglt2: N('Stopped and not restarted.'), bsl: N('Hourly.'), ketones: N('Hourly.'), uec: N('Potassium at 1, 3 and 5 hours.'), vbg: G('Gas hourly for 6 hours.'),
          diab_team: G('Diabetes team review.'), enox: G('After a hip operation he needs VTE prophylaxis anyway.', { d: [0], harmDose: [1] }),
          bicarb: X('Not indicated in DKA.', { harmDose: [0, 1, 2] }),
          corr_ins: X('A correction scale will not clear ketones.', { harmDose: [0, 1] })
        },
        ok: { text: 'By morning the ketones are 0.5 and the pH 7.34. He is eating.', vit: { hr: 92, rr: 18 } },
        miss: { text: 'The insulin ran without glucose. At 05:30 his glucose is 2.8 and he is sweaty and confused.', vit: { hr: 118 } } }
    ] }
  },
  {
    id: 'dka3', title: 'Not ketotic, very dry', time: '04:15', where: 'Medical ward',
    blurb: 'An 81-year-old from a nursing home with a glucose of 46 and no real ketones. Tests telling HHS from DKA.',
    intro: '81-year-old woman from a nursing home, type 2 diabetes on gliclazide. Three days of drowsiness and poor drinking. Glucose "HI" on the finger-prick meter.',
    vit: { rhythm: 'sinus', hr: 108, sbp: 104, dbp: 58, spo2: 96, rr: 18 },
    facts: ['81F, type 2 diabetes on gliclazide', 'Three days drowsy, drinking little', 'Dry mouth, confused, GCS 13', 'Lab glucose 46 mmol/L, sodium 148, urea 22'],
    decisions: [
      { tag: 'dk-dx', scene: 'Ketones 0.7, pH 7.36, bicarbonate 22. Calculated osmolality 362. What is this?', reveal: ['Ketones 0.7, pH 7.36, bicarbonate 22, osmolality 362'], opts: [
        o('best', 'Hyperosmolar hyperglycaemia (HHS), not DKA', 'Very high glucose and osmolality, no real ketones or acidosis, older, type 2, over days (eTG). It has a higher mortality than DKA.'),
        o('poor', 'Mild DKA', 'No acidosis and ketones under 1.5: this is HHS.'),
        o('poor', 'Dehydration only: oral fluids and recheck', 'An osmolality of 362 with confusion is a medical emergency.'),
        o('harm', 'Severe DKA: start the DKA insulin protocol now', 'Running the DKA protocol drops the glucose and osmolality too fast in HHS.')] },
      { tag: 'dk-ins', scene: 'What goes up first?', opts: [
        o('best', 'Sodium chloride 0.9%; insulin only once the glucose stops falling with fluids', 'In HHS fluids lower the glucose by themselves. Start insulin at 0.05 units/kg/hour only when that stops (eTG).', { hr: 98, sbp: 112 }),
        o('poor', 'Insulin 0.1 units/kg/hour with the fluids', 'That is the DKA dose. In HHS the glucose must come down slowly, 4 to 6 mmol/L an hour (eTG).'),
        o('poor', 'Sodium chloride 0.45% from the start', 'eTG starts with 0.9%. 0.45% is only if the osmolality and glucose stop falling despite 0.9%.'),
        o('harm', 'Fluids as fast as possible: 4 litres in the first 2 hours', 'Too fast for an 81-year-old: aim for about half the deficit over the first 12 hours (eTG).')] },
      { tag: 'dk-k', scene: 'Potassium 4.2. What else does she need tonight?', reveal: ['Potassium 4.2 mmol/L'], opts: [
        o('best', 'Potassium in the fluids aiming for 3.5 to 4.5, VTE prophylaxis, and look for the cause', 'eTG: replace potassium when under 5, goal 3.5 to 4.5. HHS clots arteries and veins. Look for infection or a stroke.'),
        o('ok', 'Recheck the potassium in 4 hours and decide then', 'It will fall as she is rehydrated. Start replacing now with 1 to 2-hourly checks.'),
        o('poor', 'Bicarbonate to protect the kidneys', 'There is no acidosis and no role for bicarbonate.'),
        o('harm', 'Insulin bolus to bring the glucose under 15 tonight', 'Fast drops in glucose and osmolality are dangerous. Target 10 to 15 once on insulin (eTG), slowly.')] }
    ],
    ends: { hi: 'Slow fluids, insulin late and gently. She is back to her usual self in 3 days.', mid: 'She recovers, but too much was done too fast.', lo: 'A fast fall in osmolality: she became more confused and had a seizure.' },
    hard: { debrief: 'HHS is not DKA: slow fluids first, insulin only once the glucose stops falling, at half the DKA rate, and look for the cause.', steps: [
      { label: 'Fluids first', tag: 'dk-dx', time: '04:15', window: 'The first 3 hours',
        scene: 'Glucose 46, osmolality 362, ketones 0.7, pH 7.36, potassium 4.2, sodium 148, GCS 13. Weight 55 kg. What do you order?',
        first: ['nacl_rx'], firstWhy: 'In HHS, fluid alone brings the glucose down.',
        plan: PL(['reg', [], 'HHS has a higher mortality than DKA: tell your registrar.'], ['q15', ['spo2ecg'], 'Confused and dry: close obs while the fluid goes in.'], ['h1', [], 'Glucose, sodium and osmolality every hour or two.']),
        orders: {
          nacl_rx: N('Sodium chloride 0.9%, slowly: about half the deficit over the first 12 hours (eTG).', { d: [2], harmDose: [3], crit: true }),
          dka_ins: S('Not yet: insulin only once the glucose stops falling with fluids, then 0.05 units/kg/hour (eTG).', { harmDose: [0, 2, 3] }),
          serum_osm: N('Osmolality: aim for a fall of about 3 an hour.'), uec: N('Sodium and potassium.'), bsl: N('Hourly: aim for a fall of 4 to 6 mmol/L an hour.'),
          ketones: G('Confirms it is not DKA.'), fbal: N('Fluid balance: slow replacement needs a careful chart.'), gcs: G('Neuro obs.'),
          kcl_bag: G('Potassium in the fluid: eTG replaces when under 5, aiming for 3.5 to 4.5.', { d: [0], harmDose: [1, 2] }),
          enox: G('HHS clots arteries and veins: VTE prophylaxis.', { d: [0], harmDose: [1] }),
          bcult: G('Look for the cause.'), urine_mcs: G('Infection screen.'), cxr: G('Infection screen.'), ecg: G('Look for MI.'), trop: G('With the ECG.'),
          hold_su: G('Hold the gliclazide while unwell.'),
          bicarb: X('There is no acidosis.', { harmDose: [0, 1, 2] }),
          gluc10: S('Glucose 46: no glucose.')
        },
        ok: { text: 'After 3 hours of fluid the glucose is 38 and the osmolality 350. Then it stops falling: 37, then 37.', vit: { hr: 98, sbp: 112 }, facts: ['07:30: glucose 37 and steady, osmolality 349, potassium 3.9'] },
        miss: { text: 'The first hours did not go to plan. Your registrar took over the fluids and stopped any insulin. By 07:30 the glucose is 37 and no longer falling.', vit: { hr: 108, sbp: 106 }, facts: ['07:30: glucose 37 and steady, osmolality 352, potassium 3.9'] } },
      { label: 'The glucose stops falling', tag: 'dk-ins', time: '07:30', window: 'The rest of the day',
        scene: 'Glucose steady at 37 despite fluids. Potassium 3.9. Weight 55 kg. What now?',
        plan: PL(['none', ['reg'], 'Going to plan: update your registrar on the round.'], ['q15', ['routine'], 'Still drowsy: close obs.'], ['h1', [], 'Glucose hourly; osmolality and sodium every few hours.']),
        orders: {
          dka_ins: N('Now start insulin at 0.05 units/kg/hour: about 3 units/hour (eTG).', { d: [1], harmDose: [0, 2, 3], crit: true }),
          nacl_rx: N('Fluids continue slowly.', { d: [2], harmDose: [3] }),
          bsl: N('Hourly: aim for 10 to 15 on insulin.'), serum_osm: N('Every few hours.'), uec: N('Potassium as it falls with insulin.'),
          kcl_bag: G('Potassium 3.9: keep it in the fluid.', { d: [0], harmDose: [1, 2] }),
          gluc10: S('Not now. Add glucose only if it falls under 10 to 15 on insulin.')
        },
        ok: { text: 'The glucose falls about 4 an hour and settles at 12. By evening she is talking.' },
        miss: { text: 'The insulin plan was not right. Her glucose did not come down safely and she was still confused the next morning.' } }
    ] }
  }
  ];
})(window);
