import {playPaths} from './helper'
import {expect,test} from '@playwright/test'
playPaths('archive',1,async(page,alt)=>{
 const hit=(name:string)=>page.getByRole('button',{name,exact:true}).first().click()
 await page.getByLabel('짧은 사연').fill(alt?'어느 여름의 작은 방':'VIRTUAL_ERASE_182')
 await hit(alt?'가상 기억':'오늘 아침')
 await hit('기쁨');await hit('평온');await hit('빛 담기')
 await hit(alt?'두 병으로 나누기':'돌려 섞기')
 await hit('병에 마개 끼우기')
 if(alt){await hit('창가에서 바라보기')}else await hit('흐르는 물에 띄우기')
 await hit('행방 확정')
 await hit('색채 표본 인화')
 await expect(page.getByText(alt?'창가의 유리빛':'흘러간 물빛',{exact:true}).first()).toBeVisible()
 if(!alt)await expect(page.getByText(/VIRTUAL_ERASE_182/)).toHaveCount(0)
})
test('archive · discarded text removed from the resumed draft and saved edition',async({page})=>{
 await page.goto('/#/work/archive')
 await page.getByRole('checkbox').check()
 const click=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 const stored=()=>page.evaluate(async()=>new Promise<string>((resolve,reject)=>{
   const open=indexedDB.open('inner-universe.observatory')
   open.onerror=()=>reject(Error())
   open.onsuccess=()=>{
     const db=open.result, get=db.transaction('books').objectStore('books').get('v1')
     get.onsuccess=()=>{resolve(JSON.stringify(get.result||{}));db.close()}
   }
 }))
 const marker='VIRTUAL_ERASE_228'
 await click('체험 시작')
 await page.getByLabel('짧은 사연').fill(marker)
 await expect.poll(stored).toContain(marker)
 for(const b of ['방금 전','평온','빛 담기','병에 마개 끼우기','흐르는 물에 띄우기','행방 확정'])await click(b)
 await expect.poll(stored).not.toContain(marker)
 await page.reload()
 await click('이어서 보기')
 await click('색채 표본 인화')
 await click('선택한 작품 보관')
 await expect(page.getByText('보관함에 저장했어요.')).toBeVisible()
 expect(await stored()).not.toContain(marker)
 expect(await page.content()).not.toContain(marker)
})
