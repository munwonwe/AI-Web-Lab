import {playPaths} from './helper'
import {expect} from '@playwright/test'
playPaths('worlds',2,async(page,alt)=>{
 const hit=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 for(let round=0;round<5;round++)for(let me=0;me<2;me++){
  if(round===0){
   await hit(me?'아침 파도':'소나무 언덕')
   await hit('섬에 불 켜기')
   for(const [i,t] of ['결과지 펴기','휴대폰 켜기','시계 돌리기','우산 펴기'].entries()){
    await hit(t)
    if(!i){
     await page.getByRole('group',{name:'내가 받고 싶은 행동'}).getByText('듣기').click()
     await page.getByRole('group',{name:'상대에게 해주려는 행동'}).getByText('원인 정리').click()
     if(!alt||!me)await page.getByText('서로 동의하면',{exact:false}).click()
    }
    await hit(i===3?'세계 닫기':'다음 사건')
   }
  } else if(round===1){
   await hit('함께 걷기')
   for(let j=0;j<3;j++)await hit('다음 사건')
   await hit('예상 접기')
  } else if(round===2){
   await expect(page.getByText('A의 제안',{exact:false})).toHaveCount(alt?0:1)
   await hit('공개 범위 확정')
  } else if(round===3){
   if(!alt)await page.getByLabel('공개할 제안').fill('같이 걸을래?')
   await hit(alt?'빈 섬 남기기':'한 줄 올리기')
  } else {
   if(!alt)await hit('같이 걸을래?')
   await hit(alt?'각자의 섬에 두기':'이 구절 남기기')
  }
  if(round!==4||!me)await hit('제가 받았어요')
 }
 await expect(page.getByRole('heading',{name:alt?'두 섬 위의 일출':'등이 켜진 다리'})).toBeVisible()
 await hit('세계 지도 펼치기')
})
