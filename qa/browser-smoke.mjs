import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { QUESTIONS } from '../data/questions.js';

// 実行例 (別途 Playwright と Chromium を用意)
// CHROMIUM_PATH=/usr/bin/chromium node qa/browser-smoke.mjs /tmp/codenote-qa
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.CODENOTE_PLAYWRIGHT ?? 'playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const screenshotDir = process.argv[2];

const mimeTypes = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp',
};

const server = http.createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (pathname === '/CodeNote/_qa_fixture.html') {
    response.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html><html lang="ja"><title>CodeNote QA</title><body></body></html>');
    return;
  }
  if (!pathname.startsWith('/CodeNote/')) {
    response.writeHead(404).end();
    return;
  }

  const filename = path.resolve(root, pathname.slice('/CodeNote/'.length) || 'index.html');
  if (!filename.startsWith(root)) {
    response.writeHead(404).end();
    return;
  }

  try {
    const data = await readFile(filename);
    response.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filename)] ?? 'application/octet-stream' }).end(data);
  } catch {
    response.writeHead(404).end();
  }
});

async function navigate(page, nav, target, heading) {
  await page.locator(nav).locator(`a[href="#${target}"]`).click();
  await page.getByRole('heading', { level: 1, name: heading, exact: true }).waitFor();
}

async function fitsViewport(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
    'コンテンツが画面の幅を超えています');
}

async function screen(page, filename) {
  if (screenshotDir) await page.screenshot({ path: path.join(screenshotDir, filename + '.png'), fullPage: true });
}

async function answerQuiz(page, { count, misses = 0, hideFeedback = false }) {
  const ids = [];
  for (let index = 0; index < count; index++) {
    await fitsViewport(page);
    assert.match(await page.locator('.quiz-header').textContent(), new RegExp(`第 ${index + 1} / ${count} 問`));
    const shown = await page.locator('.question-card').evaluate(card => ({
      title: card.querySelector('h2').textContent,
      code: card.querySelector('pre code')?.textContent ?? '',
      choices: [...card.querySelectorAll('[data-option]')].map(button => button.lastElementChild.textContent),
    }));
    const question = QUESTIONS.find(item => item.prompt === shown.title && item.code === shown.code
      && item.choices.every(choice => shown.choices.includes(choice)));
    assert.ok(question, shown.title);
    ids.push(question.id);
    const choice = shown.choices.indexOf(question.choices[question.answer]);
    assert.notEqual(choice, -1);
    assert.equal(await page.locator('[data-action=next]').isDisabled(), true);
    const wrong = index < misses;
    await page.locator(`[data-option="${wrong ? (choice + 1) % 4 : choice}"]`).click();
    if (hideFeedback) {
      assert.equal(await page.locator('#feedback').count(), 0);
      assert.equal(await page.locator('.option.correct, .option.wrong').count(), 0);
    } else {
      const result = await page.locator('#feedback strong').textContent();
      assert.equal(result, wrong ? '不正解' : '正解');
      assert.equal(await page.locator('.option.correct').count(), 1);
      assert.equal(await page.locator('.option.wrong').count(), Number(wrong));
    }
    const progress = page.getByRole('progressbar', { name: '回答済みの割合' });
    assert.equal(Number(await progress.getAttribute('aria-valuenow')), Math.round(100 * (index + 1) / count));
    await page.locator('[data-action=next]').click();
  }
  assert.equal(ids.length, new Set(ids).size);
  await page.getByRole('heading', { name: `${count - misses} / ${count} 点`, exact: true }).waitFor();
  assert.equal(await page.locator('.result-item').count(), count);
  const explanations = page.locator('[data-action=explanations]');
  await explanations.click();
  assert.equal(await page.locator('.result-item[open]').count(), count);
  await explanations.click();
  assert.equal(await page.locator('.result-item[open]').count(), 0);
  await page.locator('.result-item summary').first().click();
  await page.locator('.result-item[open] > .details').waitFor();
  await fitsViewport(page);
  return ids;
}

async function smokeTest(browser, origin) {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  });
  const problems = [];

  function observe(context) {
    context.on('page', page => page.on('pageerror', error => problems.push(error.message)));
    context.on('request', request => {
      if (new URL(request.url()).origin !== origin) problems.push('外部への通信 ' + request.url());
    });
    context.on('response', response => {
      if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
    });
  }
  observe(desktop);
  observe(mobile);

  const start = origin + '/CodeNote/';
  const pc = await desktop.newPage();
  await pc.goto(start);
  await pc.getByRole('heading', { name: 'ホーム', exact: true }).waitFor();
  assert.equal(await pc.locator('#desktop-nav').isVisible(), true);
  assert.equal(await pc.locator('#mobile-nav').isVisible(), false);
  assert.ok(await pc.locator('.hero-art img').evaluate(image => image.complete && image.naturalWidth));
  await fitsViewport(pc);
  await screen(pc, 'desktop-home');

  await pc.locator('a[data-mode=study]').click();
  const submit = pc.getByRole('button', { name: '10問のテストを開始' });
  for (const input of await pc.locator('input[name=type]').all()) await input.uncheck();
  await submit.click();
  await pc.getByRole('alert').waitFor();
  await pc.getByRole('button', { name: '全形式を選択' }).click();
  assert.equal(await pc.locator('input[name=type]:checked').count(), 5);
  await submit.click();
  const ids = await answerQuiz(pc, { count: 10, misses: 2 });
  const types = ids.map(id => QUESTIONS.find(item => item.id === id).type);
  assert.deepEqual(['A', 'B', 'C', 'D', 'E'].map(type => types.filter(value => value === type).length), [2, 2, 2, 2, 2]);
  await pc.getByRole('link', { name: '復習へ' }).click();
  await pc.getByRole('heading', { name: /復習待ち\s+2問/ }).waitFor();
  await pc.getByRole('button', { name: '復習を始める' }).click();
  const reviewIds = await answerQuiz(pc, { count: 2 });
  assert.deepEqual(new Set(reviewIds), new Set(ids.slice(0, 2)));
  await pc.getByRole('button', { name: '結果を閉じる' }).click();
  await pc.getByText('復習待ちの問題はありません。', { exact: true }).waitFor();

  await navigate(pc, '#desktop-nav', 'analysis', '学習分析');
  assert.equal(await pc.locator('[data-result]').count(), 2);
  await pc.getByText('8.0 / 10', { exact: true }).waitFor();
  await pc.locator('[data-result]').last().click();
  await pc.getByRole('heading', { name: '8 / 10 点', exact: true }).waitFor();
  await pc.getByRole('button', { name: '結果を閉じる' }).click();
  await pc.reload();
  assert.equal(await pc.locator('[data-result]').count(), 2);
  console.log('PC: 学習モード・正誤・採点・復習・過去結果・再読み込み');

  const phone = await mobile.newPage();
  await phone.goto(start);
  await phone.getByRole('heading', { name: 'ホーム', exact: true }).waitFor();
  assert.equal(await phone.locator('#mobile-nav').isVisible(), true);
  assert.equal(await phone.locator('#desktop-nav').isVisible(), false);
  await fitsViewport(phone);
  await screen(phone, 'mobile-home');

  await phone.locator('a[data-mode=exam]').tap();
  await phone.getByRole('heading', { name: 'テスト', exact: true }).waitFor();
  assert.equal(await phone.locator('input[name=mode][value=exam]').isChecked(), true);
  for (const input of await phone.locator('input[name=type]:not([value=B])').all()) await input.uncheck();
  await phone.getByRole('button', { name: '10問のテストを開始' }).click();
  await screen(phone, 'mobile-quiz');
  const examIds = await answerQuiz(phone, { count: 10, misses: 1, hideFeedback: true });
  assert.ok(examIds.every(id => QUESTIONS.find(item => item.id === id).type === 'B'));
  await phone.getByRole('button', { name: '結果を閉じる' }).click();
  await phone.getByRole('button', { name: '10問のテストを開始' }).click();
  phone.once('dialog', dialog => dialog.dismiss());
  await phone.getByRole('button', { name: '途中でやめる' }).click();
  await phone.locator('.question-card').waitFor();
  phone.once('dialog', dialog => dialog.accept());
  await phone.getByRole('button', { name: '途中でやめる' }).click();
  await phone.locator('#setup').waitFor();

  await navigate(phone, '#mobile-nav', 'glossary', '用語学習');
  await phone.getByRole('button', { name: '中級', exact: true }).click();
  await phone.getByRole('searchbox', { name: '用語を検索' }).fill('存在しない用語');
  await phone.getByText('条件に合う用語がありません。').waitFor();
  await phone.getByRole('searchbox').fill('filter()');
  const filterTerm = phone.locator('[data-term=filter]');
  await filterTerm.locator('summary').click();
  await filterTerm.getByRole('button', { name: '学習済みにする' }).click();
  await filterTerm.getByRole('button', { name: '学習済み', exact: true }).waitFor();
  await fitsViewport(phone);

  await phone.getByRole('button', { name: 'ライトモードに切り替え' }).click();
  assert.equal(await phone.locator('html').getAttribute('data-theme'), 'light');
  await navigate(phone, '#mobile-nav', 'analysis', '学習分析');
  await phone.getByText('9.0 / 10', { exact: true }).waitFor();
  await phone.getByText(/用語 1件/).waitFor();
  await fitsViewport(phone);
  await screen(phone, 'mobile-analysis');
  console.log('スマホ: 実力テスト・出題形式・中止確認・用語検索・分析・テーマ');

  await phone.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await mobile.setOffline(true);
  await phone.reload();
  await phone.getByText('9.0 / 10', { exact: true }).waitFor();
  assert.equal(await phone.locator('html').getAttribute('data-theme'), 'light');
  await navigate(phone, '#mobile-nav', 'glossary', '用語学習');
  await phone.locator('[data-term=filter] summary').getByText('学習済み').waitFor();
  await navigate(phone, '#mobile-nav', 'quiz', 'テスト');
  await phone.getByRole('button', { name: '10問のテストを開始' }).click();
  await phone.getByRole('heading', { name: '学習モード', exact: true }).waitFor();
  await phone.locator('[data-option="0"]').click();
  await phone.locator('#feedback').waitFor();
  await phone.setViewportSize({ width: 320, height: 640 });
  await fitsViewport(phone);
  await navigate(phone, '#mobile-nav', 'home', 'ホーム');
  await fitsViewport(phone);
  await mobile.setOffline(false);
  console.log('オフライン: GitHub Pagesと同様のサブパスで再読み込み、保存状態と出題を確認');

  assert.deepEqual(problems, []);
  await desktop.close();
  await mobile.close();
}

async function checkBrowserExamples(browser, origin) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto(origin + '/CodeNote/_qa_fixture.html');
    await context.setOffline(true);
    const samples = QUESTIONS.filter(question => question.level === 3 && question.type === 'B');
    for (const question of samples) {
      // 収録済みの実行結果問題だけを、アプリとは別の空のテスト画面で実行する。
      const output = await page.evaluate(code => {
        const logged = [];
        localStorage.clear();
        document.body.replaceChildren();
        try {
          new Function('console', code)({ log: (...parts) => logged.push(parts.map(String).join(' ')) });
        } catch (error) {
          logged.push(error.name);
        }
        return logged.join('\n');
      }, question.code);
      assert.equal(output, question.choices[question.answer], question.id);
    }
    console.log(`応用の実行結果: DOM・localStorageを含む収録例${samples.length}問をChromiumで照合`);
  } finally {
    await context.close();
  }
}

server.listen(0, '127.0.0.1');
await new Promise((resolve, reject) => {
  server.once('listening', resolve);
  server.once('error', reject);
});

let browser;
try {
  if (screenshotDir) await mkdir(screenshotDir, { recursive: true });
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'],
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  await smokeTest(browser, origin);
  await checkBrowserExamples(browser, origin);
} finally {
  await browser?.close();
  server.close();
}
