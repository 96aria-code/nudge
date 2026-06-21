export type Category = 'Social' | 'Creative' | 'Physical' | 'Mindfulness' | 'Learning' | 'Adventure';
export type Pace = 'Gentle' | 'Bold';

export interface Challenge {
  id: string;
  title: string;
  description: string;
  proTip: string;
  category: Category;
  pace: Pace;
  durationMin: number;
  xp: number;
  emoji: string;
}

export const CHALLENGES: Challenge[] = [
  // Social
  {
    id: 'c1',
    title: 'Text someone you miss',
    description: 'Think of one person you haven\'t spoken to in a while. Send them a genuine message — doesn\'t have to be long. "Hey, was thinking about you" is enough.',
    proTip: 'Don\'t overthink the perfect message. The fact that you reached out is what counts.',
    category: 'Social',
    pace: 'Gentle',
    durationMin: 5,
    xp: 15,
    emoji: '💬',
  },
  {
    id: 'c2',
    title: 'Pay a stranger a sincere compliment',
    description: 'Find something genuinely nice to say to someone you don\'t know — a barista, coworker, or passerby. Say it out loud. Notice how it lands.',
    proTip: 'Be specific. "I love your jacket" lands better than "you seem cool."',
    category: 'Social',
    pace: 'Bold',
    durationMin: 2,
    xp: 25,
    emoji: '✨',
  },
  {
    id: 'c3',
    title: 'Call, don\'t text',
    description: 'Pick one person you\'d normally text and call them instead. It doesn\'t need an agenda — just catch up for a few minutes.',
    proTip: 'Start with "Is now a bad time?" — it removes pressure for both of you.',
    category: 'Social',
    pace: 'Gentle',
    durationMin: 10,
    xp: 20,
    emoji: '📞',
  },
  // Creative
  {
    id: 'c4',
    title: 'Draw something in 10 minutes',
    description: 'Grab any pen and paper. Draw whatever is in front of you. Don\'t aim for perfect — aim for finished. Stick figures welcome.',
    proTip: 'Set a timer. The constraint kills perfectionism.',
    category: 'Creative',
    pace: 'Gentle',
    durationMin: 10,
    xp: 15,
    emoji: '✏️',
  },
  {
    id: 'c5',
    title: 'Write a 6-word story',
    description: 'Hemingway allegedly wrote the world\'s saddest story in six words. Write your own — any genre, any mood. Share it if you\'re bold.',
    proTip: 'Try writing five bad ones fast. The good one is usually hiding in there.',
    category: 'Creative',
    pace: 'Gentle',
    durationMin: 5,
    xp: 20,
    emoji: '📖',
  },
  {
    id: 'c6',
    title: 'Make something from what\'s around you',
    description: 'Look at what\'s within arm\'s reach. Use at least 3 objects to create something — art, a game, a scene. Improvise.',
    proTip: 'The weirder the better. No one\'s judging.',
    category: 'Creative',
    pace: 'Bold',
    durationMin: 15,
    xp: 30,
    emoji: '🎨',
  },
  // Physical
  {
    id: 'c7',
    title: '10-minute walk — no phone',
    description: 'Step outside. Leave your phone behind (or in your pocket, silenced). Walk for 10 minutes and just look at what\'s around you.',
    proTip: 'Pick a direction you don\'t usually go.',
    category: 'Physical',
    pace: 'Gentle',
    durationMin: 10,
    xp: 15,
    emoji: '🚶',
  },
  {
    id: 'c8',
    title: '50 jumping jacks right now',
    description: 'Stand up wherever you are. Do 50 jumping jacks. That\'s it. Quick, simple, done.',
    proTip: 'Put on one song and go until it ends.',
    category: 'Physical',
    pace: 'Bold',
    durationMin: 3,
    xp: 20,
    emoji: '⚡',
  },
  {
    id: 'c9',
    title: 'Stretch every muscle you can think of',
    description: 'Stand up and spend 10 minutes stretching. Neck, shoulders, back, hips, legs — work through your body head to toe, slow and deliberate.',
    proTip: 'Breathe into each stretch for 30 seconds. Rushing defeats the point.',
    category: 'Physical',
    pace: 'Gentle',
    durationMin: 10,
    xp: 15,
    emoji: '🧘',
  },
  // Mindfulness
  {
    id: 'c10',
    title: '5-4-3-2-1 grounding exercise',
    description: 'Notice 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste. Take your time with each one.',
    proTip: 'Works best when you\'re feeling scattered or anxious.',
    category: 'Mindfulness',
    pace: 'Gentle',
    durationMin: 5,
    xp: 15,
    emoji: '🌿',
  },
  {
    id: 'c11',
    title: 'Write 3 things that went well today',
    description: 'Open a notes app or grab paper. Write three specific things that went okay or better than okay today. No minimising — let yourself claim them.',
    proTip: 'The smaller and more specific, the more powerful it feels.',
    category: 'Mindfulness',
    pace: 'Gentle',
    durationMin: 5,
    xp: 15,
    emoji: '📝',
  },
  // Learning
  {
    id: 'c12',
    title: 'Learn one fact about somewhere you\'ve never been',
    description: 'Pick a country or city at random. Spend 10 minutes reading about it — geography, culture, food, history, anything. Absorb one surprising fact.',
    proTip: 'Try closing your eyes and pointing at a map.',
    category: 'Learning',
    pace: 'Gentle',
    durationMin: 10,
    xp: 20,
    emoji: '🌍',
  },
  {
    id: 'c13',
    title: 'Watch a 10-min tutorial on something new',
    description: 'Pick any skill you\'ve ever been curious about — knot-tying, sketching, a magic trick, a programming concept. Find a short tutorial and follow along.',
    proTip: 'Don\'t aim to master it. Aim to understand "oh, so that\'s how it works."',
    category: 'Learning',
    pace: 'Gentle',
    durationMin: 10,
    xp: 20,
    emoji: '🎓',
  },
  // Adventure
  {
    id: 'c14',
    title: 'Take a different route home',
    description: 'Whatever your usual path is, don\'t take it. Go the long way, the weird way, or explore a street you\'ve never walked down. See what you notice.',
    proTip: 'Allow yourself to get slightly lost on purpose.',
    category: 'Adventure',
    pace: 'Gentle',
    durationMin: 15,
    xp: 20,
    emoji: '🗺️',
  },
  {
    id: 'c15',
    title: 'Try a food you\'ve never eaten',
    description: 'Today, eat something completely new to you. Cook it, order it, or grab it from a shop. Doesn\'t have to be exotic — just genuinely new-to-you.',
    proTip: 'Ask someone who loves it to recommend their favourite version.',
    category: 'Adventure',
    pace: 'Bold',
    durationMin: 20,
    xp: 25,
    emoji: '🍜',
  },
  // Social – new
  {
    id: 'c16',
    title: 'Leave a voice note instead of a text',
    description: 'Think of a message you\'d normally type. Record it as a voice note instead. Hearing your actual voice changes the dynamic of a conversation.',
    proTip: 'Don\'t re-record it 10 times. First take is almost always the best.',
    category: 'Social',
    pace: 'Gentle',
    durationMin: 3,
    xp: 20,
    emoji: '🎙️',
  },
  {
    id: 'c17',
    title: 'Share something you\'re proud of',
    description: 'Tell someone — a friend, family member, or colleague — about something you\'ve done recently that you feel good about. No self-deprecation allowed.',
    proTip: 'If you can\'t think of anything, look back over the last 7 days. Something is always there.',
    category: 'Social',
    pace: 'Bold',
    durationMin: 5,
    xp: 25,
    emoji: '🌟',
  },
  // Creative – new
  {
    id: 'c18',
    title: 'Rearrange one corner of your space',
    description: 'Pick a shelf, desk corner, or any small area and rearrange it intentionally. Move things, remove things, add something. Make it feel different.',
    proTip: 'Take a before and after photo. The contrast is oddly satisfying.',
    category: 'Creative',
    pace: 'Gentle',
    durationMin: 15,
    xp: 20,
    emoji: '🏡',
  },
  {
    id: 'c19',
    title: 'Write a letter to your future self',
    description: 'Write a short letter — 5 to 10 sentences — addressed to yourself 1 year from now. What do you hope is different? What do you hope has stayed the same?',
    proTip: 'Use a notes app and set a reminder to open it in 12 months.',
    category: 'Creative',
    pace: 'Gentle',
    durationMin: 15,
    xp: 30,
    emoji: '✉️',
  },
  {
    id: 'c20',
    title: 'Make a playlist for a mood',
    description: 'Pick a feeling — focused, nostalgic, energised, calm — and build a playlist that perfectly captures it. Minimum 8 songs.',
    proTip: 'One song that doesn\'t quite fit will ruin the whole vibe. Be ruthless.',
    category: 'Creative',
    pace: 'Gentle',
    durationMin: 15,
    xp: 20,
    emoji: '🎵',
  },
  // Physical – new
  {
    id: 'c21',
    title: '3 rounds of planking',
    description: 'Hold a plank for as long as you can. Rest for 30 seconds. Repeat 3 times. Total time under 10 minutes, but you\'ll feel it.',
    proTip: 'Eyes on the floor, hips level. Sagging hips or lifted hips both cheat the core.',
    category: 'Physical',
    pace: 'Bold',
    durationMin: 7,
    xp: 25,
    emoji: '💪',
  },
  {
    id: 'c22',
    title: 'Dance to one full song, alone',
    description: 'Pick a song you love. Turn it up. Dance like no one is watching — because no one is. Full song, full commitment.',
    proTip: 'If you feel stupid, you\'re doing it right. Lean in.',
    category: 'Physical',
    pace: 'Bold',
    durationMin: 4,
    xp: 20,
    emoji: '🕺',
  },
  {
    id: 'c23',
    title: '10 deep breaths outside',
    description: 'Step outside. Stand still. Take 10 slow, deep breaths — 4 counts in, hold for 4, out for 6. Nothing else. Just breathe.',
    proTip: 'The longer exhale activates your parasympathetic system. This isn\'t just vibes — it works.',
    category: 'Physical',
    pace: 'Gentle',
    durationMin: 5,
    xp: 10,
    emoji: '🌬️',
  },
  // Mindfulness – new
  {
    id: 'c24',
    title: 'Phone-free for 30 minutes',
    description: 'Put your phone in another room or face-down out of reach. Spend 30 minutes doing anything that isn\'t screen-based. Notice what you reach for.',
    proTip: 'The urge to check it will peak around minute 5. That\'s the point.',
    category: 'Mindfulness',
    pace: 'Bold',
    durationMin: 30,
    xp: 30,
    emoji: '📵',
  },
  {
    id: 'c25',
    title: 'Sit in silence for 5 minutes',
    description: 'No music, no podcast, no phone. Find a quiet spot and sit. Let thoughts come and go without engaging them. Five minutes. That\'s all.',
    proTip: 'It\'s harder than it sounds. Set a timer so you\'re not clock-watching.',
    category: 'Mindfulness',
    pace: 'Gentle',
    durationMin: 5,
    xp: 20,
    emoji: '🧘',
  },
  // Learning – new
  {
    id: 'c26',
    title: 'Read 10 pages of any book',
    description: 'Grab any book — fiction, non-fiction, whatever. Read 10 actual pages. No summaries, no highlights. Just read.',
    proTip: 'Don\'t start a new book. Finish something already on your shelf.',
    category: 'Learning',
    pace: 'Gentle',
    durationMin: 20,
    xp: 25,
    emoji: '📚',
  },
  {
    id: 'c27',
    title: 'Learn 5 words in another language',
    description: 'Pick any language you don\'t speak. Find 5 practical words — greetings, food, direction words. Learn them well enough to say them aloud.',
    proTip: 'Use them in a sentence, even a silly one. Context sticks better than repetition.',
    category: 'Learning',
    pace: 'Gentle',
    durationMin: 10,
    xp: 20,
    emoji: '🌐',
  },
  {
    id: 'c28',
    title: 'Explain a concept you know to someone else',
    description: 'Pick something you understand well — a skill, a hobby, a piece of knowledge — and explain it to someone who doesn\'t know it. Adapt to their level.',
    proTip: 'If you can\'t explain it simply, you don\'t understand it as well as you think.',
    category: 'Learning',
    pace: 'Bold',
    durationMin: 10,
    xp: 25,
    emoji: '🗣️',
  },
  // Adventure – new
  {
    id: 'c29',
    title: 'Start a conversation with a stranger',
    description: 'Find an opening — a shared queue, a coffee shop, a comment about the weather — and have a genuine exchange with someone you\'ve never met.',
    proTip: 'Ask a question, not just a statement. "What brought you here today?" beats "Nice weather."',
    category: 'Adventure',
    pace: 'Bold',
    durationMin: 10,
    xp: 35,
    emoji: '👋',
  },
  {
    id: 'c30',
    title: 'Go somewhere new within 1 mile',
    description: 'Pick a spot within 1 mile of where you are right now that you\'ve never visited. A park bench, a side street, a café you\'ve walked past. Go there.',
    proTip: 'Leave your earphones at home. Be present in the new place.',
    category: 'Adventure',
    pace: 'Bold',
    durationMin: 30,
    xp: 30,
    emoji: '🧭',
  },
];

export const CATEGORY_ICONS: Record<Category, string> = {
  Social: '💬',
  Creative: '🎨',
  Physical: '⚡',
  Mindfulness: '🌿',
  Learning: '🎓',
  Adventure: '🗺️',
};

// Pick today's challenge deterministically by day-of-year
export function getTodaysChallenge(): Challenge {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86_400_000
  );
  return CHALLENGES[dayOfYear % CHALLENGES.length];
}

// Simple hash of a date string "YYYY-MM-DD" → stable integer
function hashDate(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// LCG step — gives a cheap pseudo-random sequence seeded from the date hash
function lcgStep(n: number): number {
  return ((Math.imul(1664525, n) + 1013904223) | 0) >>> 0;
}

// Pick `count` unique indices from a pool using a deterministic seed
function pickIndices(poolLen: number, count: number, seed: number): number[] {
  const picked: number[] = [];
  let s = seed;
  while (picked.length < count) {
    const idx = s % poolLen;
    if (!picked.includes(idx)) picked.push(idx);
    s = lcgStep(s);
  }
  return picked;
}

export interface DailySet {
  main:  Challenge;
  bonus: [Challenge, Challenge];
}

/**
 * Returns today's deterministic set (main + 2 bonus) filtered by interests.
 * If swappedMainId is provided and valid, replaces main with that challenge.
 */
export function getDailySet(
  dateStr: string,
  interests: Category[],
  swappedMainId: string | null = null,
): DailySet {
  const pool = interests.length > 0
    ? CHALLENGES.filter(c => interests.includes(c.category))
    : CHALLENGES;
  // Need at least 3 challenges — fall back to full list if pool is too small
  const src = pool.length >= 3 ? pool : CHALLENGES;

  const seed = hashDate(dateStr);
  const [i0, i1, i2] = pickIndices(src.length, 3, seed);

  let main  = src[i0];
  const b1  = src[i1];
  const b2  = src[i2];

  if (swappedMainId) {
    const found = CHALLENGES.find(c => c.id === swappedMainId);
    if (found) main = found;
  }

  return { main, bonus: [b1, b2] };
}

/**
 * Returns a swap candidate: a challenge not already in today's set,
 * preferably not already completed by the user.
 */
export function getSwapCandidate(
  dateStr: string,
  interests: Category[],
  currentMainId: string,
  bonusIds: [string, string],
  completedIds: string[],
): Challenge {
  const excludeIds = new Set([currentMainId, ...bonusIds]);
  const pool = interests.length > 0
    ? CHALLENGES.filter(c => interests.includes(c.category))
    : CHALLENGES;
  const candidates = pool.filter(c => !excludeIds.has(c.id));
  // Prefer uncompleted
  const fresh = candidates.filter(c => !completedIds.includes(c.id));
  const finalPool = fresh.length > 0 ? fresh : candidates.length > 0 ? candidates : CHALLENGES;

  // Deterministic from date hash + a small offset so it differs from main selection
  const seed = lcgStep(hashDate(dateStr + 'swap'));
  return finalPool[seed % finalPool.length];
}
