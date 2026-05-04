"use client";

import { useState } from "react";
import type { PCAPExercise } from "@/lib/types";
import { ExternalLink, CheckCircle2, ArrowRight } from "lucide-react";
import clsx from "clsx";

interface Props {
  exercise: PCAPExercise;
  onSolved: () => void;
  alreadyCompleted?: boolean;
}

export function PCAPExerciseView({ exercise, onSolved, alreadyCompleted }: Props) {
  const [answers, setAnswers] = useState<string[]>(() => exercise.questions.map(() => ""));
  const [submitted, setSubmitted] = useState(!!alreadyCompleted);

  const verdicts = exercise.questions.map((q, i) => {
    const u = answers[i].trim().toLowerCase();
    return u !== "" && u === q.answer.trim().toLowerCase();
  });
  const correctCount = verdicts.filter(Boolean).length;
  const passed = correctCount === exercise.questions.length;

  const submit = () => {
    setSubmitted(true);
    if (passed) onSolved();
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="border-b border-border bg-bg-surface px-4 py-2">
        <div className="text-[10px] uppercase tracking-ops text-cyber-blue">PCAP Analysis</div>
        <div className="text-sm text-ink">Open the capture in Wireshark and answer below</div>
      </div>
      <div className="p-5 lg:p-6 space-y-4 flex-1">
        <p className="text-sm text-ink-muted">{exercise.description}</p>
        <a
          href={exercise.pcapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded border border-cyber-blue/40 bg-cyber-blue/10 px-3 py-2 text-sm text-cyber-blue hover:bg-cyber-blue/20"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Download PCAP
        </a>
        <div className="space-y-3">
          {exercise.questions.map((q, i) => (
            <div key={i} className="rounded border border-border bg-bg-surface p-4">
              <div className="text-sm text-ink">
                <span className="text-cyber-green font-mono mr-1.5">Q{i + 1}.</span>
                {q.prompt}
              </div>
              <input
                value={answers[i]}
                onChange={(e) => {
                  const next = [...answers];
                  next[i] = e.target.value;
                  setAnswers(next);
                }}
                placeholder="Your answer"
                className={clsx(
                  "mt-2 w-full rounded border bg-bg-base px-3 py-1.5 text-sm font-mono",
                  submitted
                    ? verdicts[i]
                      ? "border-cyber-green/40 text-cyber-green"
                      : "border-cyber-red/40 text-cyber-red"
                    : "border-border text-ink",
                )}
              />
              {q.hint && !submitted && (
                <div className="mt-1 text-xs text-ink-muted">Hint: {q.hint}</div>
              )}
              {submitted && !verdicts[i] && (
                <div className="mt-1 text-xs text-cyber-amber">
                  Expected: <code className="font-mono">{q.answer}</code>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-end gap-3">
          {submitted && !passed && (
            <button
              onClick={() => setSubmitted(false)}
              className="rounded border border-border px-4 py-1.5 text-sm text-ink-muted hover:text-ink"
            >
              Try again
            </button>
          )}
          {!passed && (
            <button
              onClick={submit}
              className="flex items-center gap-1 rounded border border-cyber-green/40 bg-cyber-green/10 px-4 py-1.5 text-sm text-cyber-green hover:bg-cyber-green/20"
            >
              Submit <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
          {passed && (
            <span className="flex items-center gap-1 text-sm text-cyber-green">
              <CheckCircle2 className="h-4 w-4" /> All correct
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
