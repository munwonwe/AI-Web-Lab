import {test,expect,type Page} from '@playwright/test'

const hit=(p:Page,name:string)=>p.getByRole('button',{name,exact:true}).click()
async function write(p:Page,text:string){
 await hit(p,'버스 차고지')
 await p.locator('.il-paper button').first().click()
 await hit(p,'답장지 꺼내기')
 await p.getByLabel('답장',{exact:true}).fill(text)
 await hit(p,'봉투 접기')
 await hit(p,'서로에게 건네기')
}
for(const withdraw of [true,false])test('letters room / '+(withdraw?'reconnect and withdraw':'joint reveal'),async({browser,baseURL},info)=>{
 test.skip(info.project.name!=='pc')
 const a=await browser.newContext({baseURL}),b=await browser.newContext({baseURL})
 try{
  const pages=await Promise.all([a.newPage(),b.newPage()])
  const [first,second]=pages
  const sent:string[]=[],received:string[]=[]
  first.on('request',r=>sent.push(r.postData()??''))
  second.on('response',async r=>{if(r.url().includes(':5190'))received.push(await r.text().catch(()=>''))})
  await Promise.all(pages.map(async page=>{
   await page.goto('/#/work/letters')
   await hit(page,'2인')
   await page.getByText('각자 기기로 참여',{exact:true}).click()
  }))
  await hit(first,'방 만들기')
  const code=(await first.getByRole('heading',{name:/초대 코드/}).innerText()).split(' ').at(-1)!
  await second.getByLabel('초대 코드',{exact:true}).fill(code)
  await hit(second,'참여하기')
  const marker='가상기호_비밀_451'
  await write(first,marker)
  await expect(first.getByText('다른 분의 선택을 기다리고 있어요.')).toBeVisible()
  if(withdraw){
   await a.setOffline(true)
   await expect(first.getByText('연결이 끊겼어요.',{exact:true})).toBeVisible({timeout:9000})
   await a.setOffline(false)
   await hit(first,'다시 연결')
   await expect(first.getByText('다른 분의 선택을 기다리고 있어요.')).toBeVisible()
  }
  await write(second,'가상기호_안부_332')
  await expect(first.getByText(marker)).toBeVisible()
  expect(sent.join('')).not.toContain(marker)
  expect(received.join('')).not.toContain(marker)
  await hit(first,withdraw?'교환 철회':'교환과 소장 허용')
  await hit(second,'교환과 소장 허용')
  for(const p of pages){
   await expect(p.getByRole('heading',{name:withdraw?'책갈피에 접은 편지':'두 개의 소인'})).toBeVisible()
   await expect(p.getByText(marker,{exact:false})).toHaveCount(withdraw?0:1)
  }
  if(withdraw){
   expect(sent.join('')).not.toContain(marker)
   expect(received.join('')).not.toContain(marker)
  }
  for(const p of pages){
   await hit(p,'새벽 엽서 꺼내기')
   await expect(p.locator('.result canvas')).toBeVisible()
  }
  const closed=first.waitForResponse(r=>r.url().includes(':5190')&&r.request().postData()?.includes('"withdraw"')===true)
  await hit(first,'전시관 복귀')
  expect((await closed).ok()).toBe(true)
 }finally{await Promise.all([a.close(),b.close()])}
})
