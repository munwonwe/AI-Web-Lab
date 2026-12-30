import {chromium} from '@playwright/test'
import {existsSync,readFileSync,mkdirSync} from 'node:fs'
const chrome=await chromium.launch({channel:process.platform==='win32'?'chrome':undefined})
const page=await chrome.newPage({reducedMotion:'reduce'})
const root=process.argv[2]||'http://127.0.0.1:5186/'
mkdirSync('.qa',{recursive:true})
page.on('pageerror',err=>console.log(err.message))
for(const [width,height] of [[1440,900],[390,844],[320,600],[768,1024],[844,390]]){
 await page.setViewportSize({width,height})
 for(const [path,name] of [['','lobby'],['#/gallery','gallery'],['#/gallery/list','list'],['#/work/worlds','entry'],['#/passport','passport']]){
  await page.goto(root+path)
  await page.waitForSelector('h1')
  await page.waitForTimeout(330)
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) console.log('overflow',width,path)
  if(name==='lobby'||name==='gallery'||width===390)await page.screenshot({path:'.qa/'+name+width+'.jpg',quality:80,fullPage:true})
 }
}
const slugs='maze archive parallel senses worlds escape letters crossroads cinema train garden tapestry'.split(' ')
for(const mode of ['pc','mobile'])for(const type of ['','-end','-print']){
 const pics=slugs.map(slug=>'.qa/'+mode+'-'+slug+type+'.png').map(f=>existsSync(f)?readFileSync(f).toString('base64'):'')
 const W=mode==='pc'?420:260,H=mode==='pc'?292:480
 await page.setViewportSize({width:W*4,height:H*3})
 await page.setContent('<body style="margin:0;display:grid;grid-template-columns:repeat(4,1fr);background:#303443">'+pics.map(p=>'<img width="'+W+'" height="'+H+'" style="object-fit:contain" src="data:image/png;base64,'+p+'">').join(''))
 await page.screenshot({path:'.qa/sheet-'+mode+type+'.jpg',quality:87})
}
await chrome.close()
