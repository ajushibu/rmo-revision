window.KIT = {
  title: 'Diabetes on the ward',
  lede: 'The night calls: a high or low glucose, a patient who is fasting, on steroids, or on an SGLT2 inhibitor. Keep basal insulin, check ketones when it matters, and fix the regimen rather than chase numbers. Press Next.',
  flag: '<b>How far to trust this.</b> eTG has no inpatient diabetes topic in the Malleus deck, so this kit uses Australian sources: the Diabetes Australia and ADS hospital guide (2022), the ADS-ANZCA perioperative guideline (November 2022, as quoted in the Malleus deck), the ADS, ADEA, ANZCA and NZSSD SGLT2 inhibitor alert (July 2022), the Queensland DKA guideline as quoted in the Malleus deck (ketone bands), and Lee, Ng and Stranks on steroid hyperglycaemia (Endocrinology Today 2014, Flinders Medical Centre). Insulin doses for a correction scale are hospital-specific and are not given here: use your hospital\'s subcutaneous insulin chart.',
  steps: [
    { h: 'The call: a high glucose on the ward', say: 'Before you give any insulin, ask four questions: type 1? ketones? eating? steroids or infection?', blocks: [
      { rx: { h: 'Targets (ADS 2022)', items: ['Most ward patients: 5 to 10 mmol/L', 'Avoid going under 5', 'Less tight in the frail elderly or with many illnesses', 'Check before meals and at bedtime; more often if above 10 or unstable'] } },
      { rx: { h: 'Four questions first', items: ['Type 1 diabetes, or on an SGLT2 inhibitor? → check blood ketones', 'Unwell, vomiting, abdominal pain, fast breathing? → think DKA, check a venous gas', 'Eating, fasting, or on feeds?', 'Why is it high: infection, steroids, missed insulin, a new drug, or a dextrose drip?'] } },
      { rx: { h: 'Blood ketones: what the number means', items: ['Under 0.6: normal', '0.6 to 1.5: early ketosis; follow the sick-day plan, extra rapid-acting insulin and fluids', 'On an SGLT2 inhibitor and unwell: above 1.0 → venous gas; base excess under -5 → treat as DKA, even with a normal glucose (ADS alert)', 'DKA usually has ketones of 3 or more'] } }] },
    { h: 'Never a correction scale alone', say: 'A correction (sliding) scale treats yesterday\'s number. A regimen of basal, mealtime and correction insulin prevents tomorrow\'s.', blocks: [
      { rx: { h: 'The regimen (ADS 2022)', items: ['Basal: long-acting insulin once or twice a day', 'Mealtime (prandial): rapid-acting with meals if eating', 'Correction: extra rapid-acting for a high reading, only as part of the regimen', 'Correction needed often → raise the basal or mealtime doses next day', 'Review and adjust every day'] } },
      { rx: { h: 'Type 1 diabetes: never without insulin', cls: 'stop', items: ['Type 1 always needs basal insulin, even fasting, even after a hypo (eTG; ADS)', 'No insulin for hours → DKA', 'Nil by mouth for long, or unstable: an insulin and glucose infusion (ADS)'] } },
      { rx: { h: 'Insulin pumps', items: ['Can stay on if the patient can manage it safely (ADS)', 'Too unwell to manage it: call the diabetes team; the pump must be replaced by IV or subcutaneous insulin without a gap <small>(standard practice, not from the ADS guide: follow your hospital pump policy)</small>'] } }] },
    { h: 'Fasting, procedures and surgery', say: 'The ADS-ANZCA rules in one screen. Your hospital\'s perioperative sheet has the detail by insulin type.', blocks: [
      { table: { head: ['Medicine', 'Before a procedure (ADS-ANZCA 2022)'], rows: [
        ['SGLT2 inhibitor (-flozin)', 'Stop for 3 days: the 2 days before and the day of the procedure. Day-stay with no bowel prep (such as a gastroscopy): just the day of. Colonoscopy: 3 days.'],
        ['Metformin, DPP-4 inhibitors, sulfonylureas', 'Omit on the day of surgery'],
        ['GLP-1 receptor agonists (semaglutide, dulaglutide)', 'Most can continue, with a 24-hour clear fluid fast (ANZCA and ADS 2025)'],
        ['Basal insulin', 'Usual dose; omit short-acting insulin while fasting'],
        ['Basal-bolus, morning list', 'Day before: usual doses. Day of: omit morning and lunch rapid-acting, keep the basal']] } },
      { rx: { h: 'Restarting', items: ['SGLT2 inhibitor: only when eating and drinking normally (ADS alert)', 'Tell them to seek review if unwell in the week after'] } }] },
    { h: 'Steroids', say: 'Morning prednisolone raises the glucose in the afternoon and evening. The fasting glucose looks fine and misleads you.', blocks: [
      { rx: { h: 'Which readings', items: ['Check before lunch, before dinner, or 2 hours after lunch', 'Fasting glucose alone misses it', '11.1 or more in the afternoon or evening → steroid hyperglycaemia'] } },
      { table: { head: ['Morning prednisolone', 'Starting morning isophane (NPH) insulin'], aus: 1, rows: [
        ['10 mg', '0.1 units/kg'], ['20 mg', '0.2 units/kg'], ['30 mg', '0.3 units/kg'], ['40 mg', '0.3 units/kg'], ['50 mg or more, or dexamethasone', 'Basal-bolus insulin instead']] } },
      { rx: { h: 'As the steroid comes down', cls: 'warn', items: ['Cut the insulin in step with the steroid dose', 'Steroid stopped and insulin carried on → hypoglycaemia', '<small>(Source: Lee, Ng and Stranks, Endocrinology Today 2014, Flinders Medical Centre. Not an eTG source: check your hospital protocol.)</small>'] } }] },
    { h: 'Not eating, feeds stopped, or the diabetes team', blocks: [
      { rx: { h: 'When intake changes', items: ['Feeds or TPN stopped: the insulin must change too, or hypos follow (eTG lists stopped feeds as a hypo cause); tell the diabetes team before TPN stops (ADS)', 'Not eating: hold mealtime insulin, keep basal, check more often', 'Correction insulin alone is wrong on feeds too (ADS)'] } },
      { rx: { h: 'Call the diabetes team (ADS 2022)', items: ['Type 1 diabetes', 'An insulin pump', 'Pregnancy with a high glucose', 'A new diagnosis', 'Above 10 and not improving, or repeated hypos', 'New or changed treatment, or they cannot self-manage'] } },
      { rx: { h: 'A new high glucose in a patient without diabetes', items: ['HbA1c to see if it was there before', 'If the HbA1c is not diagnostic: an oral glucose tolerance test at least 6 weeks after discharge (Tonks, Endocrinology Today 2016)'] } }] }
  ],
  opts: [['ket', 'Check blood ketones and a venous gas'], ['reg', 'Give the correction dose, then raise basal or mealtime insulin'], ['basal', 'Keep the basal insulin'], ['nph', 'Morning isophane insulin'], ['hold', 'Withhold the SGLT2 inhibitor'], ['call', 'Call the diabetes team']],
  items: [
    { t: 'Type 1, glucose 19, nauseated, breathing fast.', a: 'ket', why: 'Type 1 and unwell with a high glucose: blood ketones and a venous gas now. This may be DKA.' },
    { t: 'Type 2 on basal insulin, needing a correction dose before every meal for 2 days.', a: 'reg', why: 'Frequent correction means the regimen is too light: raise the basal or mealtime doses.' },
    { t: 'Type 1, nil by mouth for a theatre list tomorrow. The nurse asks whether to give tonight\'s glargine.', a: 'basal', why: 'Type 1 always needs basal insulin. Give the usual dose and omit rapid-acting insulin while fasting.' },
    { t: 'On prednisolone 20 mg each morning. Fasting glucose 6, 4 pm glucose 17 and 18 for two days.', a: 'nph', why: 'Steroid pattern: morning isophane insulin, about 0.2 units/kg for 20 mg prednisolone.' },
    { t: 'On dapagliflozin, booked for a laparotomy in 2 days, admitted tonight.', a: 'hold', why: 'Stop SGLT2 inhibitors for 3 days: the 2 days before surgery and the day of surgery.' },
    { t: 'Insulin pump user, drowsy after a fall, cannot manage the pump.', a: 'call', why: 'Cannot self-manage the pump: call the diabetes team, and make sure other insulin replaces the pump without a gap (type 1 needs insulin all the time).' }
  ]
};
