"use client";

import { useState, useMemo } from "react";
import type { SPLExercise } from "@/lib/types";
import { runSPL, getDataset } from "@/lib/exercises/splSim";
import { Play, CheckCircle2, Target } from "lucide-react";
import clsx from "clsx";

interface Props {
  exercise: SPLExercise;
  onSolved: () => void;
  alreadyCompleted?: boolean;
}

export function SPLExerciseView({ exercise, onSolved, alreadyCompleted }: Props) {
  const dataset = useMemo(() => getDataset(exercise.dataset), [exercise.dataset]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [solved, setSolved] = useState(!!alreadyCompleted);

  const run = () => {
    setError(null);
    try {
      const r = runSPL(query, dataset);
      setResults(r);
      // check expects
      const lower = query.toLowerCase();
      const ok = exercise.expects.every((kw) => lower.includes(kw.toLowerCase()));
      if (ok && r.length > 0 && !solved) {
        setSolved(true);
        onSolved();
      }
    } catch (e: any) {
      setError(e.message);
      setResults(null);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="border-b border-border bg-bg-surface px-4 py-2">
        <div className="text-[10px] uppercase tracking-ops text-cyber-amber flex items-center gap-1">
          <Target className="h-3 w-3" /> SPL Practice (Splunk-flavor simulator)
        </div>
        <div className="text-sm text-ink">Dataset: {exercise.dataset}</div>
      </div>
      <div className="border-b border-border bg-bg-surface px-4 py-2">
        <ul className="space-y-0.5">
          {exercise.goals.map((g, i) => (
            <li key={i} className="text-xs text-ink-muted">
              <span className="text-cyber-green font-mono mr-1.5">▸</span>
              {g}
            </li>
          ))}
        </ul>
      </div>
      <div className="px-4 py-3 border-b border-border bg-bg-base">
        <div className="text-[10px] uppercase tracking-ops text-ink-muted mb-1">SPL Query</div>
        <div className="flex gap-2">
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='e.g. search action="failure" | stats count by user | sort -count'
            className="flex-1 rounded border border-border bg-bg-surface px-3 py-2 text-sm font-mono text-cyber-blue resize-none h-20 outline-none focus:border-cyber-blue/50"
          />
          <button
            onClick={run}
            className="self-stretch flex items-center gap-1.5 rounded border border-cyber-green/40 bg-cyber-green/10 px-3 text-sm text-cyber-green hover:bg-cyber-green/20"
          >
            <Play className="h-3.5 w-3.5" /> Run
          </button>
        </div>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto bg-bg-base">
        {error && <div className="m-4 rounded border border-cyber-red/40 bg-cyber-red/10 p-3 text-sm text-cyber-red">{error}</div>}
        {results && results.length > 0 && (
          <div className="p-4">
            <div className="text-xs text-ink-muted mb-2">{results.length} result{results.length !== 1 && "s"}</div>
            <div className="overflow-x-auto rounded border border-border">
              <table className="text-xs font-mono w-full">
                <thead className="bg-bg-surface">
                  <tr>
                    {Object.keys(results[0]).map((k) => (
                      <th key={k} className="px-3 py-1.5 text-left text-cyber-green border-b border-border">
                        {k}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.slice(0, 100).map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-bg-surface" : ""}>
                      {Object.keys(results[0]).map((k) => (
                        <td key={k} className="px-3 py-1 text-ink border-b border-border/40">
                          {String(row[k] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {results && results.length === 0 && (
          <div className="m-4 rounded border border-border bg-bg-surface p-3 text-sm text-ink-muted">
            No results — refine your query.
          </div>
        )}
      </div>
      <div className="border-t border-border bg-bg-surface px-4 py-1.5 flex items-center justify-end">
        {solved ? (
          <span className={clsx("flex items-center gap-1 text-xs text-cyber-green")}>
            <CheckCircle2 className="h-3.5 w-3.5" /> Goals achieved
          </span>
        ) : (
          <span className="text-xs text-ink-muted">
            Required terms: {exercise.expects.map((e) => `\`${e}\``).join(", ")}
          </span>
        )}
      </div>
    </div>
  );
}
