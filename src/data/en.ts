/**
 * English versions of the game's data, for the English interface (src/lib/i18n.ts).
 * Lists follow the Vietnamese ones index by index; records are keyed by id.
 * French titles and names stay as they are.
 */

/** content.json QUESTS: [title, detail, due] */
export const QUESTS_EN: [string, string, string][] = [
  ['Start the baker shift at JJ Bean', 'Tue–Thu, 5:00–13:00, first shift Tuesday 08/12/2026. Baker is NOC 63202; its second digit is 3, so it is TEER 3 and every hour counts toward CEC. Keep the pay stubs; later ask for a letter listing the dough and baking duties.', '08/12/2026'],
  ['Add a Friday half shift at JJ Bean (to ~28 h/week)', 'CEC counts at most 30 hours a week and adds up several jobs. At 24 h/week, 1,560 hours is reached around 03/2028. A Friday half shift (4 h) makes about 28 h/week, about 2 months sooner, around 01/2028.', 'ask in 12/2026'],
  ['Retake English: CELPIP General', 'IELTS from 07/2025 expires around 07/2027. Fee about $290–299 + tax. Aim for CLB 9 in all four skills: listening 7 → 9 is the biggest jump.', 'before 05/2027'],
  ['Book the TCF Canada exam', 'Ashton Testing in Vancouver charges $395 for all four parts. AF Victoria charges $390 and its November 2026 sessions are full; registration usually opens 2–2.5 months before the exam. Book around 07–08/2027 for an exam in 10–11/2027.', '07/2027'],
  ['French NCLC 7 in all four skills (TCF Canada)', 'Needs listening ≥ 458, reading ≥ 453, writing ≥ 10/20, speaking ≥ 10/20. In 2026 the French-language draws took 391 to 435 points; your estimate with NCLC 7 is about 448. Results come in about 15 working days and are valid for 2 years.', '11/2027'],
  ['1,560 hours of TEER 0–3 work in the last 3 years', 'Counted in the hours log. Barista and server hours do not count here.', '~01/2028 at 28 h/week'],
  ['Create the Express Entry profile', 'Needs the CEC hours, a valid English score and a valid TCF Canada result.', 'early 2028'],
  ['Get the ITA, apply for PR, request a bridging work permit', 'Apply for PR before the work permit expires so a bridging work permit is still possible.', '2028'],
  ['Become a permanent resident (PR)', 'Unlocks: Future Skills Grant, domestic tuition, HCAP, WorkBC project-based classes.', 'before 06/03/2029'],
  ['Apply for Canadian citizenship', 'Needs 1,095 days in 5 years. Each day in Canada before PR counts as half a day, up to 365 days, so it can take only about 2 years after PR.', 'around 2030–31'],
  ['Get a VPL library card', 'Unlocks free LinkedIn Learning (a certificate per course) and Mango Languages; plus CBC/Radio-Canada’s Mauril app for French listening.', 'next Monday'],
  ['Register with BC Newcomer Services', 'MOSAIC, SUCCESS or ISSofBC. Free for work permit holders: labour market workshops, mentors, networking. Go on a Monday or Friday.', '12/2026'],
  ['Book an intake at WorkBC Commercial', 'Emailed on 26/11. At the meeting, say you work part-time and want to ask about training funding.', '12/2026'],
  ['Apply for Coursera Financial Aid for MedCerts MOA', 'Takes about 15 days to approve. Study Tue–Thu afternoons, 45 minutes a session.', '12/2026'],
  ['Claude Certified Associate (CCAO-F)', 'Free course at Anthropic Academy, exam US$99. Goes with your AI automation portfolio.', 'Q1/2027'],
  ['QuickBooks Online ProAdvisor', 'Free. Bookkeeping you can do remotely from anywhere, and useful for the bánh mì stall.', 'Q1/2027'],
  ['One Microsoft Applied Skills credential in AI', 'Lab-based exam, free, about 2 hours.', 'Q2/2027'],
  ['Red Cross Psychological First Aid (online)', '45–90 minutes, with a certificate. Fits care and health jobs.', 'Q2/2027'],
  ['MarketSafe Online', '$55, about 6 hours, done within 10 days. Food safety for market and fair vendors.', 'before 03/2027'],
  ['HubSpot Inbound or Social Media', 'Free. Marketing for the stall, also fits marketing assistant jobs.', 'Q1/2027'],
  ['A Small Business BC session', 'Ask an advisor about fair vendor permits and commercial kitchens. Some months have free webinars.', 'Q1/2027'],
  ['Pick three 2027 fairs and a commercial kitchen', 'Food has to be made in a licensed kitchen.', '03/2027'],
  ['6–8 driving lessons in Vietnamese', 'Mondays or Fridays in December.', '12/2026'],
  ['Class 5 road test', 'Move the test off Tuesday, it clashes with work.', 'early 2027'],
  ['$7,500 emergency fund', 'Following the savings table in Plan v1.3.', '05/2027'],
  ['In bed before 20:30 Monday to Wednesday', 'A 5:00 shift in North Van means getting up around 3:45. You need 8–10 hours of sleep.', 'every week'],
];

/** content.json LOOT: [name, cost, format, fits the schedule, eligibility, what you get] */
export const LOOT_EN: [string, string, string, string, string, string][] = [
  ['VPL library card', '$0', 'Online, self-paced', 'Tue–Thu afternoons', 'Anyone living in Vancouver', 'LinkedIn Learning with a certificate per course; Mango Languages for French'],
  ['BC Newcomer Services Program', '$0', 'In person or online, office hours', 'Monday or Friday', 'For work permit holders', 'Labour market workshops, mentors, networking, job search help'],
  ['WorkBC Employment Services', '$0', 'In person', 'Monday or Friday', 'Must be allowed to work and unemployed or under-employed. Training funding case by case', 'Career advice, may fund tuition'],
  ['Coursera Financial Aid', '$0 once approved', 'Online, self-paced', 'Tue–Thu afternoons', 'Anyone can apply; about 15 days to approve', 'MedCerts MOA, Google AI Essentials, Google Project Management'],
  ['Mauril (CBC/Radio-Canada)', '$0', 'Phone app', '15–30 minutes a day', 'Anyone in Canada', 'French listening with real Radio-Canada shows'],
  ['QuickBooks Online ProAdvisor', '$0', 'Online, self-paced', 'Friday', 'Free QuickBooks Online Accountant account', 'Accounting software certificate; remote bookkeeping'],
  ['Microsoft Applied Skills', '$0', '2-hour online lab exam', 'Friday', 'Only a Microsoft Learn account', 'Microsoft AI and office credentials'],
  ['HubSpot Academy', '$0', 'Online, self-paced', 'Tue–Thu afternoons', 'Anyone', 'Marketing certificates; useful for the bánh mì stall'],
  ['CELPIP General', '~$290–299 + tax', 'One sitting, about 3 hours', 'Monday or Friday', 'Anyone', 'A fresh English score for Express Entry'],
  ['TCF Canada', '$395', 'One day, 2 h 47 min', 'Monday or Friday', 'Anyone; registration opens 2–2.5 months ahead', 'Opens Express Entry’s French-language draws'],
  ['Claude Certified Associate', 'US$99', 'Proctored online exam, 120 minutes', 'Friday', 'Anyone; free course', 'Certificate in using AI at work'],
  ['MarketSafe Online', '$55', 'Online, about 6 hours', 'Friday', 'Anyone', 'Food safety for market and fair vendors'],
  ['Red Cross Psychological First Aid', '$0–20', 'Online 45–90 minutes', 'Tue–Thu afternoons', 'Free for the first 1,000 people', 'Psychological first aid certificate'],
  ['NHA CMAA exam', '~US$117', 'Online or at a test centre', 'Friday', 'Waiting for NHA to confirm the Coursera course qualifies', 'US medical administrative assistant certificate; not required in BC'],
  ['Langara MOA Short Certificate', '$1,370 + ~$130 books', 'Online evenings 18:30–21:30', 'Clashes with sleep before the 5:00 shift', 'Waiting for Langara’s answer about the work permit', 'A BC college MOA certificate'],
  ['University of the People', 'US$160/course; whole degree ~US$6,500–7,300', 'Online, by term', 'After PR', 'Students worldwide', 'Online bachelor’s degree (Business, Health Science, CS)'],
  ['StrongerBC Future Skills Grant', 'Up to $3,500', 'Pays tuition for short programs', '—', 'Citizens, PRs and protected persons only', 'Langara MOA almost free'],
  ['HCAP: paid Health Care Assistant training', 'Paid + allowance', 'Work while you study', '—', 'Citizens or PRs only', 'A career caring for seniors'],
  ['WorkBC project-based classes (like Dan’s Legacy)', '$0', 'Full-time, daytime', 'Clashes with JJ Bean shifts', 'Temporary residents usually not eligible', 'Trade training + work placement'],
  ['Riipen Level UP', 'Paid $1,400/project', 'Online projects, 60–80 hours', '—', 'Students only; work permit holders not eligible', 'Paid project experience'],
];

/** content.json TREE: [branch, node names] */
export const TREE_EN: [string, string[]][] = [
  ['Languages', ['Vietnamese (native)', 'English, IELTS reading 8.5', 'French A2 → NCLC 7']],
  ['Kitchen and coffee', ['Barista, server', 'Baker TEER 3', 'FOODSAFE L1, Serving It Right', 'MarketSafe']],
  ['Office', ['CEO assistant, admin', 'MOA, medical terminology', 'QuickBooks']],
  ['Tech and AI', ['React, TypeScript, Node', 'AI automation (n8n, Gemini)', 'Claude Certified Associate']],
  ['Care', ['Medical interpreting', 'Standard First Aid', 'Psychological First Aid']],
  ['Life', ['Class 5 driving', 'Budget under $1,500/month', 'Gym 2–3 times, 7,000 steps']],
];

export const SRC_EN: string[] = [
  'IRCC: how the 1,560 CEC hours are counted', 'Job Bank: Bakers (NOC 63202)', 'French-language draw 06/08/2026: 391 points',
  'IRCC: citizenship requirements', 'IEC age limits by country', 'IRCC: Australia working holiday, ages 18–35',
  'BC: PGWP holders pay international tuition', 'BC PNP: 2026 invitations', 'SUCCESS: BC Newcomer Services Program',
  'Small Business BC', 'The book 《高性价比人生指南》', 'France Éducation international: TCF Canada',
  'IRCC: TCF Canada to NCLC table', 'Ashton Testing: TCF Canada in Vancouver', 'Alliance Française Victoria: TCF Canada dates',
  'Study hours per level (Alliance Française)', 'Apple: personal automation in Shortcuts', 'MacroDroid: Screen Unlocked trigger',
];

/** content.json ACH: [name, detail] */
export const ACH_EN: [string, string][] = [
  ['BCIT graduate with distinction', 'CST Diploma, 05/2025'], ['IELTS reading 8.5', '07/2025'], ['FOODSAFE Level 1', '11/2026'],
  ['Serving It Right', 'Done'], ['Standard First Aid', 'Done'], ['Class 5L licence', '18/11/2026'], ['JJ Bean baker offer', '11/2026'],
  ['Bilingual Vietnamese–English', 'Medical interpreting'], ['CLB 9 in all four skills', 'Locked'], ['French NCLC 7', 'Locked'],
  ['1,560 CEC hours', 'Locked'], ['Class 5 road test', 'Locked'], ['Get the ITA', 'Locked'], ['Permanent resident', 'Locked'], ['Canadian passport', 'Locked'],
];

/** plan.ts WEEK: day label, tag, then each slot's text in order */
export const WEEK_EN: [string, string, string[]][] = [
  ['Monday', 'Free all day', ['Driving lessons (December), BC Newcomer or WorkBC', 'Grammar: one topic and exercises, then close the book and self-test for 10 minutes', 'Reading: one TV5MONDE text, summarize in 3 sentences', 'Write one TCF task, fix it with LanguageTool, then ask Claude to grade it', 'Groceries, cook for the week', 'Easy listening: one InnerFrench episode', 'Bed (5:00 shift tomorrow)']],
  ['Tue–Thu', 'JJ Bean shift', ['Get up, head to North Van', 'Baking until 13:00 (CEC hours)', 'On the way home: Journal en français facile, second listen with the transcript', 'Vocabulary 20 minutes on Anki, then one Mauril video', 'Light quest: one Coursera or LinkedIn lesson; gym twice a week', 'Bed']],
  ['Friday', 'JJ Bean shift if scheduled, done at 13:00', ['Baking shift if JJ Bean adds a Friday, done at 13:00 (CEC hours)', 'On the way home: Journal en français facile, second listen with the transcript', 'Speaking: the 3 EO tasks, record and listen back; or a Tandem or tutor session', 'Review the error log and grammar topics that are due', 'Early to bed']],
  ['Sat–Sun', 'Barista shift', ['French flashcards, 15 minutes', 'French podcast 30 minutes; Sunday night, log the week’s hours']],
];
export const FREE_DAY_EN: [string, string] = ['Free day', 'Not working yet, JJ Bean shifts start Tuesday 08/12'];

/** plan.ts STATIONS by id: [title, date label] */
export const STATIONS_EN: Record<string, [string, string?]> = {
  now: ['Today'], m1: ['First JJ Bean shift'], m3: ['CELPIP', 'before 05/2027'], m5: ['NCLC 7 (TCF)'],
  m6: ['1,560 CEC hours'], m8: ['ITA, apply for PR'], m9: ['Permanent residence', 'before 03/2029'], m10: ['Citizenship'],
  w30: ['Working|holiday ≤ 30', 'until 11/2035'], w35: ['Working|holiday ≤ 35', 'until 11/2040'],
};

export const GMQ_EN = [
  'What level did the French placement test give (A1, A2, B1 or B2)?',
  'Has JJ Bean confirmed the Friday half shift, and what time does it start?',
  'When are the weekend barista shifts, and will you keep them once JJ Bean starts?',
  'iPhone or Android? Is the pop-up set up, and how many times a day does it open?',
  'Speaking practice: free Tandem, an italki tutor, or a conversation group at Alliance Française?',
  'Which grammar topic gave you the most mistakes this week?',
  'How do you get to North Van at 4 a.m., and what time can you fall asleep?',
  'How much have you saved so far, and how much can you put aside each month?',
];
export const RULES_EN = [
  'After studying a part, close the book and self-test for 10 minutes before checking the answers.',
  'Spread it over many days: 3 sessions × 30 minutes beat one 90-minute session.',
  'Before paying for a course, look for a free or funded version first.',
  'Favour hands-on skills you use on the spot (baking, care): hard for machines to replace and useful in any country.',
  'Every mistake is experience points: write it in the error log, review it on Friday.',
  'Sleep is your health bar: go to bed early before a 5:00 shift.',
];
export const TABS_EN = ['Main', 'Skills', 'Bánh mì stall', 'Life'];

/** french.ts */
export const SKILLS_EN: Record<string, string> = { co: 'Listening', ce: 'Reading', ee: 'Writing', eo: 'Speaking', gv: 'Grammar, vocabulary' };
export const TESTS_EN: Record<string, [string, string]> = {
  co: ['Listening', '39 multiple-choice questions, 35 minutes. Each recording plays once; questions get harder.'],
  ce: ['Reading', '39 multiple-choice questions, 60 minutes; questions get harder.'],
  ee: ['Writing', '3 texts in 60 minutes, marked out of 20.'],
  eo: ['Speaking', '3 parts, 12 minutes face to face with an examiner (2 minutes to prepare), marked out of 20.'],
};
export const EE_TASKS_EN: [string, string, string][] = [
  ['Tâche 1', 'A message to describe, tell or explain, for one or more people (60–120 words).', 'For example: invite friends to a party, describe a day at the bakery.'],
  ['Tâche 2', 'An article, blog post or letter for many readers about an experience or event, with your comments (120–150 words).', 'Passé composé for actions, imparfait for background, plus how you felt.'],
  ['Tâche 3', 'Read two texts with opposite views on a social issue, summarize both, then give your opinion (120–180 words).', 'Many prep books use about 40–60 words of summary and 80–120 words of opinion. Linking words and the subjonctif score here.'],
];
export const EO_TASKS_EN: [string, string, string][] = [
  ['Tâche 1 · 2 minutes, no preparation', 'The examiner asks about you: family, work, hobbies, plans.', 'Prepare 2 minutes about yourself and baking, and practise until it flows.'],
  ['Tâche 2 · 5 min 30, 2 minutes to prepare', 'Role play: you ask questions to get information in an everyday situation (renting, signing up for a class, buying tickets…).', 'Practise all kinds of questions and polite forms: « Je voudrais savoir si… », « Est-ce qu’il serait possible de… ».'],
  ['Tâche 3 · 4 min 30, no preparation', 'Give and defend your opinion on a question the examiner chooses.', 'A 4-step frame: opinion, 2 reasons with examples, one counter-argument, conclusion.'],
];
export const GRAMMAR_EN: Record<string, string> = {
  g01: 'Present of être, avoir, aller, faire, pouvoir, vouloir, devoir, prendre, venir', g02: 'Compound past, choosing the auxiliary', g03: 'Telling a story: background and actions',
  g04: 'Talking about plans', g05: 'le, un, du; « de » after a negative', g06: 'Object pronouns', g07: 'Comparatives and superlatives',
  g08: 'ne… pas, plus, jamais, rien, personne, que', g09: 'est-ce que, inversion, question words', g10: 'à, en, au; depuis, il y a, pendant, dans',
  g11: 'Relative clauses', g12: 'The past before the past', g13: 'Politeness, suggestions, wishes', g14: 'si + present, si + imperfect',
  g15: 'il faut que, vouloir que, feelings', g16: 'je pense que + indicative; je ne pense pas que + subjunctive', g17: 'parce que, puisque, grâce à, donc, c’est pourquoi',
  g18: 'mais, pourtant, alors que, même si, bien que', g19: 'Il dit que…, il demande si…', g20: 'en + -ant', g21: 'celui-ci, le mien', g22: 'Order: me le, le lui, y en',
  g23: 'Regrets, hypotheses about the past', g24: 'pour que, avant que, à moins que, bien que', g25: 'lequel, auquel, duquel', g26: 'The passive voice',
  g27: 'Sequence of tenses when reporting', g28: 'Agreement, including with a preceding direct object', g29: 'Nominalization; c’est… qui, ce qui… c’est', g30: 'd’une part… d’autre part, en revanche, néanmoins, en somme',
};
export const VOCAB_EN: Record<string, string> = {
  v01: 'Introducing yourself, family', v02: 'Work', v03: 'Studies', v04: 'Housing, the city', v05: 'Transport', v06: 'Food, baking',
  v07: 'Health, sport', v08: 'Travel, festivals', v09: 'Culture, leisure', v10: 'Tech, social media, AI', v11: 'Environment', v12: 'Shopping, money',
  v13: 'Society, immigration, volunteering', v14: 'Education, children', v15: 'Paperwork, banking, services', v16: 'Linking words, giving opinions', v17: 'Canadian French: words and accent',
};
export const PRON_EN: Record<string, string> = { p1: 'The u and ou sounds', p2: 'Nasal an, on, in', p3: 'The r sound', p4: 'Liaison', p5: 'Question intonation' };
export const CHALLENGES_EN: Record<string, string> = {
  c01: 'Write one Tâche 3 (120–180 words) and ask Claude to mark it out of 20', c02: 'Write one Tâche 1 message (60–120 words)',
  c03: 'Write one Tâche 2 (120–150 words), telling a story with passé composé and imparfait', c04: 'Record 2 minutes of Tâche 1 about yourself, listen back and note 3 mistakes',
  c05: 'Tâche 2: write 10 questions for a situation (renting, signing up for a class…) and say them aloud', c06: 'Tâche 3: speak 4 min 30 giving and defending an opinion, with examples',
  c13: 'Talk for 30 minutes with a real person (Tandem, a tutor or a conversation group)', c07: 'Listen to 5 Journal en français facile episodes',
  c08: 'Do one practice listening test (39 questions, 35 minutes) and log the score', c14: 'Watch one French episode with French subtitles',
  c09: 'Do one practice reading test (39 questions, 60 minutes) and log the score', c10: 'Read 3 French news articles, summarize each in 3 sentences',
  c11: 'Learn 40 new words of one topic', c12: 'Review 10 mistakes from the error log and rewrite them correctly', c15: 'Finish 2 grammar topics and their exercises',
};
export const IMM_CAT_EN: Record<string, string> = { 'Nghe': 'Listening', 'Đọc': 'Reading', 'Viết': 'Writing', 'Nói': 'Speaking', 'Từ vựng và ngữ pháp': 'Vocabulary and grammar', 'Đề TCF': 'TCF papers' };
/** IMMERSION item descriptions, in the order they are listed */
export const IMM_D_EN: string[] = [
  'A 10-minute news bulletin every day, with a transcript and exercises.', 'Free app with Canadian French videos by level.', 'Canadian French radio and podcasts.',
  'Slow B1–B2 podcast on social topics that suit part 3.', 'Street interviews with real people, subtitled.',
  'Reading and listening by level, A1–B2, free.', 'Texts and audio with questions.', 'Canadian news; read one article a day.',
  'Catches French spelling and grammar mistakes; the free version is enough.', 'Corrects French and explains each mistake.', 'Paste a text and ask for a mark out of 20 on the TCF scale, then log the mistakes.',
  'Free language exchange with French speakers.', 'Community tutors; pick one with TCF experience.', 'Classes, clubs and French events.',
  'Spaced-repetition flashcards; free on computers and Android.', 'Short grammar quizzes by level.', 'Lots of free grammar exercises by topic.', 'Look words up in real sentences.',
  'Sample papers from the exam board itself; use as a placement test.', 'Format, timing and exam-day rules.',
];
export const IMM_N_EN: Record<string, string> = {
  'RFI: hiểu tin tức, trình độ B1': 'RFI: understanding the news, B1',
  'Đề mẫu chính thức (France Éducation international)': 'Official sample papers (France Éducation international)',
  'Trang TCF Canada (FEI)': 'TCF Canada page (FEI)',
};
export const IMM_SETUP_EN: Record<string, string> = {
  i1: 'Switch the phone’s language to French (Canada)', i2: 'Follow 5 French accounts on Instagram or TikTok (Radio-Canada, TV5MONDE…)',
  i3: 'Netflix and YouTube: French audio and subtitles', i4: 'Put Mauril, Anki and RFI on the home screen', i5: 'Switch Siri or Google Assistant to French',
  i6: 'Set up the phrase card pop-up (steps under More)',
};
export const ROADMAP_EN: Record<string, [string, string, string]> = {
  p0: ['Phase 0: placement', 'Do the listening and reading parts of the official sample paper, then pick your starting level next to this so the app recalculates the NCLC 7 date.', 'Know whether you are A2 or B1'],
  p1: ['Phase 1: B1 foundations', 'Review all of A2, learn 12 B1 grammar topics and the first 8 vocabulary themes. Write Tâches 1–2, speak Tâches 1–2.', 'Practice tests at NCLC 5–6'],
  p2: ['Phase 2: up to B2', 'B2 grammar and social topics. One written and one spoken Tâche 3 a week. A practice test every 2 weeks.', 'NCLC 7 in listening and reading on practice tests'],
  p3: ['Phase 3: exam mode', 'Book the exam at the start of the phase. A full practice test every week, with writing and speaking corrected by a tutor or Claude.', 'NCLC 7 in all four parts on 2 practice tests in a row'],
  p4: ['TCF Canada exam', 'Results in about 15 working days. If a score is short, retake after at least 20 days.', 'Results before reaching 1,560 hours (~01/2028)'],
};
