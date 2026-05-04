"use client";

import { useState } from "react";
import type { QuizExercise } from "@/lib/types";
import { CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import clsx from "clsx";

interface Props {
  exercise: QuizExercise;
  onSolved: () => void;
  alreadyCompleted?: boolean;
}

export function QuizExerciseView({ exercise, onSolved, alreadyCompleted }: Props) {
  const [answers, setAnswers] = useState<(number | null)[]>(
    () => exercise.questions.map(() => null),
  );
  const [submitted, setSubmitted] = useState(!!alreadyCompleted);

  const allAnswered = answers.every((a) => a !== null);
  const score = answers.reduce<number>(
    (acc, a, i) => acc + (a === exercise.questions[i].answer ? 1 : 0),
    0,
  );
  const total = exercise.questions.length;
  const passed = submitted && score === total;

  const submit = () => {
    setSubmitted(true);
    if (score === total) onSolved();
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="border-b border-border bg-bg-surface px-4 py-2">
        <div className="text-[10px] uppercase tracking-ops text-cyber-green">Knowledge Check</div>
        <div className="text-sm text-ink">
          Answer all {total} questions correctly to advance
          {submitted && (
            <span className={clsx("ml-2", passed ? "text-cyber-green" : "text-cyber-red")}>
              ({score}/{total})
            </span>
          )}
        </div>
      </div>
      <div className="p-5 lg:p-6 space-y-5 flex-1">
        {exercise.questions.map((q, qi) => {
          const userAns = answers[qi];
          return (
            <div key={qi} className="rounded border border-border bg-bg-surface p-4">
              <div className="text-sm font-medium text-ink mb-3">
                <span className="text-cyber-green font-mono mr-2">Q{qi + 1}.</span>
                {q.prompt}
              </div>
              <div className="space-y-2">
                {q.options.map((opt, oi) => {
                  const selected = userAns === oi;
                  const correct = submitted && oi === q.answer;
                  const wrong = submitted && selected && oi !== q.answer;
                  return (
                    <button
                      key={oi}
                      onClick={() => {
                        if (submitted && passed) return;
                        const next = [...answers];
                        next[qi] = oi;
                        setAnswers(next);
                      }}
                      className={clsx(
                        "block w-full rounded border px-3 py-2 text-left text-sm transition-colors",
                        correct
                          ? "border-cyber-green/40 bg-cyber-green/10 text-cyber-green"
                          : wrong
                            ? "border-cyber-red/40 bg-cyber-red/10 text-cyber-red"
                            : selected
                              ? "border-cyber-blue/40 bg-cyber-blue/10 text-cyber-blue"
                              : "border-border bg-bg-elevated text-ink hover:bg-bg-base",
                      )}
                    >
                      <span className="font-mono text-xs mr-2">{String.fromCharCode(65 + oi)}.</span>
                      {opt}
                      {correct && <CheckCircle2 className="inline ml-2 h-4 w-4" />}
                      {wrong && <XCircle className="inline ml-2 h-4 w-4" />}
                    </button>
                  );
                })}
              </div>
              {submitted && q.explanation && (
                <div className="mt-3 text-xs text-ink-muted border-l-2 border-cyber-blue/40 pl-3">
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
        <div className="flex items-center justify-end gap-3">
          {submitted && !passed && (
            <button
              onClick={() => {
                setSubmitted(false);
                setAnswers(exercise.questions.map((_, i) => (answers[i] === exercise.questions[i].answer ? answers[i] : null)));
              }}
              className="rounded border border-border px-4 py-1.5 text-sm text-ink-muted hover:text-ink"
            >
              Retry
            </button>
          )}
          {!passed && (
            <button
              onClick={submit}
              disabled={!allAnswered}
              className={clsx(
                "flex items-center gap-1 rounded border px-4 py-1.5 text-sm",
                allAnswered
                  ? "border-cyber-green/40 bg-cyber-green/10 text-cyber-green hover:bg-cyber-green/20"
                  : "border-border bg-bg-surface text-ink-dim cursor-not-allowed",
              )}
            >
              Submit <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
