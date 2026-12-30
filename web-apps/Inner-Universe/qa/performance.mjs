import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.platform==='win32'?'chrome':undefined})
const p=await browser.newPage({viewport:{width:1440,height:900}})
const root=process.argv[2]||'http://127.0.0.1:5186/'
const problems=[]
p.on('pageerror',e=>problems.push(e.message))
p.on('response',r=>{if(r.status()>=400)problems.push(r.status())})
const cdp=await p.context().newCDPSession(p)
async function heap(){
 await cdp.send('HeapProfiler.collectGarbage')
 return Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576*10)/10
}
await p.goto(root+'#/gallery/list')
await p.locator('.listing').first().waitFor()
await p.getByRole('button',{name:'소리 꺼짐'}).click()
const before=await heap()
for(let i=0;i<12;i++){
 await p.locator('.listing').nth(i).click()
 await p.getByRole('button',{name:'체험 시작',exact:true}).click()
 await p.locator('.stage button').first().waitFor()
 if(i===0){
  const canvas=p.locator('.stage canvas').first()
  await canvas.waitFor({state:'attached'})
  console.log('WebGL2',await canvas.evaluate(c=>!!c.getContext('webgl2')))
  console.log('rAF 60 intervals ms',await p.evaluate(async()=>{
   const ticks=[]
   for(let i=0;i<61;i++)ticks.push(await new Promise(ok=>requestAnimationFrame(ok)))
   const ms=ticks.slice(1).map((t,i)=>t-ticks[i]).sort((a,b)=>a-b)
   return {mean:(ticks.at(-1)-ticks[0])/60,p95:ms[56]}
  }))
  await canvas.evaluate(c=>c.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext())
  await p.getByText('나무문 밀기',{exact:true}).click()
  await p.getByText('손전등',{exact:true}).waitFor()
 }
 await p.locator('.runbar').getByRole('button',{name:'잠시 쉬기'}).click()
 await p.getByText('계속 보기',{exact:true}).click()
 await p.getByRole('button',{name:'나가기',exact:true}).click()
 await p.getByText('나가기 확정').click()
 await p.locator('.arcades').waitFor()
 assert.equal(await p.locator('canvas').count(),0)
 await p.getByRole('link',{name:'전시 목록'}).click()
}
await p.getByRole('button',{name:'소리 켜짐'}).click()
console.log('heap after GC MiB initial / 12 exhibits',before,await heap(),'errors',problems)
assert.deepEqual(problems,[])
await browser.close()
