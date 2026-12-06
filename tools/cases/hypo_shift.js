/* Hypoglycaemia: concepts and cases (Easy only for now).
   Sources: eTG Hypoglycaemia in patients with diabetes (Diabetes, amended August 2022), as quoted in the Malleus deck; NDSS Managing hypoglycaemia fact sheet (February 2026);
   Diabetes Australia and ADS, Diabetes in hospital guide (v2, July 2022). */
(function (w) {
  var o = function (q, t, fb, vit) { var r = { q: q, t: t, fb: fb }; if (vit) r.vit = vit; return r; };
  w.RMO_CONCEPTS = {
    'hy-sev': { n: 'Severe or not', tab: 1, r: 'Severe means they cannot treat themselves. Under 4 is a hypo.' },
    'hy-oral': { n: 'Oral glucose and the recheck', tab: 2, r: '15 g of fast glucose, recheck in 10 to 15 minutes, then a longer-acting carbohydrate.' },
    'hy-iv': { n: 'IV glucose or glucagon', tab: 3, r: 'Glucose 10% 150 to 200 mL over 15 minutes, or glucagon 1 mg IM with no IV access.' },
    'hy-why': { n: 'Why, and will it come back', tab: 4, r: 'Find the cause. Sulfonylureas and insulin overdoses come back: infusion and admit. Never stop all insulin in type 1.' }
  };
  w.RMO_CASES = [
  {
    id: 'hg1', title: 'Drowsy after dialysis', time: '01:20', where: 'Renal ward',
    blurb: 'A 72-year-old on gliclazide and haemodialysis is hard to rouse. Tests the severe hypo and why it keeps coming back.',
    intro: '72-year-old man on haemodialysis, type 2 diabetes on gliclazide. Ate little at dinner. The nurse cannot wake him properly.',
    vit: { rhythm: 'sinus', hr: 96, sbp: 146, dbp: 80, spo2: 96, rr: 16 },
    facts: ['72M, end-stage kidney disease on haemodialysis', 'Type 2 diabetes: gliclazide modified release', 'Ate little at dinner', 'Responds to pain only, sweaty', 'Cannula in the left forearm'],
    decisions: [
      { tag: 'hy-sev', scene: 'Finger-prick glucose 1.8. What do you do first?', reveal: ['Glucose 1.8 mmol/L'], opts: [
        o('best', 'Severe hypo: nothing by mouth, IV glucose now through the cannula', 'He cannot treat himself, so it is severe (eTG). He has IV access, so IV glucose is fastest.'),
        o('poor', 'Glucose gel into the cheek', 'He is too drowsy to swallow safely. Nothing by mouth.'),
        o('poor', 'Recheck with a lab glucose first', 'Treat on the finger-prick reading. A lab sample can be taken at the same time.'),
        o('harm', 'Sit him up and give a sweet drink', 'Fluid by mouth in a drowsy patient risks aspiration.')] },
      { tag: 'hy-iv', scene: 'Which IV dose?', opts: [
        o('best', 'Glucose 10% 150 to 200 mL over 15 minutes', 'eTG dose for an adult. Glucose 20% 75 to 100 mL over 15 minutes is the alternative.', { hr: 88 }),
        o('ok', 'Glucose 50% 50 mL by slow injection into a large vein', 'eTG allows it with caution, but it can damage the vein and tissue. 10% is safer.', { hr: 88 }),
        o('poor', 'Glucose 5% 1 litre over 8 hours', 'Far too little glucose, far too slowly, for a glucose of 1.8.'),
        o('harm', 'Glucagon 1 mg IM and wait', 'Glucagon is for when there is no IV access. Here the cannula is in: use it.')] },
      { tag: 'hy-oral', scene: 'He wakes, glucose 6.4, and is hungry. What now?', reveal: ['Glucose 6.4 mmol/L, awake'], opts: [
        o('best', 'A sandwich now, then recheck the glucose regularly', 'A longer-acting carbohydrate stops the glucose sliding again (eTG).', { hr: 82 }),
        o('poor', 'Nothing more: he is awake and the glucose is normal', 'The gliclazide is still working. Without food and checks he will drop again.'),
        o('poor', 'Another 15 g of jelly beans', 'He needs a longer-acting carbohydrate now, not more fast sugar.'),
        o('ok', 'Recheck the glucose in 4 hours', 'Food first. Then check more often than 4-hourly: this can come back within hours.')] },
      { tag: 'hy-why', scene: 'An hour later he is 2.9 again. What is the plan?', reveal: ['Glucose 2.9 mmol/L one hour later'], opts: [
        o('best', 'Glucose infusion, hourly glucose checks, stop the gliclazide, tell your registrar', 'Sulfonylurea plus kidney failure: long, repeated hypos. Needing repeated IV glucose means ongoing glucose (eTG).', { hr: 90 }),
        o('ok', 'Another IV glucose dose and recheck in an hour', 'Right for now, but the hypos will keep coming. He needs an infusion and a plan.'),
        o('poor', 'Give his morning gliclazide as usual, with breakfast', 'The gliclazide is the cause. Withhold it.'),
        o('harm', 'Discharge back to dialysis in the morning on the same tablets', 'Kidney failure makes gliclazide build up. Sending him home unchanged risks a fatal hypo.')] }
    ],
    ends: { hi: 'IV glucose, food, an infusion and no more gliclazide. No more hypos by morning.', mid: 'He is safe, but the plan for repeat hypos came late.', lo: 'He was found unrousable again at 5 am.' }
  },
  {
    id: 'hg2', title: 'The confused man at breakfast', time: '07:05', where: 'Surgical ward',
    blurb: 'A type 1 patient is sweaty and muddled before breakfast after his evening insulin was doubled. Tests oral treatment and fixing the chart.',
    intro: '44-year-old man, type 1 diabetes, day 1 after an appendicectomy. His glucose was high yesterday, so the evening glargine was doubled. Now sweaty and muddled before breakfast.',
    vit: { rhythm: 'sinus', hr: 104, sbp: 132, dbp: 78, spo2: 98, rr: 16 },
    facts: ['44M, type 1 diabetes: glargine at night, aspart with meals', 'Day 1 after appendicectomy, eating again', 'Glargine doubled last night for high readings', 'Sweaty, a bit muddled, but talking and swallowing'],
    decisions: [
      { tag: 'hy-sev', scene: 'Glucose 3.1. He can talk and swallow. Severe or not?', reveal: ['Glucose 3.1 mmol/L'], opts: [
        o('best', 'Not severe: he can still take something by mouth', 'Severe means unable to treat yourself (eTG). He can swallow, so treat by mouth.'),
        o('poor', 'Severe: the number is under 3.5', 'Severity is about the patient, not a number.'),
        o('poor', 'Not a hypo yet: the threshold is 3.0', 'Under 4 is a hypo (eTG).'),
        o('ok', 'Severe, but treat by mouth anyway', 'Right treatment, wrong label. He is nonsevere because he can treat himself.')] },
      { tag: 'hy-oral', scene: 'What do you give?', opts: [
        o('best', '15 g of fast glucose (for example 6 to 7 jelly beans or 150 mL of regular soft drink); consider 20 g as he is near 3', 'eTG: 15 g, and consider 20 g under 3. Recheck in 10 to 15 minutes (NDSS).', { hr: 92 }),
        o('poor', 'A diet soft drink', 'Diet drinks have no sugar.'),
        o('poor', 'Breakfast now and skip the sugar', 'Food alone is too slow. Fast glucose first, then breakfast.'),
        o('harm', 'Glucose 50% 50 mL IV', 'Not needed when he can swallow, and 50% can damage the vein.')] },
      { tag: 'hy-oral', scene: '15 minutes later the glucose is 3.6.', reveal: ['Glucose 3.6 mmol/L at 15 minutes'], opts: [
        o('best', 'Repeat the 15 g and recheck in another 10 to 15 minutes', 'Still under 4: repeat (NDSS). Once above 4, breakfast.', { hr: 86 }),
        o('poor', 'Breakfast now: it is close enough', 'Under 4 still needs fast glucose first.'),
        o('poor', 'Glucagon 1 mg IM', 'He is awake and swallowing. Oral glucose again.'),
        o('ok', 'IV glucose 10% 150 mL', 'Not wrong, but he can swallow; a second oral dose is the usual step.')] },
      { tag: 'hy-why', scene: 'He is 7.2 after breakfast. What do you do about tonight\'s glargine?', reveal: ['Glucose 7.2 mmol/L after breakfast'], opts: [
        o('best', 'Go back to his usual glargine dose, and treat yesterday\'s highs with mealtime insulin as the regimen allows', 'The doubled basal caused the morning hypo. Adjust, do not stop: type 1 always needs basal insulin.'),
        o('poor', 'Omit tonight\'s glargine to be safe', 'No basal insulin in type 1 leads to DKA within hours. Reduce, never stop (eTG).'),
        o('poor', 'Keep the doubled dose and give a bedtime snack', 'A snack covering a dose that is too big still leaves him at risk overnight.'),
        o('ok', 'Leave it to the day team', 'Hand it over clearly, but someone must change tonight\'s dose before it is given.')] }
    ],
    ends: { hi: 'Treated by mouth, rechecked, and the glargine put back to his usual dose. No more hypos.', mid: 'Safe, but the insulin plan was not quite right.', lo: 'Tonight\'s glargine was left out. He was ketotic by morning.' }
  },
  {
    id: 'hg3', title: 'Found on the bathroom floor', time: '03:50', where: 'Medical ward',
    blurb: 'A man with alcohol-related liver disease is found drowsy and fitting, with no working cannula. Tests glucagon and the follow-up.',
    intro: '58-year-old man admitted with alcohol-related liver disease and poor eating. Type 2 diabetes on insulin. Found on the bathroom floor, twitching, then drowsy. His cannula has tissued.',
    vit: { rhythm: 'sinus', hr: 112, sbp: 124, dbp: 70, spo2: 95, rr: 18 },
    facts: ['58M, alcohol-related liver disease', 'Type 2 diabetes on basal insulin', 'Eating poorly', 'Found on the floor, twitching, now drowsy', 'Cannula tissued'],
    decisions: [
      { tag: 'hy-iv', scene: 'Glucose 1.6. No IV access. What first?', reveal: ['Glucose 1.6 mmol/L'], opts: [
        o('best', 'Glucagon 1 mg IM, recovery position, then get IV access', 'eTG: glucagon 1 mg IM or subcutaneous when there is no IV access. Then a new cannula and IV glucose.', { hr: 104 }),
        o('poor', 'Wait for a new cannula before treating', 'A glucose of 1.6 with a seizure needs treatment now.'),
        o('poor', 'Glucose gel between the cheek and gum', 'He is too drowsy to protect his airway.'),
        o('harm', 'Glucose drink through a straw', 'He cannot swallow safely. Nothing by mouth.')] },
      { tag: 'hy-why', scene: 'He wakes a little, glucose 3.0. Why might glucagon work less well in him?', reveal: ['Glucose 3.0 mmol/L after glucagon'], opts: [
        o('best', 'Liver disease and alcohol: little stored glycogen to release, so give IV glucose too', 'Glucagon works by releasing liver glycogen. Alcohol also stops the liver making glucose (eTG). IV glucose once the cannula is in.', { hr: 96 }),
        o('poor', 'The glucagon dose was too small: give 5 mg', '1 mg is the adult dose. More glucagon is not the answer.'),
        o('poor', 'Glucagon needs 2 hours to work: wait', 'It works within minutes when it works. Treat with IV glucose.'),
        o('ok', 'It just needs time; recheck in 15 minutes', 'Recheck, yes, but get IV glucose going.')] },
      { tag: 'hy-why', scene: 'Next morning he is stable. What do you hand over?', opts: [
        o('best', 'Reduce his basal insulin, frequent glucose checks for the next 24 to 48 hours, and a diabetes team review', 'The risk of another severe hypo is highest in the next 24 to 48 hours (eTG). Poor eating plus liver disease means less insulin.'),
        o('poor', 'Stop all his insulin', 'He has type 2, but his glucose will rise without a plan. Reduce and review.'),
        o('poor', 'No changes: it was a one-off', 'Severe hypos come back in the next 24 to 48 hours.'),
        o('ok', 'Reduce the insulin and leave the checks as they were', 'Right change, but checks need to be more frequent for the next day or two.')] }
    ],
    ends: { hi: 'Glucagon, then IV glucose, less insulin and close checks. No more hypos.', mid: 'He is safe, but the follow-up plan was thin.', lo: 'Another severe hypo the next night.' }
  }
  ];
})(window);
