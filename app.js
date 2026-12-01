import { QUESTIONS } from './data/questions.js';
import { GLOSSARY } from './data/glossary.js';
import { buildQuiz, createState, normalizeState, makeResult, markLearned, summarize } from './engine.js';

const TYPES = { A: '用語の意味', B: '実行結果の予測', C: 'コードの穴埋め', D: 'バグの発見・修正', E: 'コードの日本語訳' };
const LEVELS = ['', '初級', '中級', '応用'];
const MODES = { study: '学習モード', exam: '実力テスト', review: '復習' };
const NAV = { home: ['ホーム', 'home'], quiz: ['テスト', 'quiz'], glossary: ['用語学習', 'book'], review: ['復習', 'review'], analysis: ['学習分析', 'chart'] };
const ICONS = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/><path d="M9 21v-7h6v7"/>',
  quiz: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6m-6 4h6m-6 4h3"/>',
  book: '<path d="M12 6C9 4 5 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-2-1-6-1-9 1Zm0 0v14"/>',
  review: '<path d="M4 11a8 8 0 1 1 1 5M4 6v5h5"/><path d="M12 8v4l3 2"/>',
  chart: '<path d="M4 3v17h17M9 16v-4m5 4V7m5 9V5"/>',
  moon: '<path d="M20.5 15.1A8.5 8.5 0 0 1 9 3.5 8.5 8.5 0 1 0 20.5 15.1Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/>',
  spark: '<path d="M12 2 14.5 9.5 22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
};
const key = 'codenote:v1';
const $ = id => document.getElementById(id);
const icon = name => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + '</svg>';
const escape = text => String(text ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const byId = new Map(QUESTIONS.map(question => [question.id, question]));
const terms = new Map(GLOSSARY.map(term => [term.id, term]));
const termName = id => terms.get(id)?.name ?? id;
const shortDate = date => date.slice(5).replace('-', '/');
let state = createState();
let storageProblem = false;
try {
  state = normalizeState(JSON.parse(localStorage.getItem(key)), QUESTIONS);
} catch {
  storageProblem = true;
}
let view = 'home';
let modeChoice = 'study';
let typeChoice = Object.keys(TYPES);
let quiz = null;
let result = null;
let historyResult = null;
let termSearch = '';
let termFilter = 0;
let openTerms = new Set();

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    storageProblem = false;
  } catch {
    storageProblem = true;
  }
  renderNotice();
}

function renderNotice() {
  $('notice').hidden = !storageProblem;
  $('notice').textContent = '端末の保存領域を読み書きできません。ブラウザの設定と空き容量を確認してください。';
}

function codeBlock(code) {
  if (!code) return '';
  // 文字列をHTMLとして実行せず、トークンの種類に応じて色をつける。
  const pattern = /(\/\/[^\n]*|<!--[\s\S]*?-->|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|if|else|for|of|new|try|catch|throw|true|false|null|undefined|typeof|class)\b|\b\d+(?:\.\d+)?\b)/g;
  let offset = 0;
  let marked = '';
  for (const match of code.matchAll(pattern)) {
    const token = match[0];
    const type = token.startsWith('//') || token.startsWith('<!--') ? 'comment'
      : /^["'`]/.test(token) ? 'string' : /^\d/.test(token) ? 'number' : 'keyword';
    marked += escape(code.slice(offset, match.index)) + '<span class="token-' + type + '">' + escape(token) + '</span>';
    offset = match.index + token.length;
  }
  return '<pre class="code" tabindex="0"><code>' + marked + escape(code.slice(offset)) + '</code></pre>';
}

function title(heading, subtitle = '') {
  return '<header class="page-title"><h1>' + escape(heading) + '</h1>' + (subtitle ? '<p class="sub">' + escape(subtitle) + '</p>' : '') + '</header>';
}

function nav() {
  const html = Object.entries(NAV).map(([route, [label, symbol]]) =>
    '<a class="nav-link" href="#' + route + '"' + (route === view ? ' aria-current="page"' : '') + '>' + icon(symbol) + '<span>' + label + '</span></a>').join('');
  $('desktop-nav').innerHTML = html;
  $('mobile-nav').innerHTML = html;
}

function theme() {
  const isDark = state.theme === 'dark';
  document.documentElement.dataset.theme = state.theme;
  document.querySelector('meta[name="theme-color"]').content = isDark ? '#10121b' : '#f6f6fc';
  document.querySelectorAll('[data-action="theme"]').forEach(button => {
    const label = isDark ? 'ライトモードに切り替え' : 'ダークモードに切り替え';
    button.setAttribute('aria-label', label);
    button.title = label;
    button.innerHTML = icon(isDark ? 'sun' : 'moon') + '<span class="theme-label">' + (isDark ? 'ライトモード' : 'ダークモード') + '</span>';
  });
}

function historyRows(limit) {
  const entries = [...state.tests].reverse().slice(0, limit);
  if (!entries.length) return '<p class="empty">テストを終えると、ここに結果が表示されます。</p>';
  return entries.map(entry => '<div class="record-row"><div><strong>' + escape(MODES[entry.mode] ?? 'テスト') + '</strong> <span>' + escape(entry.date) + '</span></div><button type="button" class="button text" data-result="' + escape(entry.id) + '" aria-label="' + escape(entry.date) + 'の結果 ' + entry.score + '点">' + entry.score + ' / ' + entry.total + '</button></div>').join('');
}

function home(stats) {
  return title('ホーム', 'テスト・用語学習・復習から、今日の学習を始めましょう。') +
    '<div class="home-grid"><section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><div class="hero-label">' + icon('spark') + '今日のテスト</div><h2 id="hero-title">毎日10問、<br>コードを読む力を育てる</h2><p>用語・実行結果・バグ修正など、<br>5つの形式から出題します。</p><a class="button" href="#quiz">' + icon('bolt') + (quiz ? 'テストに戻る' : 'テストを始める') + '</a></div><div class="hero-art" aria-hidden="true"><span class="spark one">✦</span><span class="spark two">✧</span><span class="spark three">·</span><img src="./images/penguin.webp" alt="" width="290" height="317"></div></section>' +
    '<section class="panel progress-box"><h2>学習状況</h2><dl class="snap"><div><dt>連続学習</dt><dd>' + stats.streak + '<span>日</span></dd></div><div><dt>平均点</dt><dd>' + (stats.average === null ? '—' : stats.average.toFixed(1)) + '<span>/ 10点</span></dd></div><div><dt>学習済み用語</dt><dd>' + stats.learnedCount + '<span>/ ' + GLOSSARY.length + '</span></dd></div><div><dt>出題レベル</dt><dd>' + LEVELS[stats.level] + '</dd></div></dl></section></div>' +
    '<section class="section"><div class="section-head"><h2>学習モード</h2></div><div class="mode-grid">' +
    modeCard('quiz', 'quiz', '学習モード', '1問ずつ答え合わせと解説', 'study') +
    modeCard('quiz', 'bolt', '実力テスト', '10問のあとに点数と解説', 'exam', 'teal') +
    modeCard('glossary', 'book', '用語学習', 'コードの意味と使い方を確認', '', 'amber') +
    '</div></section><section class="section"><div class="section-head"><h2>最近の学習</h2><a class="button text" href="#analysis">すべての記録</a></div><div class="panel">' + historyRows(3) + '</div></section>';
}

function modeCard(route, symbol, label, summary, mode = '', color = '') {
  return '<a class="mode" href="#' + route + '"' + (mode ? ' data-mode="' + mode + '"' : '') + '><span class="mode-icon ' + color + '">' + icon(symbol) + '</span><h3>' + label + '</h3><p>' + summary + '</p></a>';
}

function setup(stats) {
  const modes = ['study', 'exam'].map(mode => '<label class="pick"><input name="mode" type="radio" value="' + mode + '"' + (modeChoice === mode ? ' checked' : '') + '>' + MODES[mode] + '</label>').join('');
  const types = Object.entries(TYPES).map(([type, label]) =>
    '<label class="pick"><input name="type" type="checkbox" value="' + type + '"' + (typeChoice.includes(type) ? ' checked' : '') + '>' + label + '</label>').join('');
  return title('テスト', '四択・10問・10点満点。出題内容は学習状況に合わせて変わります。') +
    '<form id="setup" class="panel"><fieldset class="setup-block"><legend>モード</legend><div class="mode-pick">' + modes +
    '</div></fieldset><fieldset class="setup-block"><legend>出題形式</legend><div class="toolbar"><button type="button" class="button text" data-action="all-types">全形式を選択</button></div><div class="type-pick">' + types +
    '</div></fieldset><p class="setup-note">現在の出題レベル ' + LEVELS[stats.level] + '。形式は複数選べます。</p><button type="submit" class="button">10問のテストを開始</button><p id="form-error" class="bad-text" role="alert" hidden></p></form>';
}

function progress(percent, label) {
  return '<div class="progress-track" role="progressbar" aria-label="' + escape(label) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(percent) + '"><span style="width:' + Math.max(0, Math.min(100, percent)) + '%"></span></div>';
}

function questionPage() {
  const question = quiz.items[quiz.index];
  const pick = quiz.picks[quiz.index];
  const immediate = quiz.mode !== 'exam';
  const graded = immediate && pick !== undefined;
  const number = quiz.index + 1;
  const total = quiz.items.length;
  const options = question.choices.map((choice, index) => {
    const status = graded ? index === question.answer ? ' correct' : index === pick ? ' wrong' : '' : '';
    return '<button type="button" class="option' + status + '" aria-pressed="' + (index === pick) + '" data-option="' + index + '"' + (graded ? ' disabled' : '') + '><span class="option-key" aria-hidden="true">' + 'ABCD'[index] + '</span><span>' + escape(choice) + '</span></button>';
  }).join('');
  let feedback = '';
  if (graded) {
    const correct = pick === question.answer;
    feedback = '<div id="feedback" tabindex="-1" class="feedback ' + (correct ? 'good' : 'wrong') + '"><strong>' + (correct ? '正解' : '不正解') +
      '</strong><p>正解　' + escape(question.choices[question.answer]) + '</p><p>' + escape(question.explanation) + '</p></div>';
  }
  const statusText = (number === total ? '結果を見る' : '次の問題');
  return '<div class="quiz">' + title(MODES[quiz.mode]) + '<div class="quiz-header"><strong>第 ' + number + ' / ' + total + ' 問</strong><span class="muted">' +
    quiz.picks.filter(value => value !== undefined).length + '問 回答済み</span></div>' + progress(quiz.picks.filter(value => value !== undefined).length / total * 100, '回答済みの割合') +
    '<section class="question-card"><span class="tag">' + escape(TYPES[question.type]) + ' · ' + LEVELS[question.level] + '</span><h2 id="question-heading" tabindex="-1">' + escape(question.prompt) +
    '</h2>' + codeBlock(question.code) + '<div class="options" aria-label="選択肢">' + options + '</div>' + feedback + '</section>' +
    '<div class="actions"><button type="button" class="button outline" data-action="quit">途中でやめる</button><button type="button" class="button" data-action="next"' + (pick === undefined ? ' disabled' : '') + '>' + statusText + '</button></div></div>';
}

function resultPage() {
  const rows = result.answers.map((answer, index) => {
    const question = byId.get(answer.id);
    return '<details class="result-item"><summary><strong class="' + (answer.correct ? 'good-text' : 'bad-text') + '">' + (answer.correct ? '正解' : '不正解') +
      '</strong>　' + (index + 1) + '. ' + escape(question?.prompt ?? '過去の問題') + '</summary><div class="details">' +
      codeBlock(question?.code) + '<p>あなたの回答　' + escape(answer.selected) + '</p><p>正解　' + escape(answer.answer) +
      '</p>' + (question ? '<p>' + escape(question.explanation) + '</p>' : '') + '</div></details>';
  }).join('');
  return '<div class="quiz">' + title('テスト結果', result.date + ' · ' + (MODES[result.mode] ?? 'テスト')) +
    '<section class="panel"><h2>' + result.score + ' / ' + result.total + ' 点</h2>' +
    progress(100 * result.score / result.total, '正答率') + '</section><section class="section"><div class="section-head"><h2>正誤と解説</h2><button class="button text" type="button" data-action="explanations">すべての解説を開く</button></div><div class="results-list">' + rows +
    '</div></section><div class="actions"><button class="button" type="button" data-action="close-result">結果を閉じる</button>' +
    (view === 'review' ? '<a class="button outline" href="#analysis">学習分析へ</a>' : '<a class="button outline" href="#review">復習へ</a>') + '</div></div>';
}

function glossaryContent() {
  const query = termSearch.trim().toLocaleLowerCase('ja');
  const entries = GLOSSARY.filter(term => (!termFilter || term.level === termFilter)
    && [term.name, term.description, term.code].some(value => value.toLocaleLowerCase('ja').includes(query)));
  if (!entries.length) return '<p class="empty">条件に合う用語がありません。</p>';
  return entries.map(term => {
    const studied = state.learned.some(item => item.topic === term.id);
    return '<details class="term" data-term="' + escape(term.id) + '"' + (openTerms.has(term.id) ? ' open' : '') + '><summary><strong>' + escape(term.name) +
      '</strong> <span class="tag">' + LEVELS[term.level] + '</span>' + (studied ? ' <span class="good-text">学習済み</span>' : '') + '</summary><div class="details"><p>' +
      escape(term.description) + '</p>' + codeBlock(term.code) + '<p>' + escape(term.exampleNote) + '</p><button type="button" class="button outline" data-learn="' +
      escape(term.id) + '"' + (studied ? ' disabled' : '') + '>' + (studied ? '学習済み' : '学習済みにする') + '</button></div></details>';
  }).join('');
}

function glossary() {
  return title('用語学習', 'JavaScriptの用語を、コード例と一緒に確認できます。') +
    '<div class="toolbar"><label for="term-search">用語を検索</label><input class="search" id="term-search" type="search" placeholder="例：配列、filter、保存" value="' +
    escape(termSearch) + '"></div><div class="toolbar">' + [0, 1, 2, 3].map(i =>
      '<button type="button" class="button ' + (i === termFilter ? '' : 'outline') + '" data-filter="' + i + '" aria-pressed="' + (i === termFilter) + '">' +
      (LEVELS[i] || 'すべて') + '</button>').join('') + '</div><div id="terms" class="glossary-list">' + glossaryContent() + '</div>';
}

function review(stats) {
  const missed = stats.missed.map(id => byId.get(id)).filter(Boolean);
  return title('復習', '最後に間違えた問題を解き直します。正解すると復習リストから外れます。') +
    '<section class="panel"><h2>復習待ち　' + missed.length + '問</h2>' +
    (missed.length ? '<p class="setup-note">1回につき最大10問。1問ずつ答え合わせできます。</p><button class="button" type="button" data-action="start-review">復習を始める</button>' :
      '<p class="empty">復習待ちの問題はありません。</p><a class="button outline" href="#quiz">テストへ</a>') + '</section>' +
    (missed.length ? '<section class="section"><h2>復習する問題</h2><div class="panel section">' + missed.map(q =>
      '<div class="record-row"><strong>' + escape(q.prompt) + '</strong><span>' + escape(termName(q.topic)) + '</span></div>').join('') + '</div></section>' : '');
}

function analysis(stats) {
  const weakest = stats.topics.filter(t => t.total >= 3 && t.accuracy < 70).sort((a, b) => a.accuracy - b.accuracy || b.total - a.total).slice(0, 5);
  const attempted = stats.topics.filter(t => t.total > 0).sort((a, b) => b.total - a.total);
  const days = stats.daily.slice(-14);
  const metric = topic => '<div class="metric"><span>' + escape(termName(topic.topic)) + '</span>' +
    progress(topic.accuracy, termName(topic.topic) + 'の正答率') + '<span>' + topic.correct + ' / ' + topic.total + '</span></div>';
  return title('学習分析', '回答と用語学習の記録は、この端末のブラウザに保存されます。') +
    '<div class="summary-grid">' + [
      ['平均点', stats.average === null ? '—' : stats.average.toFixed(1) + ' / 10'],
      ['正答率', stats.accuracy === null ? '—' : Math.round(stats.accuracy) + '%'],
      ['連続学習', stats.streak + '日'],
      ['学習済み用語', stats.learnedCount + ' / ' + GLOSSARY.length],
    ].map(([label, value]) => '<div class="panel"><span>' + label + '</span><strong>' + value + '</strong></div>').join('') + '</div>' +
    '<div class="section stat-grid"><section class="panel"><h2>分野別の正答率</h2>' +
    (attempted.length ? attempted.map(metric).join('') : '<p class="empty">テストに答えると正答率を表示します。</p>') +
    '</section><section class="panel"><h2>苦手な用語</h2><p class="setup-note">3回以上回答し、正答率が70%未満の用語です。</p>' +
    (weakest.length ? weakest.map(metric).join('') : '<p class="empty">該当する用語はありません。</p>') +
    '<a class="button text" href="#review">復習待ち ' + stats.missed.length + '問</a></section></div>' +
    '<section class="panel section"><h2>日別の学習記録</h2>' + (days.length ?
    '<p class="setup-note">直近14学習日の正答率。用語学習だけの日は棒を表示しません。</p><div class="plot" aria-hidden="true">' +
    days.map(day => '<div class="plot-item"><div class="plot-bar"><span style="height:' + (day.total ? day.correct / day.total * 100 : 0) +
      '%"></span></div><span>' + shortDate(day.date) + '</span></div>').join('') + '</div>' +
    '<div class="section">' + [...days].reverse().map(day => '<div class="record-row"><strong>' + escape(day.date) +
      '</strong><span>回答 ' + day.total + '問 · 正解 ' + day.correct + '問 · 用語 ' + day.terms + '件</span></div>').join('') + '</div>' :
    '<p class="empty">学習を始めると、日別の記録を表示します。</p>') + '</section>' +
    '<section class="panel section"><h2>テスト履歴</h2>' + historyRows(Infinity) + '</section>';
}

function render(focus = false) {
  const stats = summarize(QUESTIONS, state);
  $('breadcrumb').textContent = NAV[view][0];
  $('today').innerHTML = icon('calendar') + '<span>' + escape(new Intl.DateTimeFormat('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' }).format(new Date())) + '</span>';
  nav();
  theme();
  renderNotice();
  const pages = { home, quiz: setup, glossary, review, analysis };
  const isQuizView = view === 'quiz' || view === 'review';
  const activeQuiz = quiz && view === (quiz.mode === 'review' ? 'review' : 'quiz');
  $('app').innerHTML = result && (view === 'analysis' || isQuizView) ? resultPage() : activeQuiz ? questionPage() : pages[view](stats);
  document.title = NAV[view][0] + ' | CodeNote';
  if (focus) $('app').focus({ preventScroll: true });
}

function navigate() {
  const route = location.hash.slice(1);
  view = Object.hasOwn(NAV, route) ? route : 'home';
  result = view === 'analysis' ? historyResult : null;
  historyResult = null;
  render(true);
  scrollTo(0, 0);
}

function start(mode, types) {
  const items = buildQuiz(QUESTIONS, state, { types, review: mode === 'review' });
  if (!items.length) return;
  quiz = { mode, items, index: 0, picks: [] };
  result = null;
  render();
  $('question-heading')?.focus();
  scrollTo(0, 0);
}

document.addEventListener('submit', event => {
  if (event.target.id !== 'setup') return;
  event.preventDefault();
  const form = new FormData(event.target);
  modeChoice = form.get('mode');
  typeChoice = form.getAll('type');
  if (!typeChoice.length) {
    $('form-error').textContent = '出題形式をひとつ以上選んでください。';
    $('form-error').hidden = false;
    return;
  }
  if (quiz && !confirm('進行中の復習を終了して、新しいテストを始めますか？')) return;
  start(modeChoice, typeChoice);
});

document.addEventListener('change', event => {
  if (!event.target.closest('#setup')) return;
  const form = new FormData(event.target.form);
  modeChoice = form.get('mode');
  typeChoice = form.getAll('type');
  if (typeChoice.length) $('form-error').hidden = true;
});

document.addEventListener('input', event => {
  if (event.target.id !== 'term-search') return;
  termSearch = event.target.value;
  $('terms').innerHTML = glossaryContent();
});

document.addEventListener('toggle', event => {
  if (event.target.isConnected && event.target.classList?.contains('result-item')) {
    const trigger = document.querySelector('[data-action="explanations"]');
    if (trigger) trigger.textContent = document.querySelector('.result-item:not([open])')
      ? 'すべての解説を開く' : 'すべての解説を閉じる';
  }
  const id = event.target.dataset?.term;
  if (!id || !event.target.isConnected) return;
  if (event.target.open) openTerms.add(id);
  else openTerms.delete(id);
}, true);

document.addEventListener('click', event => {
  const trigger = event.target.closest('button, a[data-mode]');
  if (!trigger || trigger.disabled) return;
  const { action, mode, option, filter, learn } = trigger.dataset;
  if (mode) {
    modeChoice = mode;
    if (view === 'quiz') render(true);
  }
  if (trigger.dataset.result) {
    const selected = state.tests.find(item => item.id === trigger.dataset.result) ?? null;
    if (view === 'home') {
      // 履歴を開く場合は、ブラウザの戻る操作でホームに戻れる。
      historyResult = selected;
      location.hash = 'analysis';
    } else {
      result = selected;
      render(true);
      scrollTo(0, 0);
    }
  }
  if (filter !== undefined) {
    termFilter = Number(filter);
    render();
    document.querySelector('[data-filter="' + termFilter + '"]')?.focus();
  }
  if (learn && terms.has(learn)) {
    state = markLearned(state, learn);
    openTerms.add(learn);
    save();
    $('terms').innerHTML = glossaryContent();
    document.querySelector('[data-term="' + learn + '"] summary')?.focus({ preventScroll: true });
  }
  if (option !== undefined && quiz) {
    quiz.picks[quiz.index] = Number(option);
    render();
    if (quiz.mode === 'exam') document.querySelector('[data-option="' + option + '"]')?.focus({ preventScroll: true });
    else $('feedback')?.focus();
  }
  if (action === 'theme') {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    save();
    theme();
  }
  if (action === 'all-types') {
    document.querySelectorAll('#setup input[name="type"]').forEach(input => { input.checked = true; });
    typeChoice = Object.keys(TYPES);
    $('form-error').hidden = true;
  }
  if (action === 'start-review') {
    if (quiz && !confirm('進行中のテストを終了して、復習を始めますか？')) return;
    start('review');
  }
  if (action === 'quit' && confirm('今回の回答を保存せずに終了しますか？')) {
    quiz = null;
    render(true);
    scrollTo(0, 0);
  }
  if (action === 'close-result') {
    result = null;
    render(true);
    scrollTo(0, 0);
  }
  if (action === 'explanations') {
    const details = [...document.querySelectorAll('.result-item')];
    const shouldOpen = details.some(item => !item.open);
    details.forEach(item => { item.open = shouldOpen; });
    trigger.textContent = shouldOpen ? 'すべての解説を閉じる' : 'すべての解説を開く';
  }
  if (action === 'next' && quiz) {
    if (quiz.index + 1 < quiz.items.length) {
      quiz.index++;
      render();
      $('question-heading')?.focus({ preventScroll: true });
    } else {
      result = makeResult(quiz.items, quiz.picks, quiz.mode);
      state.tests.push(result);
      save();
      quiz = null;
      render(true);
    }
    scrollTo(0, 0);
  }
});

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  $('app').focus();
});
window.addEventListener('hashchange', navigate);
navigate();
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('オフライン機能を準備できませんでした。', error));
}
