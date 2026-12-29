import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(new URL('../web-apps/hwaro-samjung/package.json', import.meta.url));
const { chromium, expect } = require('@playwright/test');
const [site, mode] = process.argv.slice(2);
const origin = new URL(site).origin;
assert.equal(origin, 'https://munwonwe.github.io');
const worker = 'https://attic-ai.munwonwe.workers.dev/chat';
const turnstile = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
let failures = 0;

function report(message, level = 'notice') {
  console.log(message);
  if (process.env.GITHUB_ACTIONS) {
    const headline = message.split('\n', 1)[0].replaceAll('%', '%25');
    console.log(`::${level}::${headline}`);
  }
}

try {
  const response = await fetch(worker, {
    method: 'OPTIONS',
    headers: {
      Origin: origin,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    },
    signal: AbortSignal.timeout(15000),
  });
  assert.ok(response.ok, `Worker preflight returned ${response.status}`);
  assert.equal(response.headers.get('access-control-allow-origin'), origin);
  assert.match(response.headers.get('access-control-allow-methods') ?? '', /\bPOST\b/i);
  assert.match(response.headers.get('access-control-allow-headers') ?? '', /\bcontent-type\b/i);
  report('PASS live Worker CORS preflight for the Pages origin');
} catch (error) {
  report(`FAIL live Worker CORS preflight: ${error.message}`, 'error');
  failures++;
}

const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE });
try {
  const page = await browser.newPage();
  const challengeStatuses = new Set();
  page.on('response', response => {
    if (new URL(response.url()).hostname === 'challenges.cloudflare.com'
        && response.request().resourceType() === 'document') {
      challengeStatuses.add(response.status());
    }
  });
  const [script] = await Promise.all([
    page.waitForResponse(response => {
      let request = response.request();
      while (request.redirectedFrom()) request = request.redirectedFrom();
      const status = response.status();
      return request.url().startsWith(turnstile)
        && (status < 300 || status === 304 || status >= 400);
    }),
    page.goto(new URL('My-Universe-Picture/#/chat', site).href),
  ]);
  assert.ok(script.ok() || script.status() === 304,
    `Turnstile script returned HTTP ${script.status()}`);
  report(`PASS live Turnstile script HTTP ${script.status()}`);
  const verification = page.locator('.chat-verification');
  await expect(verification).toBeVisible();
  const alert = verification.getByRole('alert');
  const ready = verification.getByText('보안 인증 완료', { exact: true });
  const hasChallengeFrame = () => page.frames().some(frame =>
    frame.url().startsWith('https://challenges.cloudflare.com/'),
  );
  try {
    await expect.poll(async () =>
      hasChallengeFrame() || await ready.isVisible() || await alert.isVisible(),
    { timeout: 15000 }).toBe(true);
  } catch {
    const statuses = [...challengeStatuses].join(', ') || 'none';
    const state = (await verification.innerText()).trim() || 'waiting';
    throw new Error(`Turnstile widget not observed; page state: ${state}; challenge HTTP: ${statuses}`);
  }
  if (await alert.isVisible()) {
    throw new Error(`Turnstile widget reported: ${(await alert.innerText()).replace(/\s+/g, ' ')}`);
  }
  report('PASS live Turnstile widget initialized');
  if (mode === '--answer') {
    try {
      await expect(ready).toBeVisible({ timeout: 20000 });
    } catch {
      const code = await alert.locator('code').textContent({
        timeout: 1000,
      }).catch(() => null);
      throw new Error(code
        ? `The real browser challenge returned ${code}. A Worker answer was unverified.`
        : 'The real browser challenge did not complete. A Worker answer was unverified.');
    }
    const question = page.getByRole('textbox', { name: '질문', exact: true });
    await question.fill('안녕하세요. 이 다락방을 한 문장으로 소개해 주세요.');
    const send = page.getByRole('button', { name: '전송', exact: true });
    const answer = page.waitForResponse(response =>
      response.url() === worker && response.request().method() === 'POST',
    { timeout: 55000 });
    await send.click();
    const response = await answer;
    assert.ok(response.ok(), `Worker answered with HTTP ${response.status()}`);
    const { answer: text } = await response.json();
    assert.ok(typeof text === 'string' && text.trim(), 'The response did not contain an answer.');
    await expect(page.locator('.chat-answer-heading')).toBeVisible();
    await expect(question).toHaveValue('');
    await expect(page.locator('.chat-form [type="submit"]')).toBeDisabled();
    report('PASS live Turnstile token and Worker answer on the integrated site');
  } else {
    report('UNRUN live question and answer');
  }
} catch (error) {
  report(`FAIL live Attic AI: ${error.message}`, 'error');
  failures++;
} finally {
  await browser.close();
}
process.exitCode = failures ? 1 : 0;
