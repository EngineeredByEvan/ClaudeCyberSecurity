"use client";

import { useState } from "react";
import { useProgress } from "@/lib/progress";
import type { Lab } from "@/lib/types";
import { CheckCircle2, Circle, ChevronDown, ExternalLink, Clock, Wallet } from "lucide-react";
import clsx from "clsx";

export function LabsList({ labs }: { labs: Lab[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const completed = useProgress((s) => s.labsCompleted);
  const toggleLab = useProgress((s) => s.toggleLab);

  return (
    <div className="space-y-3">
      {labs.map((lab) => {
        const isOpen = !!open[lab.id];
        const done = completed.includes(lab.id);
        return (
          <div key={lab.id} className="rounded-lg border border-border bg-bg-surface overflow-hidden">
            <button
              onClick={() => setOpen((o) => ({ ...o, [lab.id]: !isOpen }))}
              className="w-full flex items-start gap-3 px-5 py-4 text-left hover:bg-bg-elevated"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLab(lab.id);
                }}
                className="mt-0.5"
              >
                {done ? (
                  <CheckCircle2 className="h-5 w-5 text-cyber-green" />
                ) : (
                  <Circle className="h-5 w-5 text-ink-dim hover:text-ink" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-ink">{lab.title}</h3>
                <p className="text-sm text-ink-muted mt-0.5">{lab.summary}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-ink-muted">
                  <span className="flex items-center gap-1">
                    <Wallet className="h-3 w-3" />
                    {lab.estCost}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />~{lab.estTimeHours} hours
                  </span>
                </div>
              </div>
              <ChevronDown
                className={clsx(
                  "h-4 w-4 text-ink-dim mt-1 transition-transform",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            {isOpen && (
              <div className="border-t border-border p-5 grid md:grid-cols-2 gap-5">
                <div>
                  <h4 className="text-xs uppercase tracking-ops text-cyber-green mb-2">Outcomes</h4>
                  <ul className="space-y-1 text-sm text-ink-muted">
                    {lab.outcomes.map((o, i) => (
                      <li key={i}>
                        <span className="text-cyber-green font-mono mr-1.5">▸</span>
                        {o}
                      </li>
                    ))}
                  </ul>

                  <h4 className="text-xs uppercase tracking-ops text-cyber-green mb-2 mt-4">Hardware</h4>
                  <ul className="space-y-1 text-sm">
                    {lab.hardware.map((h, i) => (
                      <li key={i} className="text-ink">
                        {h.url ? (
                          <a
                            href={h.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-cyber-blue hover:underline inline-flex items-center gap-1"
                          >
                            {h.name} <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          h.name
                        )}
                        {h.estCost && <span className="text-ink-muted text-xs"> · {h.estCost}</span>}
                      </li>
                    ))}
                  </ul>

                  <h4 className="text-xs uppercase tracking-ops text-cyber-green mb-2 mt-4">Software</h4>
                  <ul className="space-y-1 text-sm">
                    {lab.software.map((s, i) => (
                      <li key={i}>
                        {s.url ? (
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-cyber-blue hover:underline inline-flex items-center gap-1"
                          >
                            {s.name} <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          s.name
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs uppercase tracking-ops text-cyber-green mb-2">Steps</h4>
                  <ol className="space-y-2 text-sm">
                    {lab.steps.map((s, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-mono text-cyber-green text-xs mt-0.5 shrink-0">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="text-ink-muted">{s}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
