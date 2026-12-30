import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { checkPortal } from './check-portal.mjs';
import { checkAtticRedesign } from './check-attic-redesign.mjs';

const require = createRequire(new URL('../web-apps/hwaro-samjung/package.json', import.meta.url));
const { chromium, expect } = require('@playwright/test');
const [site, revision] = process.argv.slice(2);
assert(site?.endsWith('/AI-Web-Lab/'), 'Pass the AI-Web-Lab URL with its trailing slash.');
const url = (path, root = site) => new URL(path, root).href;
const assets = new Set(['script', 'stylesheet', 'font', 'image']);
const viewports = [{ width: 1440, height: 960 }, { width: 390, height: 844 }];
const prefix = new URL(site);
const originalOrigin = process.env.PAGES_ORIGINAL_ORIGIN;

function report(message, level = 'notice') {
  console.log(message);
  if (process.env.GITHUB_ACTIONS) {
    const headline = message.split('\n', 1)[0].replaceAll('%', '%25');
    console.log(`::${level}::${headline}`);
  }
}

const apps = [
  { folder: 'Inner-Universe', label: '내면의 우주', routes: ['#/gallery', '#/passport', '#/collection', '#/settings', '#/work/worlds'] },
  { folder: 'business-toolbox', label: '사장님 계산기', routes: [
    '#home', '#sales', '#records', '#tasks', '#break', '#goal', '#monthly', '#cashflow',
    '#costs', '#products', '#materials', '#stock', '#labor', '#workforce', '#channels',
    '#pricing', '#simulation', '#sensitivity', '#diagnosis', '#improve', '#investment',
    '#loans', '#utilities', '#guides', '#reports', '#data', '#settings',
  ] },
  { folder: 'hwaro-samjung', label: '화로삼중', routes: [
    'greeting/', 'brand/', 'signature/', 'menu/', 'store/', 'reservation/',
  ] },
  { folder: 'Frontier', label: 'FRONTIER', routes: [
    'about/', 'notice/', 'schedule/', 'archive/', 'gallery/', 'rules/',
    'members/', 'board/', 'finance/', 'admin/',
  ] },
  { folder: 'EnglishTown', label: 'Evergreen English Village', routes: [
    '#/village', '#/programs', '#/events', '#/gazette', '#/gallery', '#/about',
    '#/visit', '#/daily', '#/treasure', '#/place/cafe',
  ] },
  { folder: 'My-Universe-Picture', label: '비 오는 다락방', routes: [
    '#/owner', '#/board', '#/board/gallery', '#/journal', '#/night-sky', '#/settings', '#/missing-page',
  ] },
];

async function checkDocument(page, target, width) {
  const response = await page.goto(target);
  if (response) assert.equal(response.status(), 200, target);
  await expect(page.locator('h1').first()).toBeVisible();
  await page.locator('img[src]').evaluateAll(images => {
    for (const image of images) image.loading = 'eager';
  });
  await expect.poll(() => page.locator('img[src]').evaluateAll(images =>
    images.filter(image => !image.complete || image.naturalWidth === 0)
      .map(image => image.getAttribute('src')),
  ), { message: `Images at ${target}` }).toEqual([]);
  await page.evaluate(() => document.fonts.ready);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= width,
    `Horizontal overflow at ${width}px: ${target}`);
}

async function preferences(page, from) {
  await page.goto(url('business-toolbox/', from));
  await page.getByRole('button', { name: '다크 모드', exact: true }).click();
  await page.goto(url('business-toolbox/'));
  await expect(page.getByRole('button', { name: '라이트 모드', exact: true })).toBeVisible();
  await page.getByRole('link', { name: '샘플 가게 체험', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: '경영 대시보드', exact: true })).toBeVisible();

  await page.goto(url('hwaro-samjung/menu/', from));
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await page.goto(url('hwaro-samjung/menu/'));
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('searchbox', { name: 'Search menu' }).fill('aged pork');
  await expect(page.locator('.menu-row').first()).toBeVisible();

  await page.goto(url('Frontier/members/', from));
  await page.getByRole('button', { name: 'MEMBER', exact: true }).click();
  await page.goto(url('Frontier/schedule/?id=coast'));
  await expect(page.getByRole('button', { name: '참석 신청', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: '참석 신청', exact: true })).toBeVisible();

  await page.goto(url('EnglishTown/', from));
  await page.getByRole('button', { name: 'Switch to English' }).click();
  await page.goto(url('EnglishTown/'));
  await page.getByRole('link', { name: 'Enter the Village' }).click();
  await expect(page.locator('.map').getByRole('link', { name: 'Maple Café' })).toBeVisible();

  await page.goto(url('My-Universe-Picture/', from));
  await page.getByText('다락방 설정', { exact: true }).click();
  await page.getByLabel('스킨').selectOption('amber');
  await page.goto(url('My-Universe-Picture/'));
  await expect(page.locator('.site')).toHaveAttribute('data-skin', 'amber');
}

const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE });

async function independentPage(options, problems) {
  const page = await browser.newPage({
    ...options,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  await page.context().route(/^https?:\/\//, route => {
    const target = new URL(route.request().url());
    if (target.origin === prefix.origin && target.pathname.startsWith(prefix.pathname)) {
      return route.continue();
    }
    problems.add(`Blocked request outside the integrated site: ${target.href}`);
    return route.abort('blockedbyclient');
  });
  return page;
}

try {
  await checkPortal(browser, site);
  await checkAtticRedesign(browser, site);
  for (const viewport of viewports) {
    const problems = new Set();
    const page = await independentPage({ viewport }, problems);
    page.on('pageerror', error => problems.add(error.message));
    page.on('console', entry => {
      if (entry.type() === 'error') problems.add(entry.text());
    });
    page.on('requestfailed', request => {
      const error = request.failure()?.errorText;
      if (error !== 'net::ERR_ABORTED') problems.add(`${error}: ${request.url()}`);
    });
    page.on('response', response => {
      const target = new URL(response.url());
      if (target.origin === prefix.origin && response.status() >= 400) {
        problems.add(`${response.status()} ${target.href}`);
      }
      if (target.origin === prefix.origin && assets.has(response.request().resourceType())
          && !target.pathname.startsWith(prefix.pathname)) {
        problems.add(`Asset outside the deployment path: ${target.href}`);
      }
    });
    if (revision) {
      const build = await page.request.get(url('version.json'));
      assert(build.ok(), 'The deployed build marker is unavailable.');
      assert.equal((await build.json()).revision, revision);
    }

    for (const path of ['', 'research/', 'experiments/', 'prototypes/', 'archive/', 'about/', 'settings/', '404.html', 'web-apps/']) {
      await checkDocument(page, url(path), viewport.width);
    }
    const missing = await page.request.get(url('missing-ai-web-lab-page/'));
    assert.equal(missing.status(), 404);
    assert.match(await missing.text(), /페이지를 찾을 수 없습니다/);
    await page.getByRole('link', { name: 'AI-Web-Lab 연구소 홈', exact: true }).click();
    await expect(page).toHaveURL(site);
    // Before CSS loads, the mobile toggle can briefly appear at desktop widths.
    await page.waitForLoadState('load');
    const menu = page.getByRole('button', { name: '메뉴 열기' });
    if (await menu.isVisible()) await menu.click();
    await page.locator('#primary-nav').getByRole('link', { name: '도시 탐험', exact: true }).click();
    await expect(page).toHaveURL(url('web-apps/'));

    await page.goto(site);
    await page.locator('.metro-lines a[href="Inner-Universe/"]').click();
    await expect(page.getByRole('heading', {name:'내면의 우주'})).toBeVisible();
    await page.getByRole('link', {name:'도시로 돌아가기'}).click();
    await expect(page.locator('.city-map')).toBeVisible();
    await page.getByRole('button', {name:'밤의 천문관 선택'}).click();
    await page.locator('.map-detail a').click();
    await expect(page).toHaveURL(url('Inner-Universe/'));
    await page.getByRole('link', {name:'천문관 열기'}).click();
    await page.getByRole('link', {name:'도시로 돌아가기'}).click();
    await expect(page.locator('.city-map')).toBeVisible();
    await page.locator('[data-mode=list]').click();

    for (const { folder, label, routes } of apps) {
      const app = url(`${folder}/`);
      await page.getByRole('link', { name: label, exact: true }).click();
      await expect(page).toHaveURL(app);
      await page.goBack();
      await expect(page).toHaveURL(url('web-apps/'));
      await checkDocument(page, app, viewport.width);
      for (const route of routes) {
        await checkDocument(page, url(route, app), viewport.width);
      }
      if (folder === 'hwaro-samjung') {
        await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
          'href', 'https://munwonwe.github.io/AI-Web-Lab/hwaro-samjung/reservation/',
        );
      }
      if (folder === 'Frontier') {
        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
          'content', 'https://munwonwe.github.io/AI-Web-Lab/Frontier/images/share.webp',
        );
      }
      await page.reload();
      await expect(page.locator('h1').first()).toBeVisible();
      console.log(`PASS ${viewport.width}px ${app} (${routes.length + 1} routes, including reload)`);
      await page.goto(url('web-apps/'));
    }
    assert.deepEqual([...problems], []);
    await page.close();
    report(`PASS portal and ${apps.length} app entry points, deep links and reload at ${viewport.width}px`);
  }

  const problems = new Set();
  const page = await independentPage({}, problems);
  await preferences(page, site);
  assert.deepEqual([...problems], []);
  await page.close();
  report('PASS storage isolation and reload with synthetic preferences');
  if (prefix.protocol === 'http:') {
    for (const width of [1440,360]) {
      const sample=await browser.newPage({viewport:{width,height:800},reducedMotion:'reduce'});
      await sample.goto(url('business-toolbox/'));
      await expect(sample.locator('.ledger')).toContainText('가상 예시');
      await expect(sample.locator('.ledger')).toContainText('8,333,334원');
      await sample.getByRole('link',{name:'계산기 바로 사용하기'}).click();
      const monthly=sample.getByLabel('월 총판매액',{exact:true});
      await monthly.fill('-1');
      await expect(monthly).toHaveAttribute('aria-invalid','true');
      await monthly.fill('12000000');
      await monthly.blur();
      await sample.reload();
      await expect(monthly).toHaveValue('12,000,000');
      await sample.goto(url('business-toolbox/#welcome'));
      await expect(sample.locator('.ledger')).toContainText('12,000,000원');
      await sample.close();
      report('PASS Business Toolbox monthly sales, invalid input and persistence at '+width);
    }
  }

  if (originalOrigin) {
    const original = new URL('/', originalOrigin).href;
    for (const viewport of viewports) {
      const comparison = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      for (const { folder } of apps.filter(app => app.folder !== 'Inner-Universe')) {
        try {
          await checkDocument(comparison, url(`${folder}/`, original), viewport.width);
          const previousHeading = await comparison.locator('h1').first().innerText();
          await checkDocument(comparison, url(`${folder}/`), viewport.width);
          assert.equal(await comparison.locator('h1').first().innerText(), previousHeading);
          console.log(`PASS original entry comparison ${viewport.width}px ${folder}`);
        } catch (error) {
          report(`LIMITED original entry comparison ${viewport.width}px ${folder}: ${error.message}`, 'warning');
        }
      }
      await comparison.close();
    }
    const migration = await browser.newPage({ reducedMotion: 'reduce' });
    try {
      await preferences(migration, original);
      report('PASS original → integrated browser state for five projects');
    } catch (error) {
      report(`LIMITED original → integrated browser state: ${error.message}`, 'warning');
    } finally {
      await migration.close();
    }
  }
} finally {
  await browser.close();
}
