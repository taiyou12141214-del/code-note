import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildQuiz, createState, makeResult, markLearned, normalizeState, summarize,
} from '../engine.js';

const types = ['A', 'B', 'C', 'D', 'E'];
const bank = [1, 2, 3].flatMap(level => types.flatMap(type => (
  ['old', 'weak', 'new'].map(topic => ({
    id: `${level}-${type}-${topic}`, topic: `${level}-${topic}`, type, level,
    choices: ['最初', '正解', '三番目', '四番目'], answer: 1,
  }))
)));
const fixed = () => 0;
const date = (day) => new Date(2026, 10, day, 15);
const regularTest = (questions, day, correctCount = questions.length) => (
  makeResult(questions, questions.map((question, index) => index < correctCount ? question.answer : 0), 'test', date(day))
);

test('5形式を各2問、重複なしで出題し、選択肢を並べ替えても正解を保持する', () => {
  const quiz = buildQuiz(bank, createState(), { random: fixed });
  assert.equal(quiz.length, 10);
  assert.equal(new Set(quiz.map(question => question.id)).size, 10);
  assert.deepEqual(types.map(type => quiz.filter(question => question.type === type).length), [2, 2, 2, 2, 2]);
  assert.ok(quiz.every(question => question.level === 1));
  assert.ok(quiz.every(question => question.choices[question.answer] === '正解'));
  assert.notDeepEqual(quiz[0].choices, bank[0].choices);
  assert.deepEqual(bank[0].choices, ['最初', '正解', '三番目', '四番目']);
});

test('選んだ形式だけを出し、1問1点で採点する', () => {
  const expanded = Array.from({ length: 5 }, (_, repeat) => bank.map(question => ({
    ...question, id: `${question.id}-${repeat}`,
  }))).flat();
  const quiz = buildQuiz(expanded, createState(), { types: ['C'], random: fixed });
  assert.equal(quiz.length, 10);
  assert.ok(quiz.every(question => question.type === 'C'));
  const correct = quiz.map(question => question.answer);
  const answers = correct.map((answer, index) => index === 0 ? (answer + 1) % 4 : answer);
  assert.equal(makeResult(quiz, answers, 'learn').score, 9);
  assert.throws(() => makeResult(quiz, [null], 'learn'), RangeError);
  assert.throws(() => makeResult(quiz, answers.map(() => 9), 'test'), RangeError);
});

test('習熟度に応じて段階を上げ、直近で正答率が低下すると初級に戻す', () => {
  const start = createState();
  const beginner = bank.filter(question => question.level === 1).slice(0, 10);
  const intermediate = bank.filter(question => question.level === 2).slice(0, 10);
  const state = { ...start, tests: [regularTest(beginner, 1), regularTest(beginner, 2, 9)] };
  assert.equal(summarize(bank, state).level, 2);
  assert.ok(buildQuiz(bank, state, { random: () => 0.6 }).every(question => question.level <= 2));
  state.tests.push(regularTest(intermediate, 3, 9));
  assert.equal(summarize(bank, state).level, 3);
  assert.ok(buildQuiz(bank, state, { random: () => 0.9 }).some(question => question.level === 3));
  state.tests.push(regularTest(intermediate, 4, 2), regularTest(intermediate, 5, 3));
  assert.equal(summarize(bank, state).level, 1);
});

test('未学習分野、間違えた問題、間隔が空いた得意分野を優先枠で出題する', () => {
  const state = createState();
  const old = bank.filter(question => question.topic === '1-old');
  const weak = bank.filter(question => question.topic === '1-weak').slice(0, 2);
  state.tests = [regularTest(old, 1), regularTest(weak, 2, 0), regularTest(weak, 3, 0)];
  const quiz = buildQuiz(bank, state, { random: fixed });
  assert.equal(quiz[0].topic, '1-new');
  assert.ok(weak.some(question => question.id === quiz[1].id));
  assert.equal(quiz[2].topic, '1-old');
});

test('復習は最後に間違えた問題を対象にし、正解すると一覧から消える', () => {
  const state = createState();
  state.tests.push(regularTest(bank.slice(0, 10), 1, 7));
  const before = summarize(bank, state);
  assert.equal(before.missed.length, 3);
  const review = buildQuiz(bank, state, { review: true, random: fixed });
  assert.equal(review.length, 3);
  state.tests.push(makeResult(review, review.map(question => question.answer), 'review', date(2)));
  const after = summarize(bank, state);
  assert.deepEqual(after.missed, []);
  assert.ok(after.accuracy > before.accuracy);
  assert.equal(after.average, 7);
  assert.equal(after.testCount, 1);
  assert.deepEqual(buildQuiz(bank, state, { review: true }), []);
});

test('日別集計、平均、用語数と日付をまたぐ連続学習日数を正しく計算する', () => {
  const quiz = bank.slice(0, 10);
  const initial = { ...createState(), tests: [regularTest(quiz, 1, 8), regularTest(quiz, 2, 6)] };
  const state = markLearned(initial, '2-new', date(3));
  assert.strictEqual(markLearned(state, '2-new', date(3)), state);
  const stats = summarize(bank, state, date(4));
  assert.equal(stats.streak, 3);
  assert.equal(stats.average, 7);
  assert.equal(stats.accuracy, 70);
  assert.equal(stats.learnedCount, 4);
  assert.deepEqual(stats.daily.map(item => [item.tests, item.terms]), [[1, 0], [1, 0], [0, 1]]);
  assert.equal(summarize(bank, state, date(5)).streak, 0);
});

test('保存形式を読み戻し、破損した結果を除いて採点を再計算する', () => {
  const state = { ...createState(), tests: [regularTest(bank.slice(0, 10), 1, 6)], theme: 'light' };
  const raw = JSON.parse(JSON.stringify(state));
  raw.tests[0].score = 10000;
  raw.tests[0].answers[0].correct = false;
  raw.tests.push(null, raw.tests[0], { ...raw.tests[0], id: 'invalid', date: '2026-11-31' });
  raw.learned.push(null, { topic: 'unknown', date: '2026-11-01' });
  assert.deepEqual(normalizeState(raw, bank), state);
  assert.deepEqual(normalizeState({ version: 99 }, bank), createState());
  assert.equal(summarize(bank, createState()).accuracy, null);
});
