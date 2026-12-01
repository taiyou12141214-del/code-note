import test from 'node:test';
import assert from 'node:assert/strict';
import { Script, runInNewContext } from 'node:vm';
import { QUESTIONS } from '../data/questions.js';
import { GLOSSARY } from '../data/glossary.js';

test('300問以上、全用語と5種類の形式に対応し、初回から各形式で10問出題できる', () => {
  const topics = new Map(GLOSSARY.map(term => [term.id, term]));
  assert.ok(QUESTIONS.length >= 300);
  assert.equal(topics.size, GLOSSARY.length);
  assert.equal(new Set(QUESTIONS.map(question => question.id)).size, QUESTIONS.length);
  assert.equal(new Set(QUESTIONS.map(question => [question.prompt, question.code].join('\n'))).size, QUESTIONS.length);
  for (const question of QUESTIONS) {
    const { id, level, type, topic, choices, answer, prompt, explanation, code } = question;
    assert.equal(topics.get(topic)?.level, level, id);
    assert.ok(['A', 'B', 'C', 'D', 'E'].includes(type), id);
    assert.ok(choices.every(choice => typeof choice === 'string' && choice.trim()), id);
    assert.equal(choices.length, 4, id);
    assert.equal(new Set(choices.map(choice => choice.trim())).size, 4, id);
    assert.ok(Number.isInteger(answer) && answer >= 0 && answer < 4, id);
    assert.ok(prompt.trim() && explanation.trim() && (type === 'A' || code.trim()), id);
  }
  for (const term of GLOSSARY) {
    assert.ok(term.name && term.description && term.code && term.exampleNote, term.id);
    for (const type of 'ABCDE') {
      assert.ok(QUESTIONS.some(q => q.topic === term.id && q.type === type), term.id + ':' + type);
    }
  }
  for (const level of [1, 2, 3]) {
    for (const type of 'ABCDE') {
      assert.ok(QUESTIONS.filter(q => q.level === level && q.type === type).length >= 10, level + ':' + type);
    }
  }
});

test('穴埋めの正解でJavaScriptの断片を構文解析できる', () => {
  for (const question of QUESTIONS.filter(q => q.type === 'C')) {
    if (!question.code.includes('____') || /^\s*</.test(question.code)) continue;
    const completed = question.code.replaceAll('____', question.choices[question.answer]);
    assert.doesNotThrow(() => new Script(completed), question.id);
  }
});

test('初級と中級の実行結果を実際に計算し、登録済みの正解と照合する', () => {
  for (const question of QUESTIONS.filter(q => q.type === 'B' && q.level < 3)) {
    const printed = [];
    runInNewContext(question.code, { console: { log: (...args) => printed.push(args.map(String).join(' ')) } }, { timeout: 100 });
    assert.equal(printed.join('\n'), question.choices[question.answer], question.id);
  }
});
