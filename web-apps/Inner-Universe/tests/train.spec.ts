import {playPaths,start} from './helper'
import {test,expect} from '@playwright/test'
playPaths('train',1,async(page,alt)=>{
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await page.getByRole('button',{name:/개찰구/}).click()
 await tap(alt?'찻잔':'접힌 우산')
 await tap('작은 불 켜기')
 if(alt){await page.getByLabel('차창에 쓰는 말').fill('discard-me');await tap('손으로 지우기');await tap('지우기 확정')}
 else{await tap('늦어도 돼');await tap('작은 종이에 옮기기')}
 if(alt)await tap('그냥 지나치기')
 else{await tap('끝없이 웃던 식탁');await tap('차창에 손 대기');await tap('옆자리에 놓기')}
 await tap(alt?'아침 산책':'함께 배우는 시간')
 await tap('현재역으로')
 await expect(page.getByText('discard-me')).toHaveCount(0)
 await tap('하차')
 await expect(page.locator('.result h1')).toHaveText(alt?'하늘이 비치는 표':'새벽의 편지')
})
test('train 공개한 말만 새벽역에 남는다',async({page})=>{
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await start(page,'train',2)
 for(let i=0;i<2;i++){
  if(i)await tap('제가 받았어요')
  await page.getByRole('button',{name:/개찰구/}).click()
  await tap('그냥 지나치기');await tap(i?'늦어도 돼':'잘 돌아왔어')
  await tap('작은 종이에 옮기기');await tap('그냥 지나치기');await tap('그냥 지나치기')
  await expect(page.getByText('잘 돌아왔어')).toHaveCount(0)
 }
 await tap('제가 받았어요');await tap('모두 비공개')
 await tap('제가 받았어요');await tap('늦어도 돼');await tap('이 문장만 공개')
 await expect(page.locator('.rail-letter')).toHaveText('늦어도 돼')
 await tap('하차');await expect(page.locator('.result h1')).toHaveText('새벽의 편지')
})
