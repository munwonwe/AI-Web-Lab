import { useEffect, useRef, useState, type FormEvent } from "react";
import { Copy, Send, RotateCcw, ShieldCheck, ExternalLink } from "lucide-react";
import { PageHeading } from "../components/Frame.tsx";
import { asset } from "../content.ts";
import { composeChatMessage, type ReplyStyle } from "../features/chat/message.ts";
import {
  allowedOrigin,
  askAttic,
  maxQuestionLength,
} from "../features/chat/api.ts";
import { AnswerMarkdown } from "../features/chat/AnswerMarkdown.tsx";
import {
  appendExchange,
  emptyHistory,
  loadHistory,
  saveHistory,
  type History,
} from "../features/chat/history.ts";
import { useTurnstile } from "../features/chat/turnstile.ts";
import "../styles/chat.css";

export default function Chat() {
  const enabled = window.location.origin === allowedOrigin;
  const operatingChat = allowedOrigin + "/AI-Web-Lab/My-Universe-Picture/#/chat";
  const challenge = useTurnstile(enabled);
  const [history, setHistory] = useState(loadHistory);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [verificationHint, setVerificationHint] = useState("");
  useEffect(() => {
    if (challenge.status !== "waiting" && challenge.status !== "loading")
      setVerificationHint("");
  }, [challenge.status]);
  const [storageError, setStorageError] = useState(false);
  const [withContext,setWithContext] = useState(false);
  const [replyStyle,setReplyStyle] = useState<ReplyStyle>("default");
  const activeRequest = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const exchanges =
    history.threads.find((thread) => thread.id === history.activeId)
      ?.exchanges ?? [];
  const outgoing = composeChatMessage(draft.trim(),exchanges,withContext,replyStyle);
  const needsRetry = challenge.status === "expired" || challenge.status === "timeout" || challenge.status === "error";
  const canSend = enabled && challenge.status === "ready";
  const actionLabel = pending ? "답변을 기다리는 중" : !enabled ? "운영 채팅 열기" : needsRetry ? "인증 다시 시작" : !canSend ? "보안 인증 확인" : error ? "다시 전송" : "전송";

  useEffect(
    () => () => {
      activeRequest.current?.abort();
    },
    [],
  );
  useEffect(() => {
    const box = log.current;
    if (!box) return;
    const last = box.lastElementChild;
    // Start long replies at the beginning, keeping short ones in view.
    const answer = last?.querySelector<HTMLElement>('article:last-child');
    box.scrollTop = answer && answer.offsetHeight > box.clientHeight
      ? answer.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 10
      : box.scrollHeight;
  }, [pending, history]);

  function updateHistory(next: History) {
    setHistory(next);
    const saved = saveHistory(next);
    setStorageError(!saved);
    return saved;
  }

  function changeThread(id: string | null) {
    updateHistory({ ...history, activeId: id });
    setDraft("");
    setError("");
    setNotice("");
    setWithContext(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (activeRequest.current || !question || question.length > maxQuestionLength) return;
    if (!enabled) {
      window.open(operatingChat, "_blank", "noopener,noreferrer");
      setNotice("운영 채팅에서 인증을 완료해 주세요. 이 탭의 질문은 복사해 옮길 수 있어요.");
      return;
    }
    if (needsRetry) {
      challenge.reset();
      setVerificationHint("보안 인증을 다시 시작했습니다. 인증을 완료한 뒤 질문을 보내 주세요.");
      return;
    }
    if (!canSend) {
      challenge.host.current?.focus();
      challenge.host.current?.scrollIntoView({block:"nearest"});
      setVerificationHint("아래 보안 인증을 완료하면 전송할 수 있어요. 질문은 그대로 유지됩니다.");
      return;
    }
    const token = challenge.consume();
    if (!token) {
      challenge.reset();
      setVerificationHint("보안 인증을 다시 시작했습니다. 인증 완료 후 보내 주세요.");
      return;
    }

    const controller = new AbortController();
    activeRequest.current = controller;
    setPending(question);
    setError("");
    setNotice("");
    try {
      const answer = await askAttic(outgoing.message, token, controller.signal);
      if (controller.signal.aborted) return;
      updateHistory(appendExchange(history, { question, answer }));
      setDraft("");
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(
          failure instanceof Error
            ? failure.message
            : "답변을 받지 못했습니다.",
        );
      }
    } finally {
      activeRequest.current = null;
      if (!controller.signal.aborted) {
        setPending("");
        challenge.reset();
      }
    }
  }

  async function copy(answer: string, label = "답변") {
    try {
      await navigator.clipboard.writeText(answer);
      setNotice(label+"을 복사했습니다.");
    } catch {
      setNotice(
        "클립보드에 복사할 수 없습니다. 답변을 직접 선택해 복사해 주세요.",
      );
    }
  }

  return (
    <>
      <PageHeading
        label="ATTIC AI"
        title="다락방 AI"
         description="따뜻한 차 한 잔과 함께 궁금한 것을 나눠보세요."
         art="cups.webp"
      />
      <section
        className="panel content-panel chat-panel"
        aria-label="Attic AI 채팅"
      >
        <div className="chat-intro"><img className="ai-avatar" src={asset("cozy/ai-avatar.webp")} alt="따뜻한 스탠드 모양 Attic AI"/><div><strong>Attic AI</strong><p>잠깐 쉬어 갈까요? 오늘 있었던 일부터 꺼내도 좋아요.</p></div></div>
        <div className="chat-toolbar actions">
          <button
            type="button"
            disabled={!!pending}
            onClick={() => changeThread(null)}
          >
            새 대화
          </button>
          <select
            aria-label="저장된 대화"
            disabled={!!pending}
            value={history.activeId ?? ""}
            onChange={(event) => changeThread(event.target.value || null)}
          >
            <option value="">새 대화</option>
            {history.threads.map((thread) => (
              <option key={thread.id} value={thread.id}>
                {thread.exchanges[0].question.slice(0, 42)}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!!pending || (!history.threads.length && !storageError)}
            onClick={() => {
              if (
                !window.confirm("이 브라우저에 저장된 모든 대화를 삭제할까요?")
              )
                return;
              if (updateHistory(emptyHistory))
                setNotice("저장된 대화를 삭제했습니다.");
              else setNotice("");
              setWithContext(false);
              setDraft("");
              setError("");
            }}
          >
            기록 삭제
          </button>
        </div>
        <p className="muted chat-hint">
          대화는 이 브라우저에 저장됩니다. 기본 설정에서는 현재 질문만 서버로 보냅니다.
        </p>
        <details className="chat-options">
          <summary>대화 설정</summary>
          <label><input type="checkbox" checked={withContext} disabled={!!pending} onChange={event=>setWithContext(event.target.checked)}/> 최근 대화도 함께 보내기 (선택)</label>
          <label>답변 방식 <select value={replyStyle} disabled={!!pending} onChange={event=>setReplyStyle(event.target.value as ReplyStyle)}><option value="default">기본</option><option value="friendly">따뜻한 대화</option><option value="concise">간결하고 정확하게</option><option value="learning">학습과 기술 설명</option></select></label>
          <p className="chat-hint">선택 시 이전 대화 일부와 답변 방식 요청이 서버로 전송됩니다. 개인적인 정보는 포함하지 않아도 됩니다.</p>
          <p className="chat-hint">전송 내용: 질문{outgoing.includedExchanges ? ` + 이전 대화 ${outgoing.includedExchanges}개 발췌` : ""}{outgoing.styleIncluded?" + 답변 방식":""} · {outgoing.message.length}/{maxQuestionLength}자</p>
        </details>
        {storageError && (
          <p role="alert" className="notice">
            브라우저 저장소를 수정할 수 없습니다. 기록이 저장되거나 삭제되지
            않았을 수 있습니다.
          </p>
        )}
        <div
          className="chat-log"
          ref={log}
          role="log"
          aria-label="대화 기록"
          tabIndex={0}
        >
          {!exchanges.length && !pending && (
            <div className="chat-empty"><img className="ai-avatar" src={asset("cozy/ai-avatar.webp")} alt=""/><p>어떤 이야기를 나눠볼까요?</p><div className="chat-topics" aria-label="대화 주제 예시">{["오늘 있었던 일을 얘기하고 싶어요.","잠깐 쉬어가고 싶어요.","빗소리는 왜 편안하게 들릴까요?","요즘 생각이 많아요."].map(topic=><button key={topic} type="button" disabled={Boolean(draft.trim())} onClick={()=>{setDraft(topic);input.current?.focus();}}>{topic}</button>)}</div></div>
          )}
          {exchanges.map(({ question, answer }, index) => (
            <div className="chat-exchange" key={index}>
              <article
                className="chat-message chat-question"
                aria-label="나의 질문"
              >
                <div className="chat-question-heading"><strong>나</strong><button type="button" onClick={()=>void copy(question,"질문")}><Copy size={13}/> 질문 복사</button></div>
                <p>{question}</p>
              </article>
              <article className="chat-message" aria-label="Attic AI 답변">
                <div className="chat-answer-heading">
                  <img className="ai-avatar" src={asset("cozy/ai-avatar.webp")} alt=""/>
                  <strong>Attic AI</strong>
                  <button type="button" onClick={() => void copy(answer)}>
                    <Copy size={14} /> 답변 복사
                  </button>
                </div>
                <AnswerMarkdown answer={answer} />
              </article>
            </div>
          ))}
          {pending && (
            <div className="chat-exchange">
              <article
                className="chat-message chat-question"
                aria-label="나의 질문"
              >
                <strong>나</strong>
                <p>{pending}</p>
              </article>
              <p className="chat-message chat-loading" role="status">
                답변을 만드는 중<span aria-hidden="true">…</span>
              </p>
            </div>
          )}
        </div>
        <p role="status" className="chat-feedback">
          {verificationHint || notice}
        </p>
        {error && (
          <p role="alert" className="notice">
            {error} <small>질문을 유지했어요. 보안 인증 완료 후 다시 전송할 수 있습니다.</small>
          </p>
        )}
        <form className="chat-form" onSubmit={(event) => void submit(event)}>
          <label htmlFor="chat-question">질문</label>
          <textarea
            ref={input}
            id="chat-question"
            rows={2}
            maxLength={maxQuestionLength}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            readOnly={!!pending}
            aria-describedby="chat-count chat-send-status"
            onKeyDown={event=>{
              if(event.key==="Enter" && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode!==229){
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="어떤 이야기든 편하게 적어 보세요."
          />
          <div className="chat-controls">
            <span id="chat-count" className="muted">
              {draft.length} / {maxQuestionLength}자
            </span>
            <button
              className="primary chat-send"
              type="submit"
              data-send-state={pending?"pending":canSend?"ready":!enabled?"preview":"verification"}
              disabled={!!pending || !draft.trim()}
              aria-describedby="chat-send-status"
            >
              {pending ? <span className="chat-spinner" aria-hidden="true"/> : !enabled ? <ExternalLink size={15}/> : needsRetry || error ? <RotateCcw size={15}/> : !canSend ? <ShieldCheck size={16}/> : <Send size={15}/>} {actionLabel}
            </button>
          </div>
          <p className="chat-key-hint">Enter {canSend?"전송":!enabled?"운영 채팅 열기":"인증 확인"} · Shift+Enter 줄바꿈</p>
          {enabled ? (
            <div className="chat-verification" data-challenge-status={challenge.status}>
              {pending ? <p id="chat-send-status" role="status">질문을 보냈습니다. 답변을 기다리고 있어요.</p> : challenge.status === "loading" ? (
                <p id="chat-send-status" role="status">보안 인증을 불러오는 중입니다. 인증 후 전송할 수 있어요.</p>
              ) : challenge.status === "waiting" ? (
                <p id="chat-send-status" role="status">보안 인증을 완료해 주세요. 아래 확인란이 표시되면 선택해 주세요.</p>
              ) : challenge.status === "ready" ? (
                <p id="chat-send-status" role="status">보안 인증 완료</p>
              ) : (
                <p id="chat-send-status" role="alert">
                  {challenge.status === "expired" ? "보안 인증이 만료되었습니다." : challenge.status === "timeout" ? "보안 인증 시간이 초과되었습니다." : "보안 인증을 완료하지 못했습니다."}
                  {challenge.status === "timeout" && " 일반 브라우저에서 인증 창의 연결 상태를 확인한 뒤 다시 시도해 주세요."}
                  {challenge.errorCode && <> (오류 코드: <code>{challenge.errorCode}</code>)</>}
                </p>
              )}
              <div ref={challenge.host} tabIndex={-1} className="chat-challenge-host" aria-label="Cloudflare 보안 인증" />
              {!pending && (needsRetry || challenge.status==="waiting") && (
                <button type="button" className="chat-retry-auth" onClick={challenge.reset}>인증 다시 시도</button>
              )}
            </div>
          ) : (
            <div className="chat-verification chat-preview-status">
              <p id="chat-send-status"><ExternalLink size={15}/> 로컬 미리보기 · 실제 질문 전송은 <a href={operatingChat} target="_blank" rel="noreferrer">운영 사이트</a>에서 가능합니다.</p>
              <p>운영 채팅에서 보안 인증 후 전송해 주세요. 이 미리보기에서 작성한 질문은 복사해서 옮길 수 있어요.</p>
              <button type="button" disabled={!draft.trim()} onClick={()=>void copy(draft,"질문")}><Copy size={14}/> 작성한 질문 복사</button>
            </div>
          )}
        </form>
      </section>
    </>
  );
}
