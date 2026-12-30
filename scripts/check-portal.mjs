import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { themes, themeForTime, STORAGE_KEY } from '../portal/js/settings.mjs';

const require = createRequire(new URL('../web-apps/hwaro-samjung/package.json', import.meta.url));
const { chromium, expect } = require('@playwright/test');
const viewports = [{width:1920,height:1080},{width:1440,height:900},{width:1280,height:720},{width:768,height:1024},{width:390,height:844},{width:360,height:800}];
const folders = ['business-toolbox','hwaro-samjung','Frontier','EnglishTown','My-Universe-Picture','Inner-Universe'];
const screenshotDir = process.env.DREAMSCAPE_SCREENSHOTS;
const themeName = id => themes.find(theme => theme.id === id).name;

async function verifyResources(page) {
  await page.locator('img[src]').evaluateAll(images => images.forEach(img=>img.loading='eager'));
  await expect.poll(() => page.locator('img[src]').evaluateAll(images => images.filter(img=>!img.complete || !img.naturalWidth).map(img=>img.src))).toEqual([]);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),'Horizontal overflow');
}

async function screenshot(page,name,fullPage=false) {
  if(screenshotDir) {
    await mkdir(screenshotDir,{recursive:true});
    await page.screenshot({path:join(screenshotDir,name+'.png'),animations:'disabled',fullPage});
  }
}

export async function checkPortal(browser, site) {
  for(const viewport of viewports) {
    const context = await browser.newContext({
      viewport,reducedMotion:'no-preference',
      isMobile:viewport.width<=390,hasTouch:viewport.width<=390
    });
    const page = await context.newPage();
    if (viewport.width === 1440) {
      await page.addInitScript(() => {
        const OriginalContext = window.AudioContext;
        window.AudioContext = class extends OriginalContext {
          constructor(...args) {
            super(...args);
            window.dreamscapeAudioTest = { context: this, master: null, analyser: null };
          }
          createGain() {
            const gain = super.createGain();
            const probe = window.dreamscapeAudioTest;
            if (!probe.master) {
              probe.master = gain;
              probe.analyser = this.createAnalyser();
              gain.connect(probe.analyser);
            }
            return gain;
          }
        };
      });
    }
    const problems = [];
    page.on('pageerror',error=>problems.push(error.message));
    page.on('console',message=>{if(message.type()==='error')problems.push(message.text());});
    page.on('response',response=>{if(response.status()>=400)problems.push(response.status()+' '+response.url());});
    page.on('requestfailed',request=>{if(request.failure()?.errorText!=='net::ERR_ABORTED')problems.push(request.url()+' '+request.failure()?.errorText);});
    await page.goto(site);
    await expect(page.getByRole('heading',{name:'AI-Web-Lab'})).toBeVisible();
    await expect(page.locator('.scene-image.active')).toHaveAttribute('src',/rain\.webp/);
    await verifyResources(page);
    await screenshot(page,'dreamscape-'+viewport.width+'x'+viewport.height);
    const performance = await page.evaluate(async () => {
      const navigation = performance.getEntriesByType('navigation')[0];
      const resources = performance.getEntriesByType('resource');
      let last = performance.now();
      const samples = [];
      for(let i=0;i<45;i++) await new Promise(resolve=>requestAnimationFrame(now=>{samples.push(now-last);last=now;resolve();}));
      return { domContentLoadedMs:Math.round(navigation.domContentLoadedEventEnd),loadMs:Math.round(navigation.loadEventEnd),resources:resources.length,transferredKB:Math.round(resources.reduce((sum,r)=>sum+r.transferSize,0)/1024),meanFrameMs:Math.round(samples.reduce((sum,n)=>sum+n,0)/samples.length*10)/10 };
    });
    console.log('PERF',viewport.width+'x'+viewport.height,JSON.stringify(performance));

    if(viewport.width===390) {
      const menu=page.locator('.mobile-toggle');
      await menu.click();await expect(menu).toHaveAttribute('aria-expanded','true');
      await expect(menu).toHaveAccessibleName('메뉴 닫기');
      await page.keyboard.press('Escape');await expect(menu).toHaveAttribute('aria-expanded','false');
    }
    if(viewport.width===1440 && await page.evaluate(() => document.fullscreenEnabled)) {
      await page.locator('.header-actions [data-fullscreen]').click();
      await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
      await page.locator('.header-actions [data-fullscreen]').click();
      await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);
    }
    const launch=page.getByRole('button',{name:'환경 설정',exact:true});
    await launch.click();
    const dialog=page.getByRole('dialog',{name:'환경 설정'});
    await expect(dialog).toBeVisible();
    if (viewport.width===390) {
      await expect(dialog.locator('[data-power]')).toBeChecked();
      await expect(dialog.locator('[data-power]')).toBeDisabled();
    }
    await expect(dialog.getByRole('button',{name:'환경음 재생'})).toHaveAttribute('aria-pressed','false');
    if (viewport.width === 1440 || viewport.width === 390) {
      await screenshot(page,'environment-settings-'+viewport.width);
    }
    if(viewport.width===1440 || viewport.width===390) {
      for(const theme of themes) {
        await dialog.locator('[data-theme-choice="'+theme.id+'"]').click();
        await expect(page.locator('.hero')).toHaveAttribute('data-theme',theme.id);
        await expect(page.locator('[data-weather-name]')).toHaveText(theme.name);
        assert(await page.locator('.scene-image.active').evaluate(img=>img.complete && img.naturalWidth>0));
        if (viewport.width===1440 && screenshotDir) {
          await page.keyboard.press('Escape');
          await screenshot(page,'portal-theme-'+theme.id);
          await launch.click();
        }
      }
      const localHour = await page.evaluate(()=>new Date().getHours());
      const current = new Date();current.setHours(localHour);
      await dialog.getByRole('button',{name:'시간 자동'}).click();
      await expect(page.locator('.hero')).toHaveAttribute('data-theme',themeForTime(current));
      const before = await page.locator('.hero').getAttribute('data-theme');
      await dialog.getByRole('button',{name:'랜덤',exact:true}).click();
      await expect(page.locator('.hero')).not.toHaveAttribute('data-theme',before);
      await dialog.locator('[data-theme-choice="snow"]').click();
      await expect(page.locator('.hero')).toHaveAttribute('data-theme','snow');
      await dialog.locator('[data-motion]').uncheck();
      await expect(page.locator('html')).toHaveClass(/motion-off/);
      await dialog.getByRole('slider',{name:'애니메이션 강도'}).fill('25');
      if(viewport.width===1440) {
        assert.equal(await page.evaluate(() => Boolean(window.dreamscapeAudioTest)),false);
        await dialog.getByRole('button',{name:'환경음 재생'}).click();
        await expect(dialog.getByRole('button',{name:'환경음 중지'})).toBeVisible();
        await expect.poll(() => page.evaluate(() => {
          const analyser=window.dreamscapeAudioTest?.analyser;
          if (!analyser) return 0;
          const samples=new Float32Array(analyser.fftSize);
          analyser.getFloatTimeDomainData(samples);
          return Math.sqrt(samples.reduce((sum,n)=>sum+n*n,0)/samples.length);
        })).toBeGreaterThan(.001);
        await dialog.getByRole('slider',{name:'환경음 볼륨'}).fill('20');
        await dialog.locator('[data-mute]').check();
        await expect.poll(() => page.evaluate(() => window.dreamscapeAudioTest.master.gain.value)).toBeLessThan(.001);
        await dialog.getByRole('button',{name:'환경음 중지'}).click();
      }
      await page.keyboard.press('Escape');
      await expect(dialog).not.toBeVisible();
      await expect(launch).toBeFocused();
      await page.reload();
      await expect(page.locator('.hero')).toHaveAttribute('data-theme','snow');
      await expect(page.locator('html')).toHaveClass(/motion-off/);
      assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).intensity,STORAGE_KEY),25);
      await launch.click();
      await expect(dialog.getByRole('slider',{name:'애니메이션 강도'})).toHaveValue('25');
      await expect(dialog.getByRole('button',{name:'환경음 재생'})).toBeVisible();
      await dialog.getByRole('button',{name:'초기 설정 복원'}).click();
      await expect(page.locator('.hero')).toHaveAttribute('data-theme','rain');
    }
    await page.keyboard.press('Escape');
    for (const folder of folders) {
      await expect(page.locator('.metro-lines a[href="' + folder + '/"]')).toBeVisible();
    }
    await page.getByRole('link',{name:'도시 탐험하기'}).click();
    await expect(page.locator('.city-map')).toBeVisible();
    await page.getByRole('button',{name:/목록 보기/}).click();
    await page.reload();
    await expect(page.locator('.project-grid')).toBeVisible();
    await expect(page.locator('.hero')).toHaveAttribute('data-theme','rain');
    await page.getByRole('button',{name:/도시 탐험/}).click();
    await expect(page.locator('.city-map')).toBeVisible();
    for(let i=0;i<folders.length;i++) {
      await page.locator('.map-districts [data-district="'+i+'"]').click();
      await expect(page.locator('.map-detail a')).toHaveAttribute('href',new URL(folders[i]+'/',site).href);
    }
    const pin=page.locator('.map-pin[data-district="1"]');
    if(viewport.width===390) await pin.tap();
    else await pin.click();
    await expect(pin).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('.map-detail a')).toHaveAttribute('href',new URL(folders[1]+'/',site).href);
    await page.locator('.map-districts [data-district="0"]').click();
    await page.locator('.city-map').scrollIntoViewIfNeeded();
    await screenshot(page,'city-map-'+viewport.width);
    await page.getByRole('button',{name:/목록 보기/}).click();
    await expect(page.locator('.project-grid')).toBeVisible();
    for(const folder of folders) assert.equal(await page.locator('.project-grid a[href="'+new URL(folder+'/',site).href+'"]').count(),1);
    await verifyResources(page);
    if(viewport.width===1440 || viewport.width===390) {
      await page.locator('.project-grid').scrollIntoViewIfNeeded();
      await screenshot(page,'projects-'+viewport.width);
    }
    for (const section of ['web-apps','research','experiments','prototypes','archive','about','settings']) {
      const address=new URL(section+'/',site).href;
      await page.goto(address);
      await expect(page).toHaveURL(address);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('#primary-nav a[aria-current="page"]')).toHaveCount(1);
      await verifyResources(page);
      await screenshot(page,'portal-'+section+'-'+viewport.width,true);
      await page.reload();
      await expect(page).toHaveURL(address);
    }
    await page.locator('[data-settings-panel] [data-theme-choice="twilight"]').click();
    await expect(page.locator('.hero')).toHaveAttribute('data-theme','twilight');
    await page.goto(new URL('research/',site).href);
    await expect(page.locator('.hero')).toHaveAttribute('data-theme','twilight');
    await page.goBack();
    await expect(page.locator('[data-settings-panel] [data-theme-choice="twilight"]')).toHaveAttribute('aria-pressed','true');
    await page.goForward();
    await expect(page).toHaveURL(new URL('research/',site).href);
    await page.goto(new URL('settings/',site).href);
    await page.locator('[data-reset]').click();
    await page.goto(new URL('web-apps/',site).href);
    await expect(page.locator('.project-grid')).toBeVisible();
    await verifyResources(page);
    assert.deepEqual(problems,[]);
    await context.close();
    console.log('PASS Metropolis',viewport.width+'x'+viewport.height);
  }
  const reduced = await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
  await reduced.goto(site);
  await expect(reduced.locator('html')).toHaveClass(/motion-off/);
  await reduced.getByRole('button',{name:'환경 설정',exact:true}).click();
  await expect(reduced.locator('[data-motion]')).toBeDisabled();
  await reduced.close();
  console.log('PASS reduced motion, theme switching, settings persistence, map, keyboard, audio controls, all viewport sizes');
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});
  try { await checkPortal(browser,process.argv[2]); }
  finally { await browser.close(); }
}
