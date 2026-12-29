import { useState } from "react";
import type { Question } from "./content";
export function Speak({ value }: { value: string }) {
  if (!("speechSynthesis" in window)) return null;
  return (
    <button
      type="button"
      className="quiet"
      aria-label="Play English pronunciation"
      onClick={() => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(value);
        utterance.lang = "en-GB";
        window.speechSynthesis.speak(utterance);
      }}
    >
      ▷ Listen
    </button>
  );
}
export function Lesson({
  questions,
  onComplete,
  ko,
}: {
  questions: Question[];
  onComplete: () => void;
  ko: boolean;
}) {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState("");
  const [done, setDone] = useState(false);
  if (done)
    return (
      <div className="paper" role="status">
        ✓ {ko ? "미션 완료" : "Mission complete"}{" "}
        <a href="#/passport">{ko ? "여권 보기" : "View passport"}</a>
      </div>
    );
  const q = questions[step];
  const options = [...q.distractors];
  options.splice(step % 3, 0, q.answer);
  return (
    <div className="paper lesson">
      <p className="eyebrow">
        {step + 1} / {questions.length}
      </p>
      <progress max={questions.length} value={step + Number(choice === q.answer)} aria-label={ko ? "문제 진행" : "Quiz progress"}/>
      <h3 lang="en">{q.situation}</h3>
      {options.map((option) => (
        <button
          className={"answer " + (option === choice ? "selected" : "")}
          type="button"
          key={option}
          lang="en"
          aria-pressed={choice===option}
          onClick={() => setChoice(option)}
        >
          {option}
        </button>
      ))}
      {choice && (
        <p role="status">
          {choice === q.answer
            ? "✓ "
            : ko
              ? "다시 선택해 보세요. "
              : "Try again. "}
          {choice === q.answer && q.explanation}
        </p>
      )}
      {choice === q.answer && (
        <div className="actions">
          <Speak value={q.answer} />
          <button
            className="button"
            type="button"
            onClick={() => {
              if (step + 1 === questions.length) {
                onComplete();
                setDone(true);
              } else {
                setStep(step + 1);
                setChoice("");
              }
            }}
          >
            {step + 1 === questions.length
              ? ko
                ? "완료"
                : "Finish"
              : ko
                ? "다음"
                : "Next"}
          </button>
        </div>
      )}
    </div>
  );
}
