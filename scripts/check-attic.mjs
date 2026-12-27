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
  console.log('PASS live Worker CORS preflight for the Pages origin');
} catch (error) {
  console.error(`FAIL live Worker CORS preflight: ${error.message}`);
  failures++;
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const widget = page.waitForResponse(response => response.url().startsWith(turnstile));
  await page.goto(new URL('My-Universe-Picture/#/chat', site).href);
  assert.ok((await widget).ok(), 'Turnstile script request failed');
  await expect(page.locator('iframe[src^="https://challenges.cloudflare.com/"]')).toBeVisible({
    timeout: 15000,
  });
  console.log('PASS live Turnstile script and widget');
  if (mode === '--answer') {
    try {
      await expect(page.getByText('보안 인증 완료', { exact: true })).toBeVisible({ timeout: 20000 });
    } catch {
      throw new Error('The real browser challenge did not complete. A Worker answer was unverified.');
    }
    const question = page.getByPlaceholder('질문을 입력하세요.');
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
    await expect(send).toBeDisabled();
    console.log('PASS live Turnstile token and Worker answer on the integrated site');
  } else {
    console.log('UNRUN live question and answer');
  }
} catch (error) {
  console.error(`FAIL live Attic AI: ${error.message}`);
  failures++;
} finally {
  await browser.close();
}
process.exitCode = failures ? 1 : 0;
