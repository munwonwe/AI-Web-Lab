import {playPaths,start} from './helper'
import {expect,test} from '@playwright/test'
playPaths('letters',1,async(page,alt)=>{
 const hit=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await hit(alt?'옥상 세탁소':'종점의 빵집')
 await page.locator('.il-paper button').first().click()
 await hit('답장지 꺼내기')
 if(!alt){await hit('조심스레 묻기');await expect(page.getByLabel('답장',{exact:true})).toHaveValue(/빵 냄새/)}
 await hit(alt?'우표만 붙이기':'봉투 접기')
 await hit(alt?'나에게 접어두기':'이야기 속 우편함')
 await expect(page.getByRole('heading',{name:alt?'책갈피에 접은 편지':'첫차에 실린 편지'})).toBeVisible()
 await hit('새벽 엽서 꺼내기')
})
test('letters / one refusal keeps both letters sealed',async({page},info)=>{
 test.skip(info.project.name!=='pc')
 const hit=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await start(page,'letters',2)
 for(const destination of ['서로에게 건네기','나에게 접어두기']){
  await hit('새집의 창가')
  await page.locator('.il-paper button').first().click()
  await hit('답장지 꺼내기')
  await page.getByLabel('답장',{exact:true}).fill('가상기호_편지'.repeat(40))
  await hit('봉투 접기')
  await hit(destination)
  await expect(page.locator('textarea')).toHaveCount(0)
  await expect(page.locator('body')).not.toContainText('가상기호_편지')
  await hit('제가 받았어요')
 }
 await hit('봉투 닫기')
 await hit('제가 받았어요')
 await hit('봉투 닫기')
 await expect(page.locator('body')).not.toContainText('가상기호_편지')
 await hit('새벽 엽서 꺼내기')
 await page.getByText('기록 편집과 인화 설정').click()
 await page.getByText('내가 남긴 말 포함').click()
 await expect(page.getByLabel('내가 남긴 말',{exact:true})).toHaveValue('')
})
