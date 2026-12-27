import { expect, test } from '@playwright/test'

const routes=['','about','notice','schedule','archive','gallery','rules','members','board','finance','admin']
for(const width of [1920,1440,1280,1024,768,430,390,360]) {
  test(`direct routes at ${width}px`,async ({page})=>{
    await page.setViewportSize({width,height:960})
    await page.goto('members/')
    await page.getByRole('button',{name:'ADMIN',exact:true}).click()
    const broken:string[]=[]
    page.on('pageerror',error=>broken.push(error.message))
    for(const route of routes){
      const response=await page.goto(route?route+'/':'./')
      expect(response?.status()).toBe(200)
      await expect(page.locator('h1')).toBeVisible()
      const layout=await page.evaluate(()=>{
        const root=document.documentElement
        const overflowing=root.scrollWidth>innerWidth
          ? [...document.querySelectorAll('body *')]
              .filter(e=>e.getBoundingClientRect().right>innerWidth+1)
              .slice(0,12)
              .map(e=>`${e.tagName}.${e.getAttribute('class')??''}=${Math.round(e.getBoundingClientRect().right)}`)
          : []
        return { width:root.scrollWidth, viewport:innerWidth, overflowing }
      })
      expect(layout.width,`${route||'home'}: ${JSON.stringify(layout)}`).toBeLessThanOrEqual(width)
      for(const img of await page.locator('img').all()){
        await img.scrollIntoViewIfNeeded()
        await expect.poll(()=>img.evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
      }
    }
    expect(broken).toEqual([])
  })
}
test('guest access, application, waiting list, and job history',async({page})=>{
  await page.goto('admin/')
  await expect(page.getByText('이 화면을 이용하려면 데모 권한을 선택해 주세요.')).toBeVisible()
  await page.goto('members/')
  await page.getByRole('button',{name:'MEMBER',exact:true}).click()
  await page.goto('schedule/?id=coast')
  await page.getByRole('button',{name:'참석 신청',exact:true}).click()
  await page.reload()
  await expect(page.getByText('신청 완료',{exact:true})).toBeVisible()
  await page.getByRole('button',{name:'신청 취소',exact:true}).click()
  await expect(page.getByRole('button',{name:'참석 신청',exact:true})).toBeVisible()
  await page.goto('schedule/?id=hike')
  await page.getByRole('button',{name:'대기 신청',exact:true}).click()
  await page.goto('members/')
  await expect(page.getByText('대기 중',{exact:true})).toBeVisible()
  await page.goto('finance/')
  await expect(page.getByText('132,000원',{exact:true})).toBeVisible()
})
test('admin persists content and changes only demo state',async({page})=>{
  await page.goto('members/')
  await page.getByRole('button',{name:'ADMIN',exact:true}).click()
  await page.goto('admin/')
  await page.getByRole('button',{name:'공지 관리'}).click()
  await page.getByLabel('공지 제목').fill('브라우저 검증 공지')
  await page.getByLabel('공지 내용').fill('예시 공지 본문')
  await page.getByRole('button',{name:'공지 저장'}).click()
  await page.goto('notice/')
  await page.getByRole('link',{name:/브라우저 검증 공지/}).click()
  await expect(page.getByText('예시 공지 본문')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading',{name:'공지사항'})).toBeVisible()
  await page.goForward()
  await expect(page.getByText('예시 공지 본문')).toBeVisible()
  await page.goto('members/')
  page.once('dialog',dialog=>dialog.accept())
  await page.getByRole('button',{name:'데모 데이터 초기화'}).click()
  await page.goto('notice/')
  await expect(page.getByText('브라우저 검증 공지')).toHaveCount(0)
})
test('keyboard gallery, notice filter, organization and board',async({page})=>{
  await page.goto('gallery/')
  await page.locator('.gallery-grid button').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByText('문화 · 2 / 6')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.goto('notice/')
  await page.getByLabel('공지 검색').fill('일치하지 않는 문구')
  await expect(page.getByText('해당하는 공지가 없습니다.')).toBeVisible()
  await page.goto('about/')
  await page.getByRole('button',{name:/화야 CCO/}).click()
  await expect(page.getByText('회원 간 소통 및 교류 활성화',{exact:true})).toBeVisible()
  await page.goto('members/')
  await page.getByRole('button',{name:'MEMBER',exact:true}).click()
  await page.goto('board/')
  await page.getByLabel('제목',{exact:true}).fill('활동 후기 제안')
  await page.getByLabel('내용',{exact:true}).fill('<b>문자 그대로 표시</b>')
  await page.getByRole('button',{name:'글 저장'}).click()
  await expect(page.getByText('<b>문자 그대로 표시</b>')).toBeVisible()
  await page.getByLabel('댓글',{exact:true}).fill('좋습니다')
  await page.getByRole('button',{name:'댓글 등록'}).click()
  await expect(page.getByText('좋습니다',{exact:true})).toBeVisible()
})
test('mobile navigation and brand intro',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('./',{waitUntil:'domcontentloaded'})
  await page.getByRole('button',{name:'인트로 건너뛰기'}).click()
  await page.getByRole('button',{name:'메뉴 열기'}).click()
  await page.getByRole('navigation',{name:'주 메뉴'}).getByRole('link',{name:'SCHEDULE'}).click()
  await expect(page.getByRole('heading',{name:'활동 일정'})).toBeVisible()
  await page.goto('./')
  await expect(page.getByRole('button',{name:'인트로 건너뛰기'})).toHaveCount(0)
})
test('gallery visibility can be managed from the demo admin',async({page})=>{
  await page.goto('members/')
  await page.getByRole('button',{name:'ADMIN',exact:true}).click()
  await page.goto('admin/')
  await page.getByRole('button',{name:'갤러리 관리'}).click()
  const form=page.locator('form').filter({has:page.getByRole('heading',{name:'TRAVEL',exact:true})})
  await form.getByLabel('사진 공개').uncheck()
  await form.getByRole('button',{name:'사진 설정 저장'}).click()
  await page.goto('gallery/')
  await expect(page.locator('.gallery-grid button')).toHaveCount(5)
  await expect(page.getByRole('button',{name:'여행',exact:true})).toHaveCount(0)
})

test('all standalone pages survive refresh, and demo areas disclose their data',async({page})=>{
  await page.goto('members/')
  await expect(page.getByText('가상 회원 데이터가 이 브라우저에 저장됩니다.',{exact:false})).toBeVisible()
  await page.getByRole('button',{name:'ADMIN',exact:true}).click()
  for(const route of routes){
    await page.goto(route?route+'/':'./')
    const heading=await page.locator('h1').innerText()
    const refreshed=await page.reload()
    expect(refreshed?.status()).toBe(200)
    await expect.poll(()=>page.locator('h1').innerText()).toBe(heading)
    if(route==='finance')await expect(page.getByText('예시 재정 데이터',{exact:false})).toBeVisible()
    if(route==='admin')await expect(page.getByText('가상 데이터로 공지, 일정과 회원 정보를 관리하세요.')).toBeVisible()
  }
  await page.goto('./')
  const hero=await page.locator('.hero-photo').evaluate(element=>{
    const url=getComputedStyle(element).backgroundImage.slice(5,-2)
    const image=new Image()
    image.src=url
    return image.decode().then(()=>image.naturalWidth)
  })
  expect(hero).toBeGreaterThan(0)
})

test('community leadership shows all three roles, updates links and preserves demo authorization',async({page})=>{
  await page.goto('about/')
  const section=page.getByRole('region',{name:'FRONTIER를 함께 만들어가는 사람들'})
  const leader=section.getByRole('button',{name:/제이 모임장/})
  const finance=section.getByRole('button',{name:/성심국 재무담당/})
  const community=section.getByRole('button',{name:/화야 CCO/})
  const detail=section.locator('#leaders-detail')
  await expect(section.getByRole('button')).toHaveCount(3)
  await expect(leader).toHaveAttribute('aria-pressed','true')
  await expect(detail.getByText('FRONTIER 운영 총괄',{exact:true})).toBeVisible()
  await expect(section.getByText('FRONTIER MEMBERS',{exact:true})).toBeVisible()
  await finance.focus()
  await page.keyboard.press('Enter')
  await expect(finance).toBeFocused()
  await expect(finance).toHaveAttribute('aria-pressed','true')
  await expect(leader).toHaveAttribute('aria-pressed','false')
  await expect(detail.getByText('활동비 및 공동 지출 정산',{exact:true})).toBeVisible()
  await expect(section.locator('.leaders-branch-left[data-active="true"]')).toHaveCount(2)
  await expect(section.locator('.leaders-branch-right[data-active="true"]')).toHaveCount(0)
  await page.keyboard.press('Tab')
  await expect(community).toBeFocused()
  await page.keyboard.press('Space')
  await expect(community).toHaveAttribute('aria-pressed','true')
  await expect(detail.getByText('신규 회원의 적응 및 참여 지원',{exact:true})).toBeVisible()
  await expect(detail.getByText('Chief Community Officer',{exact:true})).toBeVisible()
  await expect(section.locator('.leaders-branch-right[data-active="true"]')).toHaveCount(2)
  await expect(section.locator('.leaders-branch-left[data-active="true"]')).toHaveCount(0)
  await expect(detail.locator('article')).toHaveCSS('animation-name','none')
  await page.goto('admin/')
  await expect(page.getByText('이 화면을 이용하려면 데모 권한을 선택해 주세요.')).toBeVisible()
})

test('leadership cards and connectors are aligned on narrow and desktop screens',async({page},testInfo)=>{
  await page.goto('about/')
  const section=page.getByRole('region',{name:'FRONTIER를 함께 만들어가는 사람들'})
  for(const width of [1440,390,360]){
    await page.setViewportSize({width,height:900})
    for(const name of [/제이 모임장/,/성심국 재무담당/,/화야 CCO/]){
      const card=section.getByRole('button',{name})
      await card.click()
      await expect(card).toHaveAttribute('aria-pressed','true')
      const bounds=await section.evaluate(el=>{
        const cards=[...el.querySelectorAll<HTMLButtonElement>('.leaders-card')]
        const members=el.querySelector('.leaders-members')!.getBoundingClientRect()
        const stem=el.querySelector('.leaders-stem')!.getBoundingClientRect()
        const [a,b,c]=cards.map(x=>x.getBoundingClientRect())
        const left=el.querySelector('.leaders-branch-left')!.getBoundingClientRect()
        const right=el.querySelector('.leaders-branch-right')!.getBoundingClientRect()
        return {
          within: cards.every(x=>x.scrollWidth<=x.clientWidth+1 && x.scrollHeight<=x.clientHeight+1),
          alignment: Math.abs(a.x+a.width/2-stem.x)<3 && Math.abs(b.x+b.width/2-left.x)<3 && Math.abs(c.x+c.width/2-right.right)<3 && Math.abs(members.x+members.width/2-stem.x)<3,
          rows: a.bottom<b.top && Math.abs(b.top-c.top)<1 && b.bottom<members.top,
          overflow: document.documentElement.scrollWidth>innerWidth,
        }
      })
      expect(bounds).toEqual({within:true,alignment:true,rows:true,overflow:false})
    }
    await section.getByRole('button',{name:/제이 모임장/}).click()
    await page.evaluate(()=>document.fonts.ready)
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.screenshot({path:testInfo.outputPath(`about-${width}.png`),fullPage:true,animations:'disabled'})
  }
})

test('mobile touch selects a leader and the demo organization settings remain independent',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,hasTouch:true,isMobile:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
  try{
    const page=await context.newPage()
    await page.goto('about/')
    await page.getByRole('button',{name:/화야 CCO/}).tap()
    await expect(page.locator('#leaders-detail').getByText('회원 의견 수렴',{exact:true})).toBeVisible()
    await page.goto('members/')
    await page.getByRole('button',{name:'ADMIN',exact:true}).tap()
    await page.goto('admin/')
    await page.getByRole('button',{name:'홈페이지 설정'}).tap()
    await page.getByLabel('데모 조직 소개 1',{exact:true}).fill('데모 설정 검증')
    await page.getByRole('button',{name:'설정 저장'}).tap()
    await page.reload()
    await page.getByRole('button',{name:'홈페이지 설정'}).tap()
    await expect(page.getByLabel('데모 조직 소개 1',{exact:true})).toHaveValue('데모 설정 검증')
    await page.goto('about/')
    await expect(page.getByText('데모 설정 검증',{exact:true})).toHaveCount(0)
    await expect(page.getByRole('button',{name:/제이 모임장/})).toBeVisible()
  }finally{await context.close()}
})
