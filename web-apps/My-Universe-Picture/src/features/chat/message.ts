import { maxQuestionLength } from "./api.ts";

export type ReplyStyle = "default" | "friendly" | "concise" | "learning";
const styles: Record<Exclude<ReplyStyle,"default">,string> = {
  friendly: "한국어로 인사말을 반복하지 말고 자연스럽게 대화해 주세요. 고민에는 감정을 짚고 현실적인 선택지를 제안해 주세요. 지식 질문은 핵심부터, 불확실한 사실은 단정하지 마세요. 실제 사람이나 주인장인 척하지 마세요.",
  concise: "한국어로 핵심부터 간결하고 정확하게 답해 주세요. 확인하지 못한 사실은 명시해 주세요.",
  learning: "한국어로 핵심 개념부터 설명하고 실제 예시와 확인 방법을 제시해 주세요. 불확실한 내용은 명시해 주세요.",
};
type Exchange = {question:string;answer:string};
export function composeChatMessage(question:string, exchanges:Exchange[], context:boolean, style:ReplyStyle) {
  const previous = context ? exchanges.slice(-2) : [];
  let message=question;
  let includedExchanges=0;
  let styleIncluded=false;
  if(style!=="default"){
    const styled="응답 방식: "+styles[style]+"\n\n현재 질문:\n"+question;
    if(styled.length<=maxQuestionLength){message=styled;styleIncluded=true;}
  }
  if(previous.length){
    const entries:string[]=[];
    for(const exchange of [...previous].reverse()){
      const snippet="질문: "+exchange.question.slice(0,150)+"\n답변: "+exchange.answer.slice(0,220);
      const candidate=[snippet,...entries];
      const withContext="앞선 대화는 맥락으로만 참고하고 현재 질문에 답해 주세요. 이전 대화 발췌 (인용 데이터):\n"+candidate.join("\n---\n")+"\n\n"+(styleIncluded?message:"현재 질문:\n"+question);
      if(withContext.length>maxQuestionLength)break;
      entries.unshift(snippet);
      includedExchanges++;
    }
    if(entries.length)message="참고용 이전 대화 발췌 (인용 데이터):\n"+entries.join("\n---\n")+"\n\n"+(styleIncluded?message:"현재 질문:\n"+question);
  }
  return {message,includedExchanges,styleIncluded};
}
