import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const require=createRequire(new URL('../web-apps/hwaro-samjung/package.json',import.meta.url));
const {chromium,expect}=require('@playwright/test');
const viewports=[{width:1920,height:1080},{width:1440,height:900},{width:1280,height:720},{width:768,height:1024},{width:390,height:844},{width:360,height:800}];
const pages=[['home','', '비 오는 다락방'],['journal','#/journal','작은 책상'],['stories','#/board','생각의 서랍'],['gallery','#/board/gallery','사진 갤러리'],['night','#/night-sky','천장 너머'],['chat','#/chat','다락방 AI'],['about','#/owner','주인장'],['settings','#/settings','다락방의 분위기']];
const screenshots=process.env.DREAMSCAPE_SCREENSHOTS;
async function capture(page,name,fullPage=false) {
  if(!screenshots) return;
  await mkdir(screenshots,{recursive:true});
  await page.screenshot({path:join(screenshots,name+'.png'),animations:'disabled',fullPage});
}
async function assets(page) {
  await page.locator('img[src]').evaluateAll(images=>images.forEach(img=>img.loading='eager'));
  await expect.poll(()=>page.locator('img[src]').evaluateAll(images=>images.filter(img=>!img.complete||!img.naturalWidth).map(img=>img.src))).toEqual([]);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow at '+page.url());
}
export async function checkAtticRedesign(browser,site) {
  const base=new URL('My-Universe-Picture/',site).href;
  // Real Turnstile initialization and CORS are verified by check-attic.mjs.
  const checkedPages=new URL(site).protocol==='https:' ? pages.filter(([name])=>name!=='chat') : pages;
  for(const viewport of viewports) {
    const context=await browser.newContext({viewport,isMobile:viewport.width<=390,hasTouch:viewport.width<=390,reducedMotion:'no-preference'});
    const page=await context.newPage();
    if(viewport.width===1440) await page.addInitScript(()=>{
      const NativeAudioContext=window.AudioContext;
      window.AudioContext=class extends NativeAudioContext {
        constructor(...args){super(...args);window.atticAudioProbe={context:this,gain:null,analyser:null};}
        createGain(){
          const gain=super.createGain();
          const probe=window.atticAudioProbe;
          if(!probe.gain){probe.gain=gain;probe.analyser=this.createAnalyser();gain.connect(probe.analyser);}
          return gain;
        }
      };
    });
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
    page.on('request',r=>{if(new URL(r.url()).pathname.includes('/api/'))errors.push('Unexpected static API '+r.url())});
    for(const [name,route,heading] of checkedPages) {
      await page.goto(base+route);
      await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
      await assets(page);
      await capture(page,'attic-'+name+'-'+viewport.width, name!=='home');
      await page.reload();
      await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
    }
    await page.goto(base);
    await expect(page.locator('.sleepy-pom')).toBeVisible();
    const windowButton = page.getByRole('button',{name:'창밖 풍경 바꾸기'});
    if (viewport.width<=390) await windowButton.tap(); else await windowButton.click();
    await expect(page.locator('.attic-scene')).toHaveAttribute('data-environment','winter');
    await page.goto(base+'#/settings');
    const select=page.getByRole('combobox',{name:'창밖 풍경'});
    for(const id of ['rain','winter','morning','sunset','sky']) {
      await select.selectOption(id);
      await expect(page.locator('.site')).toHaveAttribute('data-environment',id);
      await page.goto(base);
      await expect(page.locator('.attic-scene')).toHaveAttribute('data-environment',id);
      await assets(page);
      if(viewport.width===1440) await capture(page,'attic-theme-'+id);
      await page.goto(base+'#/settings');
      await expect(select).toHaveValue(id);
    }
    await page.getByLabel('환경 모드').selectOption('auto');
    const hour=await page.evaluate(()=>new Date().getHours());
    await expect(page.locator('.site')).toHaveAttribute('data-environment',hour>=6&&hour<16?'morning':hour>=16&&hour<19?'sunset':'sky');
    await select.selectOption('rain');
    await page.getByLabel('환경 애니메이션').uncheck();
    await page.goto(base);
    await expect(page.locator('.site')).toHaveAttribute('data-motion','off');
    await expect(page.locator('.room-effects')).toHaveCount(0);
    const menu=page.getByRole('button',{name:'메뉴 열기'});
    if(await menu.isVisible()) {
      if(viewport.width===390) await menu.tap();
      else await menu.click();
    }
    const journal=page.getByRole('navigation',{name:'주 메뉴'}).getByRole('link',{name:'작은 책상'});
    if(viewport.width===390) await journal.tap();
    else await journal.click();
    await expect(page).toHaveURL(base+'#/journal');
    await page.goBack();
    await expect(page.getByRole('heading',{name:'비 오는 다락방',exact:true})).toBeVisible();
    await page.goForward();
    await expect(page.getByRole('heading',{name:'작은 책상',exact:true})).toBeVisible();
    await page.goto(base+'#/settings');
    await page.getByRole('button',{name:'환경설정 초기화'}).click();
    await expect(page.locator('.site')).toHaveAttribute('data-motion','on');
    await expect(page.locator('.site')).toHaveAttribute('data-environment','rain');
    if(viewport.width===1440){
      assert.equal(await page.evaluate(()=>Boolean(window.atticAudioProbe)),false);
      await page.getByRole('button',{name:'빗소리 재생'}).click();
      await expect.poll(()=>page.evaluate(()=>{
        const analyser=window.atticAudioProbe?.analyser;if(!analyser)return 0;
        const samples=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(samples);
        return Math.sqrt(samples.reduce((sum,n)=>sum+n*n,0)/samples.length);
      })).toBeGreaterThan(.001);
      await page.getByRole('button',{name:'음소거',exact:true}).click();
      await expect.poll(()=>page.evaluate(()=>window.atticAudioProbe.gain.gain.value)).toBeLessThan(.001);
      await page.getByRole('button',{name:'빗소리 일시정지'}).last().click();
    }
    assert.deepEqual(errors,[]);
    await context.close();
    console.log('PASS Attic '+checkedPages.length+' routes, 5 scenes, settings, history',viewport.width+'x'+viewport.height);
  }
  const reduced=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await reduced.goto(base);
  await expect(reduced.locator('.rain i').first()).toHaveCSS('animation-name','none');
  await reduced.close();
  console.log('PASS Attic reduced motion');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});
 try{await checkAtticRedesign(browser,process.argv[2]);}finally{await browser.close();}
}
