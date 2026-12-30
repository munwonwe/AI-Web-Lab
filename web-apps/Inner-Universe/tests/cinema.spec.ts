import {test,expect} from '@playwright/test'
import {playPaths,start} from './helper'
playPaths('cinema',1,async(page,alt)=>{
const tap=(name:string)=>page.getByRole('button',{name,exact:true}).click()
await tap(alt?'용기':'행복')
await tap('한 컷 현상하기')
if(alt){await tap('복도');await tap('한 컷 현상하기')}
await tap('편집대로')
if(alt)await page.getByRole('button',{name:'앞으로'}).last().click()
await tap('막 열기')
await tap('크레딧 쓰기')
await tap('포스터 인화')
await expect(page.locator('.result h1')).toHaveText('단독 상영')
await expect(page.locator('.result')).toContainText(alt?'복도':'빈 운동장')
})
test('cinema 두 사람의 공개와 철회',async({page})=>{
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await start(page,'cinema',2)
 for(let i=0;i<2;i++){
   if(i)await tap('제가 받았어요')
   await tap(i?'고마움':'행복');await tap('한 컷 현상하기')
   await page.getByRole('checkbox').check();await tap('선택한 컷 공개')
 }
 for(let i=0;i<2;i++){
   await tap('제가 받았어요')
   if(i===0)await tap('컷 철회')
   await tap('내 필름 확정')
 }
 await expect(page.getByText(/빈 운동장/)).toHaveCount(0)
 await tap('막 열기');await tap('크레딧 쓰기');await tap('포스터 인화')
 await expect(page.locator('.result h1')).toHaveText('공동 상영')
 await expect(page.locator('.result')).toContainText('바닷가')
})
