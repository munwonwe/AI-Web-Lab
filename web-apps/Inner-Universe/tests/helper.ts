import {test,expect,type Page} from '@playwright/test'
import {mkdir,readFile} from 'node:fs/promises'
export async function start(page:Page,slug:string,count:number){
 await page.goto('/#/work/'+slug)
 await page.getByRole('button',{name:count+'인',exact:true}).click()
 await page.getByRole('button',{name:'체험 시작',exact:true}).click()
 await expect(page.locator('.stage')).toBeVisible()
 await expect(page.locator('.stage button').first()).toBeVisible()
}
export const routes=new Map<string,{count:number;run:(page:Page,alt:boolean)=>Promise<void>}>()
export function playPaths(slug:string,count:number,run:(page:Page,alt:boolean)=>Promise<void>){
 routes.set(slug,{count,run})
 for(const alt of [false,true])test(slug+(alt?' B':' A'),async({page},info)=>{
  test.skip(alt&&info.project.name==='mobile','두 번째 경로는 PC에서 확인')
  const errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(String(r.status()))})
  const path='.qa/'+info.project.name+'-'+slug+(alt?'-b':'')
  await mkdir('.qa',{recursive:true})
  await start(page,slug,count)
  await page.screenshot({path:path+'.png',fullPage:true,animations:'disabled'})
  await run(page,alt)
  await expect(page.locator('.result h1')).toBeVisible()
  await expect(page.locator('.result canvas')).toBeVisible()
  await page.screenshot({path:path+'-end.png',fullPage:true,animations:'disabled'})
  if(await page.getByRole('button',{name:'PNG 저장'}).count()){
   const dl=page.waitForEvent('download',{timeout:30000})
   await page.getByRole('button',{name:'PNG 저장'}).click()
   await (await dl).saveAs(path+'-print.png')
   const bytes=await readFile(path+'-print.png')
   expect(bytes.length).toBeGreaterThan(10000)
   expect(Math.max(bytes.readUInt32BE(16),bytes.readUInt32BE(20))).toBeGreaterThanOrEqual(1800)
  }
  await page.getByRole('button',{name:'전시관 복귀'}).click()
  await expect(page).toHaveURL(/#\/gallery/)
  expect(errors).toEqual([])
 })
}
