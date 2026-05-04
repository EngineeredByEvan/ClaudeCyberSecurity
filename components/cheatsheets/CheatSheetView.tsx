"use client";

import { useState } from "react";
import type { CheatSheet } from "@/content/cheatsheets";
import clsx from "clsx";

export function CheatSheetView({ sheets }: { sheets: CheatSheet[] }) {
  const [active, setActive] = useState(sheets[0]?.id);
  const sheet = sheets.find((s) => s.id === active) ?? sheets[0];
  return (
    <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6">
      <nav className="md:sticky md:top-20 self-start">
        <ul className="space-y-1">
          {sheets.map((s) => (
            <li key={s.id}>
              <button
                onClick={() => setActive(s.id)}
                className={clsx(
                  "w-full text-left rounded px-3 py-1.5 text-sm transition-colors border",
                  s.id === active
                    ? "border-cyber-green/40 bg-cyber-green/10 text-cyber-green"
                    : "border-transparent text-ink-muted hover:text-ink hover:bg-bg-elevated",
                )}
              >
                {s.title}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div>
        {sheet && (
          <>
            <h2 className="text-xl font-semibold">{sheet.title}</h2>
            <p className="text-sm text-ink-muted mb-4">{sheet.description}</p>
            <div className="space-y-5">
              {sheet.sections.map((sec, i) => (
                <section key={i} className="rounded-lg border border-border bg-bg-surface overflow-hidden">
                  <div className="bg-bg-elevated px-4 py-2 border-b border-border text-xs uppercase tracking-ops text-cyber-green">
                    {sec.title}
                  </div>
                  <table className="w-full text-sm">
                    <tbody>
                      {sec.rows.map((r, j) => (
                        <tr key={j} className="border-t border-border/40 first:border-t-0">
                          <td className="px-4 py-1.5 font-mono text-cyber-blue w-1/2">
                            {r.left}
                          </td>
                          <td className="px-4 py-1.5 text-ink-muted">{r.right}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
