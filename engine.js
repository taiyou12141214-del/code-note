const TYPES = ['A', 'B', 'C', 'D', 'E'];
const STORAGE_VERSION = 1;

export function createState() {
  return { version: STORAGE_VERSION, tests: [], learned: [], theme: 'dark' };
}

function localDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function percentage(correct, total) {
  return total ? 100 * correct / total : null;
}

export function normalizeState(raw, questions) {
  if (!raw || raw.version !== STORAGE_VERSION) return createState();
  const knownTopics = new Set(questions.map(question => question.topic));
  const learned = new Map();
  for (const entry of Array.isArray(raw.learned) ? raw.learned : []) {
    if (!entry || !knownTopics.has(entry.topic) || !validDate(entry.date)) continue;
    const previous = learned.get(entry.topic);
    if (!previous || entry.date < previous.date) learned.set(entry.topic, { topic: entry.topic, date: entry.date });
  }

  const tests = [];
  const seenTestIds = new Set();
  for (const test of Array.isArray(raw.tests) ? raw.tests : []) {
    if (!test || typeof test.id !== 'string' || !test.id || seenTestIds.has(test.id)
      || !validDate(test.date) || typeof test.at !== 'string' || !Number.isFinite(Date.parse(test.at))
      || typeof test.mode !== 'string' || !test.mode || test.mode.length > 40
      || !Array.isArray(test.answers) || test.answers.length === 0 || test.answers.length > 10) continue;
    const testQuestionIds = new Set();
    const answers = [];
    for (const item of test.answers) {
      if (!item || typeof item.id !== 'string' || !item.id || testQuestionIds.has(item.id)
        || typeof item.selected !== 'string' || typeof item.answer !== 'string') continue;
      testQuestionIds.add(item.id);
      answers.push({ id: item.id, selected: item.selected, answer: item.answer, correct: item.selected === item.answer });
    }
    if (answers.length !== test.answers.length) continue;
    seenTestIds.add(test.id);
    tests.push({
      id: test.id, date: test.date, at: test.at, mode: test.mode,
      answers, score: answers.filter(item => item.correct).length, total: answers.length,
    });
  }

  return {
    version: STORAGE_VERSION,
    tests,
    learned: [...learned.values()],
    theme: raw.theme === 'light' ? 'light' : 'dark',
  };
}

export function makeResult(quiz, selections, mode, now = new Date()) {
  if (!quiz.length || quiz.length > 10 || selections.length !== quiz.length) {
    throw new RangeError('すべての問題に回答してください。');
  }

  const answers = quiz.map((question, index) => {
    const selection = selections[index];
    if (!Number.isInteger(selection) || selection < 0 || selection >= question.choices.length) {
      throw new RangeError('選択肢を選んでください。');
    }
    return {
      id: question.id,
      correct: selection === question.answer,
      selected: question.choices[selection],
      answer: question.choices[question.answer],
    };
  });

  return {
    id: globalThis.crypto.randomUUID(), date: localDate(now), at: now.toISOString(),
    mode, answers, score: answers.filter(item => item.correct).length, total: answers.length,
  };
}

export function markLearned(state, topic, now = new Date()) {
  if (state.learned.some(item => item.topic === topic)) return state;
  return { ...state, learned: [...state.learned, { topic, date: localDate(now) }] };
}

function historyIndex(questions, state) {
  const byId = new Map(questions.map(question => [question.id, question]));
  const topics = new Map(questions.map(question => [
    question.topic, { topic: question.topic, total: 0, correct: 0, last: -1 },
  ]));
  const attempts = new Map();
  const tests = [...state.tests].sort((left, right) => Date.parse(left.at) - Date.parse(right.at));

  tests.forEach((test, index) => {
    for (const item of test.answers) {
      const question = byId.get(item.id);
      if (!question) continue;
      const previous = attempts.get(item.id) ?? { count: 0, misses: 0 };
      attempts.set(item.id, {
        count: previous.count + 1,
        misses: previous.misses + Number(!item.correct),
        correct: item.correct,
        last: index,
      });
      const topic = topics.get(question.topic);
      topic.total += 1;
      topic.correct += Number(item.correct);
      topic.last = index;
    }
  });
  return { byId, topics, attempts, tests, regular: tests.filter(test => test.mode !== 'review') };
}

function adaptiveLevel(history) {
  const recent = history.regular.slice(-3);
  if (recent.length < 2) return 1;
  const answers = recent.flatMap(test => test.answers);
  const accuracy = percentage(answers.filter(item => item.correct).length, answers.length);
  if (accuracy < 75) return 1;

  const harder = history.regular.slice(-6).flatMap(test => test.answers)
    .filter(item => history.byId.get(item.id)?.level === 2);
  const harderAccuracy = percentage(harder.filter(item => item.correct).length, harder.length);
  return accuracy >= 85 && harder.length >= 8 && harderAccuracy >= 80 ? 3 : 2;
}

function shuffle(items, random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled;
}

function weightedPick(items, weight, random) {
  const weights = items.map(weight);
  let remaining = random() * weights.reduce((sum, value) => sum + value, 0);
  for (let index = 0; index < items.length; index++) {
    remaining -= weights[index];
    if (remaining < 0) return items[index];
  }
  return items.at(-1);
}

export function buildQuiz(questions, state, {
  types = TYPES, review = false, size = 10, random = Math.random,
} = {}) {
  if (!Number.isInteger(size) || size < 1 || size > 10) throw new RangeError('出題数は1〜10問です。');
  const history = historyIndex(questions, state);
  const formats = shuffle([...new Set(types)].filter(type => TYPES.includes(type)), random);
  const candidates = questions.filter(question => formats.includes(question.type));
  const level = adaptiveLevel(history);
  const covered = new Set(state.learned.map(item => item.topic));
  const used = new Set();
  const seenInQuiz = new Set();
  const quiz = [];

  function weight(question) {
    if (review) return 1 + Math.min(4, history.attempts.get(question.id).misses);
    const topic = history.topics.get(question.topic);
    const previous = history.attempts.get(question.id);
    const levelWeight = question.level === level ? 4 : 1.1;
    const accuracy = percentage(topic.correct, topic.total);
    const topicWeight = topic.total < 3 ? 1.5 : accuracy < 60 ? 2.4 : accuracy >= 80 ? 0.65 : 1;
    const attemptWeight = previous ? (previous.correct ? 0.6 : 3 + Math.min(3, previous.misses)) : 1.5;
    const diversityWeight = seenInQuiz.has(question.topic) ? 0.5 : 1;
    return levelWeight * topicWeight * attemptWeight * diversityWeight;
  }

  const eligible = review
    ? candidates.filter(question => history.attempts.get(question.id)?.correct === false)
    : candidates.filter(question => question.level <= level);
  const target = Math.min(size, eligible.length);
  const schedule = Array.from({ length: target }, (_, index) => formats[index % formats.length]);

  function preferredForSlot(available, index) {
    if (index === 0) return available.filter(question => {
      const topic = history.topics.get(question.topic);
      return topic.total === 0 && !covered.has(question.topic);
    });
    if (index === 1) return available.filter(question => history.attempts.get(question.id)?.correct === false);
    if (index === 2) return available.filter(question => {
      const topic = history.topics.get(question.topic);
      return topic.total >= 3 && percentage(topic.correct, topic.total) >= 80
        && history.tests.length - topic.last >= 3;
    });
    return [];
  }

  // 形式を順に回しながら、未学習・苦手・得意の復習に専用の枠を設ける。
  for (let index = 0; index < target; index++) {
    const available = eligible.filter(question => !used.has(question.id));
    const preferred = review ? [] : preferredForSlot(available, index);
    const laterIndex = schedule.findIndex((type, next) => next >= index
      && preferred.some(question => question.type === type));
    if (laterIndex !== -1) [schedule[index], schedule[laterIndex]] = [schedule[laterIndex], schedule[index]];

    const sameFormat = available.filter(question => question.type === schedule[index]);
    const preferredFormat = preferred.filter(question => question.type === schedule[index]);
    const pool = preferredFormat.length ? preferredFormat : sameFormat.length ? sameFormat : available;

    const question = weightedPick(pool, weight, random);
    used.add(question.id);
    seenInQuiz.add(question.topic);
    const indices = shuffle(question.choices.map((_, option) => option), random);
    quiz.push({
      ...question, choices: indices.map(option => question.choices[option]),
      answer: indices.indexOf(question.answer),
    });
  }
  return quiz;
}

function dayBefore(value) {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

export function summarize(questions, state, now = new Date()) {
  const history = historyIndex(questions, state);
  const topics = [...history.topics.values()].map(({ topic, total, correct }) => ({
    topic, total, correct, accuracy: percentage(correct, total),
  }));
  const days = new Map();
  function day(date) {
    if (!days.has(date)) days.set(date, { date, tests: 0, correct: 0, total: 0, terms: 0 });
    return days.get(date);
  }

  let correct = 0;
  let answered = 0;
  let points = 0;
  const learned = new Set();
  for (const test of history.tests) {
    const entry = day(test.date);
    entry.tests++;
    entry.correct += test.score;
    entry.total += test.total;
    correct += test.score;
    answered += test.total;
    if (test.mode !== 'review') points += 10 * test.score / test.total;
  }
  for (const term of state.learned) {
    day(term.date).terms++;
    learned.add(term.topic);
  }
  for (const topic of topics) {
    if (topic.correct > 0) learned.add(topic.topic);
  }

  let streak = 0;
  let date = localDate(now);
  if (!days.has(date)) date = dayBefore(date);
  while (days.has(date)) {
    streak++;
    date = dayBefore(date);
  }

  return {
    average: history.regular.length ? points / history.regular.length : null,
    accuracy: percentage(correct, answered),
    topics,
    daily: [...days.values()].sort((left, right) => left.date.localeCompare(right.date)),
    streak,
    learnedCount: learned.size,
    testCount: history.regular.length,
    answered,
    missed: [...history.attempts.entries()].filter(([, item]) => !item.correct).map(([id]) => id),
    level: adaptiveLevel(history),
  };
}
