export const landscapes=['창가의 빛','아침 파도','소나무 언덕','달빛 설산']
export type Exchange={want:string;give:string;guess:string;reason:string}
export const events=[
 {title:'오후 3시, 결과지',quote:'“오래 준비한 시험에 떨어졌어.”',touch:'결과지 펴기',options:['듣기','원인 정리','함께 걷기','저녁에 다시 묻기']},
 {title:'오후 6시, 멈춘 알림',quote:'며칠간 답이 없었습니다.',touch:'휴대폰 켜기',options:['짧은 안부','전화','기다리기','만남 제안']},
 {title:'밤 8시, 어긋난 약속',quote:'만나기로 한 사람이 늦었습니다.',touch:'시계 돌리기',options:['사과부터','사정 듣기','일정 다시 정하기','잠시 진정하기']},
 {title:'밤 10시, 빗속의 정류장',quote:'“오늘은 그냥 걷고 싶어.”',touch:'우산 펴기',options:['옆에 서기','길을 비켜주기','무엇이 편한지 묻기','다음 날 안부 묻기']}
]
export function compare(a:Exchange,b:Exchange,x:string,y:string){return x+'의 제안 ‘'+(a.give||'생략')+'’ ↔ '+y+'의 바람 ‘'+(b.want||'생략')+'’'}
