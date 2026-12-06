window.KIT = {
  title: 'Hypoglycaemia',
  lede: 'Under 4 is a hypo. Can they swallow? Oral glucose if yes, IV glucose or glucagon if not. Then find why, and watch for it coming back. Doses from eTG. Press Next.',
  flag: '<b>How far to trust this.</b> Thresholds and doses are from eTG (Hypoglycaemia in patients with diabetes, Diabetes, amended August 2022), as quoted in the Malleus deck. The 10 to 15 minute recheck is from the NDSS fact sheet (February 2026). Ward targets are from the Diabetes Australia and ADS hospital guide (2022). Your hospital will have its own hypoglycaemia chart and kit: use it.',
  steps: [
    { h: 'Is it a hypo, and is it severe', say: 'Severe is about the patient, not the number: severe means they cannot treat themselves.', blocks: [
      { rx: { h: 'Definitions (eTG)', items: ['Hypoglycaemia: glucose under 4 mmol/L in adults and in children with diabetes', 'Nonsevere: conscious and able to take something by mouth', 'Severe: cannot treat themselves because of confusion or unconsciousness', 'Ward target for most patients: 5 to 10 mmol/L (ADS)'] } },
      { rx: { h: 'What it looks like', items: ['Adrenergic: sweating, shaking, hunger, palpitations', 'Neuroglycopenic: confusion, dizziness, odd behaviour, seizure, coma', 'Beta-blockers can hide the adrenergic warning', 'Hypo unawareness: repeated hypos blunt the warning signs; strictly avoiding hypos for 2 days to 3 months can restore them (eTG)'] } },
      { rx: { h: 'Can\'t check the glucose?', items: ['Treat as a hypo anyway (NDSS)', 'A drowsy or odd patient with diabetes: check a finger prick before anything else'] } }] },
    { h: 'Awake and can swallow', say: 'Fast glucose, recheck, then something longer-acting.', blocks: [
      { rx: { h: '1. 15 g of fast-acting glucose (eTG)', items: ['A 15 g tube of glucose gel', '6 to 7 regular jelly beans', '125 mL of fruit juice', '150 mL of regular (not diet) soft drink', 'Three teaspoons of sugar or honey', 'Glucose under 3: consider 20 g (eTG)', 'On acarbose: glucose, not table sugar (eTG)'] } },
      { rx: { h: '2. Recheck in 10 to 15 minutes', items: ['Still under 4: repeat the 15 g and recheck again (NDSS)', 'Not improving after repeated doses, or vomiting: treat as severe (IV glucose)'] } },
      { rx: { h: '3. Then a longer-acting carbohydrate', items: ['A sandwich, dried fruit, or the next meal if it is due (eTG)', 'Stops the glucose sliding again'] } }] },
    { h: 'Drowsy, fitting or unconscious', say: 'Nothing by mouth. IV glucose if there is a cannula, glucagon if not.', blocks: [
      { rx: { h: 'IV glucose for an adult (eTG)', cls: 'stop', items: ['Glucose 10% 150 to 200 mL over 15 minutes', 'Or glucose 20% 75 to 100 mL over 15 minutes', 'Glucose 50% by slow injection only with caution: it can damage the vein and tissue (eTG); never in children', 'Recovery position, airway, call for help'] } },
      { rx: { h: 'No IV access: glucagon (eTG)', items: ['Glucagon 1 mg IM or subcutaneous for an adult', 'Children: 0.5 mg if under 25 kg, 1 mg if 25 kg or more', 'Can cause nausea and vomiting as they wake', 'Works by releasing glycogen from the liver → works less well after alcohol, starvation or in liver disease <small>(standard teaching, not checked against eTG)</small>', 'Then get IV access and recheck'] } },
      { rx: { h: 'Once awake', items: ['Eat a longer-acting carbohydrate', 'Recheck the glucose regularly: the risk of another severe hypo is highest in the next 24 to 48 hours (eTG)'] } }] },
    { h: 'Why did it happen, and will it come back', blocks: [
      { rx: { h: 'Common causes (eTG)', items: ['Insulin or sulfonylurea dose too high, or given at the wrong time', 'Not eating, fasting for a test, or feeds stopped while insulin carried on', 'Alcohol: it stops the liver making glucose', 'Kidney or liver impairment', 'Low cortisol (adrenal insufficiency) or growth hormone'] } },
      { rx: { h: 'When it keeps coming back', cls: 'warn', items: ['Needing repeated IV glucose to keep the glucose above 5 → suspect an insulin overdose: ongoing IV glucose (eTG)', 'Long-acting sulfonylureas (glibenclamide, glimepiride) cause long hypos (eTG): admit and monitor', 'Glucose infusion, frequent checks, and tell your registrar'] } },
      { rx: { h: 'On the ward: fix the chart', items: ['Look at the insulin chart, the times and what they ate', 'Type 1: never stop the insulin altogether, even after a hypo (eTG); reduce the dose and review', 'Recurrent hypos: call the diabetes team (ADS)'] } }] },
    { h: 'After: driving and the plan', blocks: [
      { rx: { h: 'Driving (Australia)', cls: 'stop', items: ['After a severe hypo: must not drive until assessed and cleared by a diabetes specialist (eTG)', 'Check before driving: do not drive under 5 mmol/L (NDSS)'] } },
      { rx: { h: 'Before they go home', items: ['Why it happened, and a change to stop it happening again', 'Hypo kit and a hypo plan', 'Hypo unawareness: tell their diabetes team', 'Alcohol: eat carbohydrate, wear medical ID, tell friends (eTG)'] } }] }
  ],
  opts: [['oral', '15 g fast glucose, recheck in 15 minutes'], ['iv', 'IV glucose 10% 150 to 200 mL'], ['glucagon', 'Glucagon 1 mg IM'], ['admit', 'Glucose infusion, admit and monitor'], ['chart', 'Review the insulin chart, keep basal insulin']],
  items: [
    { t: 'Glucose 3.4, awake, sweaty, can talk and swallow.', a: 'oral', why: 'Nonsevere: 15 g of fast glucose, recheck in 10 to 15 minutes, then a longer-acting carbohydrate.' },
    { t: 'Glucose 1.9, unrousable, cannula in the arm.', a: 'iv', why: 'Severe with IV access: glucose 10% 150 to 200 mL (or 20% 75 to 100 mL) over 15 minutes.' },
    { t: 'Glucose 2.2, fitting at home in a care facility, no IV access yet.', a: 'glucagon', why: 'Severe without IV access: glucagon 1 mg IM, then IV access.' },
    { t: 'On glibenclamide. Third hypo in 6 hours despite IV glucose each time.', a: 'admit', why: 'Long-acting sulfonylurea: hypos keep coming. Glucose infusion, frequent checks, admit.' },
    { t: 'Type 1 on the ward, glucose 3.6 before breakfast, treated and now 6.8. The nurse asks whether to skip the morning glargine.', a: 'chart', why: 'Never stop all insulin in type 1. Review the doses and why it happened; reduce rather than stop.' }
  ]
};
