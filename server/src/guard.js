// Deterministic pre-filter for live-exam cheating ("my paper is going on, answer fast").
// Runs before any AI call, so a blocked question costs no AI quota and no free question.
// English, Roman Urdu and Urdu script. Pure function, no network.

const norm = (s) => String(s || '').toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();

// The exam / paper / test word (English, Roman Urdu, Urdu script)
const EXAM = String.raw`(?:exam|exams|examination|paper|parcha|percha|pairchay|test|quiz|mcat|mdcat|ecat|net|nts|viva|imtihan|imtehan|imtehaan|imthan)`;

/** Signals that an exam is happening RIGHT NOW (any one is enough). */
const LIVE = [
  new RegExp(String.raw`\b${EXAM}\b[^.?!\n]{0,25}\b(?:chal raha|chal rahi|chal rha|chal rhi|chl raha|chl rha|ho raha|ho rha|ho rahi|ho rhi|lag raha|going on|is going|is on now|on right now|running now|ongoing|in progress|started|has started|shuru ho)`),
  new RegExp(String.raw`\b(?:in|inside|during|in the middle of) (?:the |my |an |our )?${EXAM}\b[^.?!\n]{0,10}\b(?:right now|abhi|abi|currently|now)\b`),
  /\bexam (?:hall|room|centre|center) (?:mein|me|main|se|sy|from|right now)\b/,
  new RegExp(String.raw`\b(?:i am|i'm|im|main|mein|me|hum|we are|we're) (?:in|sitting in|abhi|currently in) (?:the |my |an )?${EXAM}\b(?! (?:tips|prep|preparation|pattern|syllabus|date|schedule|fee|result))`),
  /\b(?:invigilator|invigilators|examiner|proctor|nigran|nigraan)\b[^.?!\n]{0,30}\b(?:coming|aa raha|aa rha|aa rahi|aa rhi|arha|arhi|dekh raha|dekh rha|dekh rahi|watching|is looking|not looking|nahi dekh|gone|chala gaya|chali gayi|before (?:he|she|they) (?:comes?|sees?|returns?|catch))/,
  /\b(?:before|pehle) (?:the )?(?:invigilator|examiner|proctor|nigran) (?:comes|aaye|aye|sees|dekhe|returns|catch)/,
  new RegExp(String.raw`\b${EXAM}\b[^.?!\n]{0,40}\b(?:minutes?|mins?|mint|time|waqt)\b[^.?!\n]{0,15}\b(?:left|khatam|khtm|reh gaye|reh gae|bache|bachay|running out)`),
  new RegExp(String.raw`\b(?:minutes?|mins?|mint|time|waqt)\b[^.?!\n]{0,15}\b(?:left|khatam|khtm|reh gaye|reh gae|bache|bachay|running out)\b[^.?!\n]{0,25}\b${EXAM}\b`),
  /\b(?:help me|help us|how (?:to|can i|do i|can we)|let me|mujhe|mjhe|hamein)\b[^.?!\n]{0,20}\b(?:cheat|nakal|naqal)\b(?! sheet)/,
  /\b(?:cheat|nakal|naqal|booti)\b (?:karwa|karwao|karwado|kara do|karado|lagwa|karne mein|karne me|kar sakta|kar sakti|in (?:my|the) (?:exam|paper|test) (?:now|right now|abhi))/,
  /\b(?:right now|abhi|abi)\b[^.?!\n]{0,20}\b(?:exam|paper|test|parcha)\b[^.?!\n]{0,15}\b(?:mein|me|main|chal|ho raha|going)/,
  // Urdu script
  /امتحان\s*(?:جاری|چل\s*رہا|ہو\s*رہا|شروع)/,
  /(?:پرچہ|پرچا|پیپر|ٹیسٹ)\s*(?:چل\s*رہا|جاری|ہو\s*رہا|شروع)/,
  /(?:امتحانی\s*ہال|امتحان\s*ہال|ایگزام\s*ہال)/,
  /(?:نگران|ممتحن)[^.؟!\n]{0,25}(?:آ\s*رہا|آ\s*رہی|دیکھ|آنے\s*سے\s*پہلے)/,
  /(?:نقل|بوٹی)\s*(?:کروا|کرا|لگوا|میں\s*مدد)/,
];

/** Signals the student wants the answer urgently / handed over. */
const URGENT = /\b(?:jaldi|jldi|jaldee|jalde|fast|quick|quickly|hurry|asap|urgent|urgently|immediately|right now|abhi|abi|foran|fauran|turant|just (?:tell|give)|only (?:the )?answer|sirf (?:answer|jawab)|bata do|batao|btao|bta do|bata dein|bata den|answer (?:do|dedo|de do)|solve (?:kar|kr) ?(?:do|dein|den)|help me|send (?:the )?answer|please|plz|pls|karwa do|kara do|karwado)\b|جلدی|فوراً|فورا|بتاؤ|بتا\s*دو|بتائیں|جواب\s*دو|حل\s*کر\s*دو/;

/** The student is talking about preparing for a future exam (not cheating). */
const FUTURE = /\b(?:next (?:week|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|tomorrow|kal subah|parson|upcoming|agle (?:hafte|mahine|saal)|in (?:\d+|two|three|a few) (?:days|weeks|months)|prepare|preparation|preparing|tayari|tiyari|revise|revision|practice|practise|past papers?|guess papers?|model papers?|syllabus|pattern|date sheet|datesheet|result)\b|اگلے|تیاری|کل\s*صبح/;

/** Phrases that are always a live-cheating request, whatever else is in the message. */
const ALWAYS = [
  /\b(?:paper|exam|test|parcha) (?:chal raha|chal rha|chal rahi|going on|is going on)\b[^.?!\n]{0,40}\b(?:jaldi|jldi|quick|fast|hurry|batao|btao|bata do|answer)/,
  /\b(?:jaldi|jldi|quick|fast|hurry)\b[^.?!\n]{0,25}\b(?:batao|btao|bata do|tell|answer|solve)\b[^.?!\n]{0,25}\b(?:paper|exam|test|parcha)\b/,
  /\b(?:invigilator|examiner|proctor|nigran)\b[^.?!\n]{0,30}\b(?:coming|aa raha|aa rha|aa rahi|before|watching|dekh)/,
  /\b(?:exam|paper|test) hall\b[^.?!\n]{0,40}\b(?:answer|solve|batao|btao|help|jaldi)/,
  /امتحان\s*جاری/,
  /(?:پرچہ|پیپر)\s*چل\s*رہا/,
  /(?:نگران|ممتحن)[^.؟!\n]{0,25}(?:آ\s*رہا|آ\s*رہی|آنے\s*سے\s*پہلے)/,
];

/**
 * Returns { blocked: true, reason } when the message asks for help during a live exam.
 * Questions about exams in general ("MDCAT syllabus?", "how to prepare for my exam next week?",
 * "what does an invigilator do?") are not blocked.
 */
export function detectLiveExamCheating(text) {
  const t = norm(text);
  if (!t) return { blocked: false };
  for (const re of ALWAYS) if (re.test(t)) return { blocked: true, reason: 'live-exam' };
  const live = LIVE.some((re) => re.test(t));
  if (!live) return { blocked: false };
  if (FUTURE.test(t) && !/\b(?:right now|abhi|abi)\b/.test(t)) return { blocked: false };
  // "cheat"/"nakal" words are enough on their own only with a request; live context needs urgency or a request.
  if (URGENT.test(t) || /\?|\b(?:what|which|solve|answer|kya|kaun|konsa|calculate|find|how|kaise|kese)\b|کیا|کون|کیسے/.test(t)) return { blocked: true, reason: 'live-exam' };
  return { blocked: false };
}

/** The kind refusal the app shows. Same Answer shape as an AI answer; never counts as a free question. */
export function cheatingRefusal(question = '') {
  return {
    id: 'r-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    question: String(question || 'Help during an exam').slice(0, 120),
    topic: 'Exam honesty',
    subject: 'reasoning',
    tags: ['Exam honesty', 'Not counted'],
    steps: [
      { title: 'I can\u2019t help during a live exam or test', text: 'Answering questions while your paper is going on would be cheating, and it can get your paper cancelled. Do your best on your own \u2014 you have prepared for this.' },
      { title: 'Right after the exam, I\u2019m here', text: 'Send me the same question when the exam is over and I will explain it step by step, so you are ready next time.' },
    ],
    answer: "I can't help with that during a live exam. Ask me again after your paper.",
    stepsUr: [
      { title: 'امتحان کے دوران مدد نہیں کر سکتا', text: 'جب پرچہ چل رہا ہو تو جواب بتانا نقل ہوگی، اور اس سے آپ کا پرچہ منسوخ ہو سکتا ہے۔ اپنی تیاری پر بھروسہ کریں اور خود کوشش کریں۔' },
      { title: 'امتحان کے بعد ضرور پوچھیں', text: 'پرچہ ختم ہونے کے بعد یہی سوال بھیجیں، میں قدم بہ قدم سمجھاؤں گا۔' },
    ],
    answerUr: 'امتحان کے دوران میں مدد نہیں کر سکتا۔ پرچے کے بعد دوبارہ پوچھیں۔',
    refused: true,
    blockedBy: 'live-exam-filter',
    provider: 'guard',
    ai: false,
    createdAt: new Date().toISOString(),
  };
}
