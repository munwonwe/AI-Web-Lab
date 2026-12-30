import {expect,test} from '@playwright/test'
import {start} from './helper'
test('pause, guarded history and anonymous handoff',async({page})=>{
 await page.goto('/#/gallery')
 await page.getByRole('link',{name:/05.*너의 세계에서 하루/}).click()
 await page.getByRole('button',{name:'체험 시작'}).click()
 await page.locator('.stage input:not([type])').first().fill('PRIVATE_SAMPLE')
 await page.locator('.runbar').getByRole('button',{name:'잠시 쉬기'}).click()
 await expect(page.locator('.stage')).not.toBeVisible()
 await page.getByText('계속 보기').click()
 await page.goBack()
 await expect(page.getByRole('dialog')).toBeVisible()
 await page.getByText('나가기 확정').click()
 await expect(page.locator('.hall')).toBeVisible()
 expect(await page.content()).not.toContain('PRIVATE_SAMPLE')
})
test('memory only, storage refusal, deleted entry',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'indexedDB',{get(){throw Error('blocked')}}))
 await start(page,'letters',1)
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await tap('버스 차고지')
 await page.locator('.il-paper button').first().click()
 await tap('답장지 꺼내기')
 await page.getByLabel('답장',{exact:true}).fill('<img src=x onerror=alert(1)> 가상 문장')
 await tap('봉투 접기')
 await tap('나에게 접어두기')
 await tap('새벽 엽서 꺼내기')
 await expect(page.locator('.result canvas')).toBeVisible()
 await tap('선택한 작품 보관')
 await expect(page.getByText(/저장이 차단됐어요/)).toBeVisible()
 await expect(page.locator('img[src=x]')).toHaveCount(0)
 await tap('전시관 복귀')
 await page.getByRole('link',{name:'보관함',exact:true}).click()
 await tap('인화본 열기')
 await expect(page.locator('.result canvas')).toBeVisible()
 await page.getByRole('link',{name:'보관함',exact:true}).click()
 await tap('삭제')
 await expect(page.getByText('인화본 열기')).toHaveCount(0)
})
test('six real contexts and capacity rejection',async({browser,baseURL},info)=>{
 test.skip(info.project.name!=='pc')
 const pages=await Promise.all(Array.from({length:7},()=>browser.newPage({baseURL})))
 try{
  for(const p of pages){
   await p.goto('/#/work/tapestry')
   await p.getByRole('button',{name:'6인',exact:true}).click()
   await p.getByText('각자 기기로 참여',{exact:true}).click()
  }
  const [host,...guests]=pages
  await host.getByText('방 만들기',{exact:true}).click()
  const code=(await host.getByRole('heading',{name:/초대 코드/}).innerText()).split(' ').at(-1)!
  for(const p of guests){
   await p.getByLabel('초대 코드',{exact:true}).fill(code)
   await p.getByRole('button',{name:'참여하기',exact:true}).click()
   if(p!==guests.at(-1))await expect(p.locator('.runbar')).toBeVisible()
  }
  await expect(guests.at(-1)!.getByText(/남은 자리를 확인/)).toBeVisible()
  await expect(host.locator('.loom-house')).toBeVisible()
  await host.getByRole('button',{name:'나가기'}).click()
  await host.getByText('나가기 확정').click()
  await expect(guests[0].getByText('방이 종료되었어요.')).toBeVisible()
 }finally{await Promise.all(pages.map(p=>p.context().close()))}
})
