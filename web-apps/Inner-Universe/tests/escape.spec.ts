import {playPaths} from './helper'
import {expect} from '@playwright/test'
playPaths('escape',2,async(page,alt)=>{
 const hit=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 for(let j=0;j<5;j++)for(let k=0;k<2;k++){
  if(!j){
   if(alt&&!k)await page.getByRole('checkbox').check()
   await page.locator('.ie-handle').click()
   await page.locator('.ie-handle').click()
   await hit('불 켜고 잠그기')
  } else if(j===4)await hit(k?'빛의 길이':'기호의 순서')
  else if(!k){
   if(j===2)await hit('빛과 소리 재생')
   await hit('덮개 닫기')
  } else{
   if(alt){for(const s of ['힌트 1','힌트 2','해설 보기','해설대로 맞추기'])await hit(s)}
   else {
    if(j===1){await hit('1');await hit('되돌리기')}
    for(const s of [[],['4','9','7','2'],['왼쪽','오른쪽','왼쪽'],['아래','아래','오른쪽','오른쪽']][j])await hit(s)
   }
   await hit('장치 연결')
  }
  if(j<4||!k)await hit('제가 받았어요')
 }
 await expect(page.getByRole('heading',{name:alt?'안내선을 품은 별자리':'투명한 별자리'})).toBeVisible()
 await hit('관측소 청사진 펼치기')
})
