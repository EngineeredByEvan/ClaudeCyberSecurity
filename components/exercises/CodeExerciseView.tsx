"use client";

import { useState } from "react";
import type { CodeExercise } from "@/lib/types";
import { Play, CheckCircle2 } from "lucide-react";
import { runCode } from "@/lib/exercises/codeRunners";

interface Props {
  exercise: CodeExercise;
  onSolved: () => void;
  alreadyCompleted?: boolean;
}

export function CodeExerciseView({ exercise, onSolved, alreadyCompleted }: Props) {
  const [code, setCode] = useState(exercise.starter);
  const [output, setOutput] = useState<string>("");
  const [solved, setSolved] = useState(!!alreadyCompleted);

  const run = () => {
    const result = runCode(exercise.runner, code);
    setOutput(result.output);
    if (result.passed) {
      setSolved(true);
      onSolved();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-border bg-bg-surface px-4 py-2">
        <div className="text-[10px] uppercase tracking-ops text-cyber-amber">
          Code Exercise · {exercise.language}
        </div>
        <div className="text-sm text-ink">{exercise.testDescription}</div>
      </div>
      <div className="flex-1 flex flex-col min-h-0">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          className="flex-1 min-h-0 w-full bg-[#07090d] p-4 text-sm font-mono text-ink resize-none outline-none border-b border-border"
        />
        <div className="border-t border-border bg-bg-surface p-3 flex items-center justify-between">
          <button
            onClick={run}
            className="flex items-center gap-1.5 rounded border border-cyber-green/40 bg-cyber-green/10 px-3 py-1 text-sm text-cyber-green hover:bg-cyber-green/20"
          >
            <Play className="h-3.5 w-3.5" /> Run
          </button>
          {solved && (
            <span className="flex items-center gap-1 text-xs text-cyber-green">
              <CheckCircle2 className="h-3.5 w-3.5" /> Tests passed
            </span>
          )}
        </div>
        {output && (
          <pre className="bg-[#07090d] border-t border-border px-4 py-2 text-xs font-mono text-ink-muted whitespace-pre-wrap max-h-32 overflow-y-auto">
            {output}
          </pre>
        )}
      </div>
    </div>
  );
}
