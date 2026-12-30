import {playPaths} from './helper'
import {expect} from '@playwright/test'
playPaths('parallel',1,async(page,alt)=>{
 const hit=(name:string)=>page.getByRole('button',{name}).first().click()
 await hit('멀리 떠나기');await hit(alt?'환경을 크게 바꾸기':'조금씩 시작하기')
 for(const n of ['아침의 공방','낯선 도시의 창','등불 아래 작업실']){
 await hit(n)
 await page.locator('.pmDesk button').nth(alt?1:0).click()
 }
 await hit('세 사람이 만나는 식탁');await hit(alt?'작은 지도':'초대장')
 if(alt)await hit('그대로 머물기')
 else {await page.getByPlaceholder('차 한 잔 제안하기').fill('일요일에 차 한 잔');await hit('현재에게 편지 쓰기')}
 await expect(page.getByText(alt?'여기, 잠시 머물기':'초대장의 시작',{exact:true}).first()).toBeVisible()
})
