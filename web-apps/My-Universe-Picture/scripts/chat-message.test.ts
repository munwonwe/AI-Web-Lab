import { describe, expect, it } from "vitest";
import { composeChatMessage } from "../src/features/chat/message.ts";

describe("optional Attic AI request context",()=>{
  const previous=[{question:"센서의 종류는?",answer:"온도 센서와 거리 센서가 있습니다."}];
  it("keeps the existing message-only contract by default",()=>{
    expect(composeChatMessage("안녕하세요",previous,false,"default")).toEqual({message:"안녕하세요",includedExchanges:0,styleIncluded:false});
  });
  it.each([
    ["오늘 하루 어땠나요?", "friendly"],
    ["요즘 생각이 많아요", "friendly"],
    ["모터 PWM을 설명해 주세요", "concise"],
    ["회로를 어떻게 공부할까요?", "learning"],
  ] as const)("adds the requested response guidance for %s",(question,style)=>{
    const result=composeChatMessage(question,previous,false,style);
    expect(result.message).toContain(question);
    expect(result.message).not.toContain(previous[0].question);
    expect(result.styleIncluded).toBe(true);
  });
  it("includes only the last two exchanges following explicit opt-in",()=>{
    const old={question:"오래된 질문",answer:"오래된 답변"};
    const result=composeChatMessage("그중 하나를 설명해 주세요",[old,...previous,{question:"거리 센서?",answer:"초음파 방식도 있습니다."}],true,"learning");
    expect(result.message).not.toContain(old.question);
    expect(result.message).toContain(previous[0].question);
    expect(result.message).toContain("그중 하나를 설명해 주세요");
    expect(result.includedExchanges).toBe(2);
    expect(result.message.length).toBeLessThanOrEqual(1000);
  });
  it("keeps context opt-in independent from the requested tone",()=>{
    const result=composeChatMessage("어디부터 시작하죠?",previous,false,"friendly");
    expect(result.message).toContain("현실적인 선택지");
    expect(result.message).not.toContain(previous[0].answer);
  });
  it("does not truncate the current question when the budget is exhausted",()=>{
    const question="가".repeat(1000);
    expect(composeChatMessage(question,previous,true,"friendly")).toEqual({message:question,includedExchanges:0,styleIncluded:false});
  });
});
