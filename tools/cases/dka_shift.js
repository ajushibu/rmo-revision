/* DKA: concepts and cases (Easy only for now; a Hard version can be added later with a `hard` block per case).
   Sources: eTG Diabetic ketoacidosis and Hyperosmolar hyperglycaemia in adults (Diabetes, amended August 2022) and the Queensland Health adult DKA guideline (December 2023), as quoted in the Malleus deck;
   WA Country Health Service adult DKA guideline (v3, April 2024); NSW ACI DKA and HHS ED flow chart (2022); ADS, ADEA, ANZCA and NZSSD SGLT2 inhibitor DKA alert (July 2022). */
(function (w) {
  var o = function (q, t, fb, vit) { var r = { q: q, t: t, fb: fb }; if (vit) r.vit = vit; return r; };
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
        o('best', 'Severe DKA: get your registrar and plan for HDU', 'pH under 7.1, bicarbonate under 10 and ketones above 6 are all severe (WA). She needs senior help and a monitored bed.'),
        o('ok', 'DKA, start the ward protocol and review in the morning', 'Right diagnosis, but severe DKA needs senior help now, not in the morning.'),
        o('poor', 'Gastroenteritis with dehydration: fluids and anti-emetics', 'The ketones and acidosis make this DKA. Fluids alone will not switch off the ketones.'),
        o('harm', 'Wait for the formal lab glucose before treating', 'The gas and ketones already make the diagnosis. Waiting delays treatment of a severe acidosis.')] },
      { tag: 'dk-k', scene: 'The first litre of sodium chloride 0.9% is running. The potassium comes back at 3.2. The nurse has the insulin drip ready.', reveal: ['Potassium 3.2 mmol/L'], opts: [
        o('best', 'Hold the insulin, replace potassium, recheck within the hour, tell your registrar', 'No insulin infusion until potassium is above 3.5 (eTG, Queensland). Insulin would drive it lower and risk an arrhythmia.', { hr: 118 }),
        o('poor', 'Start the insulin and add potassium to the next bag', 'Insulin will push the potassium even lower. Replace first, then start the insulin above 3.5.'),
        o('poor', 'Start the insulin at half rate', 'Any insulin will drop the potassium further. Hold it until the potassium is above 3.5.'),
        o('harm', 'Give 20 mmol of potassium as an IV push', 'Never push potassium: it can stop the heart. It goes in a bag, at a controlled rate.')] },
      { tag: 'dk-ins', scene: 'An hour later the potassium is 4.1. Your registrar says start the insulin. What do you write?', reveal: ['Potassium 4.1 mmol/L'], opts: [
        o('best', 'Actrapid 50 units in 50 mL, fixed rate 6 units/hour (0.1 units/kg), keep her glargine, potassium in each bag', 'WA uses 0.1 units/kg/hour of actual weight, with the usual basal insulin continued and 40 mmol potassium per litre while potassium is 3.5 to 5.5.', { hr: 110, rr: 26 }),
        o('ok', 'Fixed rate 3 units/hour (0.05 units/kg) until she reaches a specialist area', 'This is the NSW ED dose. It is correct where your protocol says so; check which one your hospital uses.', { hr: 112, rr: 27 }),
        o('poor', 'Insulin by a sliding scale on the glucose reading', 'DKA needs a fixed-rate insulin infusion to switch off the ketones, not a scale that follows the glucose.'),
        o('harm', 'A 10-unit IV bolus of Actrapid, then the infusion', 'A bolus is not part of Australian DKA protocols and drops the potassium fast.')] },
      { tag: 'dk-glu', scene: 'Three hours on: glucose 13, ketones 3.0, pH 7.21. The nurse asks whether to turn the insulin off as the glucose is "nearly normal".', reveal: ['Glucose 13 mmol/L, ketones 3.0, pH 7.21'], opts: [
        o('best', 'Keep the insulin running and add glucose 10% at 125 mL/hour', 'The ketones are not cleared. Glucose lets the insulin keep working (WA: glucose 10% at 125 mL/hour when under 14).', { hr: 100, rr: 22 }),
        o('ok', 'Keep the insulin and add glucose 5% at 125 mL/hour', 'This is the NSW chart. Either is fine if it is your hospital\'s protocol.', { hr: 102, rr: 22 }),
        o('poor', 'Halve the insulin and recheck in 2 hours', 'Cutting the insulin slows ketone clearance. Add glucose instead.'),
        o('harm', 'Stop the insulin: the glucose has come down', 'Stopping insulin lets the ketones climb again. DKA resolves on ketones, not glucose.', { hr: 118, rr: 28 })] },
      { tag: 'dk-off', scene: 'Next morning: ketones 0.4, bicarbonate 20, she wants breakfast. How do you stop the drip?', reveal: ['Ketones 0.4 mmol/L, bicarbonate 20'], opts: [
        o('best', 'Aspart with breakfast, keep the drip running for an hour after it; glargine continued', 'Overlap the insulin so there is no gap: subcutaneous insulin at least an hour before the drip stops (eTG). WA allows 30 to 60 minutes after a meal dose.', { hr: 88, rr: 16 }),
        o('poor', 'Stop the drip now and give her usual insulin at lunch', 'A gap with no insulin can bring the DKA straight back.'),
        o('poor', 'Keep the drip running until the glucose is under 8', 'The glucose is not the target. She is resolved; switch over with a meal.'),
        o('harm', 'Stop all insulin until she is eating well', 'Type 1 diabetes always needs insulin. Without it the DKA returns.')] }
    ],
    ends: { hi: 'Potassium first, insulin with glucose, an overlap at breakfast. She goes home on day 2 with a sick-day plan.', mid: 'She recovers, but a gap or a delay made the night harder than it needed to be.', lo: 'Her potassium dropped and the ketones came back. She went to ICU.' }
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
        o('best', 'Euglycaemic DKA from the SGLT2 inhibitor: stop it and start DKA treatment', 'Ketones plus acidosis is DKA, whatever the glucose. Stop the empagliflozin now (eTG, Queensland).'),
        o('poor', 'Lactic acidosis from metformin: stop the metformin', 'Possible, so check a lactate, but the ketones of 4.8 make this DKA.'),
        o('poor', 'Starvation ketosis: start him eating', 'Starvation does not cause a pH of 7.19. This is DKA.'),
        o('harm', 'Bicarbonate infusion to correct the pH', 'Bicarbonate is not indicated in DKA (WA).')] },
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
    ends: { hi: 'Euglycaemic DKA caught early. He is home on day 6 without the SGLT2 inhibitor.', mid: 'He recovers, but the ketones were checked late.', lo: 'It was treated as an ileus. He went to ICU with a pH of 6.9.' }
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
    ends: { hi: 'Slow fluids, insulin late and gently. She is back to her usual self in 3 days.', mid: 'She recovers, but too much was done too fast.', lo: 'A fast fall in osmolality: she became more confused and had a seizure.' }
  }
  ];
})(window);
