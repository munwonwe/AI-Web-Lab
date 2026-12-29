import { operating, daily } from './engine.mjs'
import { link, button, esc, won } from './ui.mjs'
import { industries, hints } from './state.mjs'

export function welcome(shop,view){
 const sample=shop.demo
 const result=operating(shop)
 const industry=industries.includes(view.homeIndustry)?view.homeIndustry:'카페·디저트'
 return `<header class="landing-top"><a class="landing-brand" href="#welcome"><img data-brand-target src="./dist/pig.svg" width="42" height="42" alt=""><span><b>사장님 계산기</b><small>Business Toolbox</small></span></a>
  <div class="actions">${button(view.theme==='dark'?'라이트 모드':'다크 모드','theme',view.theme==='dark'?'sun':'moon','subtle')}${link('대시보드','home','home')}</div></header>
 <section class="landing-hero">
  <div class="landing-copy"><h1>가게 손익 한눈에 보기</h1><p class="landing-summary">매출과 비용을 입력하면 손익분기점과 하루에 필요한 매출을 계산합니다.</p>
   <div class="actions">${button('내 가게 시작하기','new','plus','primary')}${sample?link('샘플 가게 체험','home','shop','landing-secondary'):button('샘플 가게 체험','demo','shop','landing-secondary')}</div>
   ${link('계산기 바로 사용하기','break','target','landing-text-link')}
  </div>
  <section class="ledger" aria-label="선택한 가게의 손익">
   <h2>${esc(shop.name)} <small>${sample?'가상 예시':'선택한 가게'} · ${esc(shop.profile.month)}</small></h2>
   <dl>
    <div><dt>월 매출</dt><dd>${won(result?.revenue)}</dd></div>
    <div><dt>예상 영업이익</dt><dd>${won(result?.profit)}</dd></div>
    <div><dt>월 손익분기점</dt><dd>${won(result?.breakeven,true)}</dd></div>
    <div><dt>하루 최소 매출</dt><dd>${won(daily(result?.breakeven,shop.profile.days),true)}</dd></div>
   </dl>
  </section>
 </section>
 <section class="landing-section"><div><h2>업무 바로가기</h2></div>
 <div class="task-directory">
 ${[['지금 얼마를 남기고 있나요?','매출·지출을 기록하고 일자별 실적과 손익을 확인하세요.','sales','calendar','오늘의 장사'],['어떤 상품이 이익을 만드나요?','재료를 한 번 등록하고 여러 레시피의 원가와 판매 기여도를 비교하세요.','materials','cube','원재료 · 레시피'],['가격이 달라지면 어떻게 되나요?','판매량과 가격 조합을 히트맵으로 비교해 보세요.','sensitivity','slider','민감도 분석'],['최소 얼마를 팔아야 하나요?','매출과 고정비로 손익분기점을 계산하세요.','break','target','손익분기점'],['현금은 언제 부족해지나요?','카드·배달 입금과 납부 일정을 함께 보세요.','cashflow','wallet','현금흐름'],['언제 다시 발주해야 하나요?','재고 수량과 폐기 손실을 확인하세요.','stock','stock','재고 · 폐기'],['근무시간이 어떻게 쓰이나요?','시간대별 매출과 기록 급여를 비교하세요.','workforce','people','근무 기록'],['신고와 지원 사업은 어디서 보나요?','세무·노무·정책자금 공식 안내를 찾으세요.','guides','guide','정보센터']].map(([title,desc,route,,cta])=>`<a href="#${route}" title="${title}"><strong>${cta} →</strong><span>${desc}</span></a>`).join('')}
 </div></section>
 <section class="landing-section land-industry"><div><h2>업종에 맞게 시작하세요</h2><label class="mx-control"><span>예시 업종</span><select data-mx="homeIndustry">${industries.slice(0,-1).map(v=>`<option ${v===industry?'selected':''}>${esc(v)}</option>`).join('')}</select></label></div><div><h3>${esc(industry)}에서 먼저 기록할 항목</h3><p>${esc(hints[industries.indexOf(industry)])}</p><ol><li>가게와 업종을 선택해요.</li><li>월 매출과 비용부터 입력해요.</li><li>일별 기록을 쌓고 목표와 비교해요.</li></ol><div class="actions">${link('매출 기록','sales','calendar')}${link('업종별 운영 분석',industry.includes('배달')||industry==='온라인 쇼핑몰'?'channels':industries.indexOf(industry)<9?'materials':'workforce','chart')}</div></div></section>
 <section class="landing-section landing-faq"><h2>자주 묻는 질문</h2><details><summary>입력한 매출은 어디에 저장되나요?</summary><p>지금 사용 중인 브라우저에 저장돼요. 기기나 주소를 바꿀 때는 JSON으로 백업하고 복원할 수 있어요.</p></details><details><summary>기존 가게 데이터는 어떻게 불러오나요?</summary><p>같은 주소·브라우저에서는 대시보드로 바로 이동해요. 다른 기기에서는 가져오기 · 백업에서 이전 JSON을 복원하세요.</p></details><details><summary>이번 버전에는 무엇이 추가됐나요?</summary><p>v3.1에서는 현금흐름과 정산을 7·30·60·90일 단위로 전망하고, 가격·광고·비용 절감 효과를 비교할 수 있어요.</p></details></section>`
}
