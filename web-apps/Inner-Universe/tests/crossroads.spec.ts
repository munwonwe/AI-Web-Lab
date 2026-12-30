import {playPaths,start} from './helper'
import {expect,test} from '@playwright/test'
import {endAt,stations} from '../src/exhibits/crossroads/story'
playPaths('crossroads',1,async(page,alt)=>{
 const hit=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await hit('관계')
 await hit('자유')
 await hit(alt?'조건을 협의한다':'떠난다')
 await hit(alt?'협의 결과를 기다린다':'새집을 먼저 계약한다')
 await hit(alt?'처음 정한 금요일까지 기다린다':'약속대로 오늘 짐을 다 푼다')
 await hit(alt?'3번 역 바꾸기':'지금 선로 유지')
 await expect(page.locator('.ic-event h3')).toContainText(alt?'새 노선의 첫 역':'새 부엌 첫 잔')
 await hit('선택 영수증 받기')
})
test('crossroads / all twelve routes',async({page},info)=>{
 test.skip(info.project.name!=='pc')
 const hit=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 for(let i=0;i<12;i++){
  const route=[i>>2,(i>>1)%2,i%2]
  await start(page,'crossroads',1)
  for(const s of ['건강','관계',...stations(route),'지금 선로 유지','선택 영수증 받기'])await hit(s)
  await expect(page.locator('.result h1')).toHaveText(endAt(route)[0])
  await hit('전시관 복귀')
  await expect(page).toHaveURL(/#\/gallery/)
 }
})
test('crossroads / two separate routes revealed together',async({page},info)=>{
 test.skip(info.project.name!=='pc')
 const hit=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await start(page,'crossroads',2)
 for(const k of [0,1]){
  for(const s of ['안정','시간',...stations([1,k,1]),'지금 선로 유지'])await hit(s)
  await page.getByPlaceholder('나만 읽는 답 · 선택').fill('가상기호_보호')
  await hit('노선 비교에 동의')
  await expect(page.locator('input,textarea')).toHaveCount(0)
  await hit('제가 받았어요')
 }
 await hit('두 노선 겹치기')
 await hit('제가 받았어요')
 await hit('두 노선 겹치기')
 await hit('두 장의 표 인쇄하기')
 await expect(page.locator('.result h1')).toContainText('첫 비용')
 await expect(page.locator('.result')).not.toContainText('가상기호_보호')
})
