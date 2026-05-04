"use client";

import { useState, useEffect } from "react";
import type { ExternalLabExercise } from "@/lib/types";
import { ExternalLink, CheckCircle2, Square, CheckSquare } from "lucide-react";

interface Props {
  exercise: ExternalLabExercise;
  onSolved: () => void;
  alreadyCompleted?: boolean;
}

export function ExternalLabView({ exercise, onSolved, alreadyCompleted }: Props) {
  const [checked, setChecked] = useState<boolean[]>(() => exercise.checklist.map(() => false));
  const allDone = checked.every(Boolean);

  useEffect(() => {
    if (allDone) onSolved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allDone]);

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="border-b border-border bg-bg-surface px-4 py-2">
        <div className="text-[10px] uppercase tracking-ops text-cyber-blue">External Lab</div>
        <div className="text-sm text-ink">{exercise.platform}</div>
      </div>
      <div className="p-5 lg:p-6 space-y-4 flex-1">
        <p className="text-sm text-ink-muted">{exercise.description}</p>
        <a
          href={exercise.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded border border-cyber-blue/40 bg-cyber-blue/10 px-3 py-2 text-sm text-cyber-blue hover:bg-cyber-blue/20"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Open lab in {exercise.platform}
        </a>
        <div className="rounded border border-border bg-bg-surface p-4">
          <div className="text-xs uppercase tracking-ops text-cyber-green mb-3">Checklist</div>
          <ul className="space-y-2">
            {exercise.checklist.map((step, i) => {
              const done = checked[i] || !!alreadyCompleted;
              return (
                <li key={i}>
                  <button
                    onClick={() => {
                      const next = [...checked];
                      next[i] = !next[i];
                      setChecked(next);
                    }}
                    className="flex items-start gap-2 w-full text-left text-sm hover:bg-bg-elevated rounded px-2 py-1"
                  >
                    {done ? (
                      <CheckSquare className="h-4 w-4 text-cyber-green shrink-0 mt-0.5" />
                    ) : (
                      <Square className="h-4 w-4 text-ink-dim shrink-0 mt-0.5" />
                    )}
                    <span className={done ? "text-ink-muted line-through" : "text-ink"}>{step}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        {allDone && (
          <div className="rounded border border-cyber-green/40 bg-cyber-green/10 p-3 text-sm text-cyber-green flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> Lab complete. Click Next to continue.
          </div>
        )}
      </div>
    </div>
  );
}
