import {chromium} from '@playwright/test'
import {readFileSync} from 'node:fs'
const browser=await chromium.launch({channel:process.platform==='win32'?'chrome':undefined})
const p=await browser.newPage({viewport:{width:1250,height:1770}})
for(const n of [1,5,12]){
 const pics=Array.from({length:n+3},(_,i)=>readFileSync('.qa/book-'+n+'-'+i+'.jpg').toString('base64'))
 const w=n===12?250:310
 await p.setContent('<body style="margin:0;display:grid;align-content:start;grid-template-columns:repeat('+(n===12?5:4)+',1fr);background:#404443">'+pics.map(pic=>'<img width="'+w+'" src="data:image/jpeg;base64,'+pic+'">').join(''))
 await p.screenshot({path:'.qa/pdf'+n+'.jpg',clip:{x:0,y:0,width:1250,height:Math.ceil(pics.length/(n===12?5:4))*w*1.42}})
}
await browser.close()
