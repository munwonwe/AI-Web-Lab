import {test,expect} from '@playwright/test'
import {playPaths,start} from './helper'
playPaths('garden',1,async(page,alt)=>{
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await tap(alt?'저녁 해안':'아침 이슬')
 await tap('씨앗 꺼내기')
 await tap('1행 2열 심기')
 if(alt){await tap('꽃');await tap('2행 4열 심기')}
 await tap('하늘 살피기')
 await tap(alt?'비':'햇빛')
 await tap('날씨 남기기')
 if(alt){await tap('나무 · 1행 2열');await tap('꽃 · 2행 4열')}
 await tap('정원 인화실')
 await tap(alt?'가을':'여름')
 await tap('이 계절 인화하기')
 await expect(page.locator('.result h1')).toHaveText(alt?'한 뼘의 숲':'작은 화분')
})
test('garden 두 정원과 철회',async({page})=>{
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await start(page,'garden',2)
 for(let i=0;i<2;i++){
  if(i)await tap('제가 받았어요')
  await tap('씨앗 꺼내기');await tap(i?'꽃':'돌');await tap('1행 2열 심기')
  await tap('하늘 살피기');await tap('날씨 남기기');await tap('내 정원 공개');await tap('개울에 나란히 놓기')
 }
 await tap('제가 받았어요');await tap('함께 걸은 길');await tap('이 기억 놓기')
 await tap('제가 받았어요');await tap('내 정원 공개 철회');await tap('이 계절 인화하기')
 await expect(page.locator('.result h1')).toHaveText('개울 옆 두 정원')
 await expect(page.locator('.result')).not.toContainText('꽃')
})
