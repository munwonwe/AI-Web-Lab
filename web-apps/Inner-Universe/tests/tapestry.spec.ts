import {type Page,test,expect} from '@playwright/test'
import {playPaths,start} from './helper'
async function weave(page:Page,n:number,alt:boolean,refuse=false){
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 for(let r=0;r<4;r++)for(let i=0;i<n;i++){
   if(r||i)await tap('제가 받았어요')
   if(r===0){
     await tap(i%2?'남청':'산호');await tap('올곧은 실');await tap('이어진 산');await tap('판에 새기기')
     for(let q=0;q<4;q++)await tap('패스')
     if(alt)await tap('패스')
     else{
       await tap('걷고 싶은 길 그리기');await tap('이 조각 남기기')
       await page.getByRole('button',{name:/색 공개/}).click()
       await page.getByRole('button',{name:/문양 공개/}).click()
       await page.getByRole('button',{name:/행동 제안 공개/}).click()
     }
     await tap('공개 범위 확정')
   }
   if(r===1)await tap('판화 찍기')
   if(r===2){if(!alt)await tap('같이 해보고 싶다');await tap(alt?'여백 남기기':'선택 봉인')}
   if(r===3)await tap(refuse&&i===0?'이번만 보기':'이 범위 저장 동의')
 }
 await expect(page.locator('.loom-house h2')).toHaveText(alt?'여백이 있는 무제 판화':'다음 장면이 있는 그림')
 await tap('작품 펼치기')
}
playPaths('tapestry',2,async(page,alt)=>weave(page,2,alt))
for(let n=3;n<=6;n++)test('tapestry '+n+'인',async({page},info)=>{
 test.skip(info.project.name==='mobile')
 test.setTimeout(120000)
 await start(page,'tapestry',n)
 await weave(page,n,true,n===4)
 await expect(page.locator('.result h1')).toBeVisible()
 if(n===4)await expect(page.getByRole('button',{name:'PNG 저장'})).toHaveCount(0)
})
