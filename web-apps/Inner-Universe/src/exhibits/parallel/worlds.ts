export const events=['좋아하는 일을 새로 배우기','멀리 떠나기','잠시 쉬기']
export const replies=['조금씩 시작하기','환경을 크게 바꾸기','약속을 정리한 뒤 시작하기']
export const studios=['아침의 공방','낯선 도시의 창','등불 아래 작업실']
export const first=[
 ['매주 수요일, 동네 공방에서 작은 찻잔을 빚습니다.','이삿짐보다 먼저 바닷가 학교에 목공 도구가 도착합니다.','진행하던 일을 인계하고 그림 수업의 첫 장을 펼칩니다.'],
 ['주말 첫차로 닿을 수 있는 마을에 동그라미를 칩니다.','한 달 살기를 신청한 도시에서 새 열쇠를 받습니다.','오래 맡아온 화단에 후임을 구하고 기차표를 삽니다.'],
 ['저녁 식사 후 휴대폰을 서랍에 넣고 천천히 걷습니다.','탁 트인 언덕의 작은 방으로 책 한 권만 가지고 갑니다.','맡아 둔 원고를 마치고 달력에서 다음 두 주를 비웁니다.']
]
export const costs=['평일 저녁이 한 시간밖에 남지 않았어요.','새 동네의 첫 주말, 아는 얼굴이 없어요.','비워 둔 달력에 새로운 부탁이 들어왔어요.']
export const slots=[['수요일 한 시간','저녁 식탁'],['동네 모임','강가 벤치'],['빈 토요일','친구와의 점심']]
export const speech=[
 ['수요일 한 시간은 지켰어. 완성까지는 두 계절이 더 걸렸어.','저녁을 함께 먹었어. 혼자 해보던 일은 주말로 옮겼어.'],
 ['먼저 인사할 이웃이 생겼어. 강변을 익히는 일은 미뤘어.','나만의 산책길을 찾았어. 동네 모임에는 늦게 합류했어.'],
 ['토요일에 늦잠을 잤어. 부탁을 들어주려면 다음 달까지 기다려야 했어.','친구와 마주 앉았어. 내게 쓸 시간은 다음 주로 넘겼어.']
]
export const souvenirs=['달력 한 칸','초대장','작은 지도']
export const order=(center:number)=>[(center+2)%3,center,(center+1)%3]
const loop=(n:number,f:(i:number)=>string)=>Array.from({length:n},(_,i)=>f(i)).join('')
export function room(i:number,season:number,mark:number){
 const [wall,sky,wood,light]=[['#a17151','#ffa777','#502d25','#fff8c7'],['#23606c','#569ca5','#0d2531','#c5f8dd'],['#713831','#ba5943','#311d29','#ffc674']][i]
 const id='pw'+i
 const leaf=['#f6b48e','#869a65','#d97f44','#fff5d7'][season]
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 370"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${light}"/></linearGradient><radialGradient id="${id}l"><stop stop-color="${light}" stop-opacity=".85"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient></defs>
 <rect width="320" height="370" fill="${wall}"/><path d="M0 0h320L110 310H0Z" fill="${wood}" opacity=".42"/>
 <rect x="33" y="22" width="254" height="246" fill="${wood}"/><rect x="43" y="31" width="234" height="223" fill="url(#${id})"/>
 <circle cx="${92+season*39}" cy="${60+season*17}" r="35" fill="${light}"/><circle cx="${92+season*39}" cy="${60+season*17}" r="94" fill="url(#${id}l)"/>
 ${i===1?loop(13,j=>`<rect x="${43+j*18}" y="${110+j*37%80}" width="18" height="126" fill="${j%2?wall:wood}" opacity=".73"/>${loop(5,k=>`<path stroke="${light}" stroke-width="4" d="M${48+j*18} ${122+j*37%80+12*k}h5"/>`)}`):`<path d="M43 170L112 107L187 181L233 142L277 169V256H43Z" fill="${wall}" opacity=".57"/><path d="M43 198Q156 139 277 194V260H43Z" fill="${wall}"/>`}
 <path d="M44 237l43-70l5-78m-12 93l72-61" stroke="${wood}" stroke-width="5" fill="none"/>
 ${loop(48,j=>`<ellipse cx="${52+j*37%112}" cy="${95+Math.sin(j)*39+j%16}" rx="${season===3?2:5}" ry="${season===3?2:10}" fill="${leaf}" opacity=".8" transform="rotate(${j*13%35} 102 110)"/>`)}
 <path d="M161 27V266M40 101H278M30 259H290" stroke="${wood}" stroke-width="9"/>
 <path d="M0 284H320V370H0Z" fill="${wood}"/><path d="M33 284H286L218 370H0V324Z" fill="${light}" opacity=".32"/>
 <path d="M168 298L289 300L268 345L139 335Z" fill="#f6ddbd"/><path d="M181 309L264 312M175 316L244 319M165 324L256 329" stroke="${wall}" stroke-width="2"/>
 <ellipse cx="111" cy="321" rx="48" ry="10" fill="${wood}" opacity=".72"/>
 <circle cx="126" cy="290" r="17" fill="none" stroke="#f8e2bc" stroke-width="7"/><path d="M67 269h60l-6 43q-25 17-48 0z" fill="#fff1d7"/><ellipse cx="97" cy="269" rx="30" ry="7" fill="#774231" stroke="#fff3db" stroke-width="4"/>
 <path d="M98 251q-16-10 0-22t0-25" stroke="#fff" opacity=".56" fill="none" stroke-width="4"/>
 ${i===2?`<path d="M260 0v92" stroke="#261623" stroke-width="4"/><circle cx="260" cy="112" r="84" fill="url(#${id}l)"/><circle cx="260" cy="108" r="14" fill="#fff6bc"/><path d="M225 108l26-34h18l26 34Z" fill="#4d2935"/>`:''}
 ${mark<0?'':`<g transform="translate(${mark?255:178} 316)"><circle r="15" fill="${wall}"/><path d="M0-10L3-2L10 0L2 2L0 10L-3 2L-10 0L-2-2Z" fill="${light}"/></g>`}
 </svg>`
}
export function postcard(center:number,marks:number[],gift:number){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 448"><rect width="1000" height="448" fill="#f7ead3"/>${order(center).map((i,j)=>room(i,j+1,marks[i]).replace('<svg ',`<svg width="320" height="370" x="${12+j*328}" y="12" `)).join('')}<g transform="translate(500 413)" stroke="#854b39" stroke-width="3" fill="none">${['<rect x="-20" y="-18" width="40" height="36"/><path d="M-20-6h40M-10-22v9M10-22v9M-5 5h10"/>','<rect x="-26" y="-16" width="52" height="32"/><path d="M-26-16L0 3L26-16"/>','<path d="M-30-13L-10-19L10-13L30-19V13L10 19L-10 13L-30 19ZM-10-19V13M10-13V19"/>'][gift]}</g></svg>`
}
