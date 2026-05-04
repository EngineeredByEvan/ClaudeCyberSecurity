"use client";

import { useEffect, useRef, useState } from "react";
import type { TerminalExercise } from "@/lib/types";
import { Shell } from "@/lib/terminal/shell";
import { CheckCircle2, RotateCcw, Target } from "lucide-react";
import clsx from "clsx";
import "@xterm/xterm/css/xterm.css";

interface Props {
  exercise: TerminalExercise;
  onSolved: () => void;
  alreadyCompleted?: boolean;
}

export function TerminalPane({ exercise, onSolved, alreadyCompleted }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const termRef = useRef<any>(null);
  const fitRef = useRef<any>(null);
  const shellRef = useRef<Shell | null>(null);
  const lineBufRef = useRef<string>("");
  const cursorPosRef = useRef<number>(0);
  const lastOutputRef = useRef<string>("");
  const historyIdxRef = useRef<number>(-1);
  const [solved, setSolved] = useState(!!alreadyCompleted);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let disposed = false;
    let resizeObs: ResizeObserver | null = null;

    (async () => {
      const xtermMod = await import("@xterm/xterm");
      const fitMod = await import("@xterm/addon-fit");
      if (disposed) return;

      const term = new xtermMod.Terminal({
        fontFamily: 'ui-monospace, "JetBrains Mono", monospace',
        fontSize: 13,
        cursorBlink: true,
        theme: {
          background: "#07090d",
          foreground: "#e6edf3",
          cursor: "#00ff9c",
          black: "#0a0e14",
          red: "#ff4d6d",
          green: "#00ff9c",
          yellow: "#ffb454",
          blue: "#5cc8ff",
          magenta: "#c792ea",
          cyan: "#5cc8ff",
          white: "#e6edf3",
        },
      });
      const fit = new fitMod.FitAddon();
      term.loadAddon(fit);
      term.open(containerRef.current!);
      try {
        fit.fit();
      } catch {
        /* element not laid out yet */
      }

      termRef.current = term;
      fitRef.current = fit;

      const shell = new Shell({
        fs: exercise.fs,
        cwd: exercise.cwd,
        user: exercise.user,
        host: exercise.host,
      });
      shellRef.current = shell;

      // banner
      if (exercise.banner) {
        for (const ln of exercise.banner.split("\n")) term.writeln(ln);
      } else {
        term.writeln("\x1b[1;32m== CyberPath Terminal ==\x1b[0m");
        term.writeln("\x1b[2;37mType `help` to list commands, `man <cmd>` for help.\x1b[0m");
      }

      const writePrompt = () => {
        const p = shell.prompt();
        term.write(`\x1b[1;32m${p}\x1b[0m`);
      };
      writePrompt();

      const refreshLine = () => {
        const buf = lineBufRef.current;
        const pos = cursorPosRef.current;
        const p = shell.prompt();
        term.write("\r\x1b[K");
        term.write(`\x1b[1;32m${p}\x1b[0m${buf}`);
        const moveLeft = buf.length - pos;
        if (moveLeft > 0) term.write(`\x1b[${moveLeft}D`);
      };

      term.onData((data: string) => {
        for (let i = 0; i < data.length; i++) {
          const ch = data[i];
          const code = ch.charCodeAt(0);

          // escape sequence (arrows etc.)
          if (ch === "\x1b") {
            const seq = data.slice(i, i + 3);
            if (seq === "\x1b[A") {
              // up
              const h = shell.state.history;
              if (h.length === 0) {
                i += 2;
                continue;
              }
              if (historyIdxRef.current === -1) historyIdxRef.current = h.length;
              historyIdxRef.current = Math.max(0, historyIdxRef.current - 1);
              lineBufRef.current = h[historyIdxRef.current] ?? "";
              cursorPosRef.current = lineBufRef.current.length;
              refreshLine();
              i += 2;
              continue;
            }
            if (seq === "\x1b[B") {
              // down
              const h = shell.state.history;
              if (historyIdxRef.current === -1) {
                i += 2;
                continue;
              }
              historyIdxRef.current = Math.min(h.length, historyIdxRef.current + 1);
              lineBufRef.current = h[historyIdxRef.current] ?? "";
              cursorPosRef.current = lineBufRef.current.length;
              refreshLine();
              i += 2;
              continue;
            }
            if (seq === "\x1b[C") {
              if (cursorPosRef.current < lineBufRef.current.length) {
                cursorPosRef.current++;
                term.write("\x1b[C");
              }
              i += 2;
              continue;
            }
            if (seq === "\x1b[D") {
              if (cursorPosRef.current > 0) {
                cursorPosRef.current--;
                term.write("\x1b[D");
              }
              i += 2;
              continue;
            }
            i += 2;
            continue;
          }

          if (ch === "\r") {
            term.write("\r\n");
            const cmdLine = lineBufRef.current;
            lineBufRef.current = "";
            cursorPosRef.current = 0;
            historyIdxRef.current = -1;
            if (cmdLine.trim() === "exit") {
              term.writeln("\x1b[2;37mlogout\x1b[0m");
              continue;
            }
            const result = shell.exec(cmdLine);
            const out = (result.stdout + result.stderr).replace(/\n/g, "\r\n");
            if (out) term.write(out);
            lastOutputRef.current = result.stdout + result.stderr;
            // run validators
            const verdict = shell.validate(exercise.validators, lastOutputRef.current);
            if (verdict.pass && !solved) {
              setSolved(true);
              onSolved();
              term.writeln("\r\n\x1b[1;32m✔ Goals satisfied — exercise complete.\x1b[0m");
              setFeedback("Goals satisfied. Click Next to continue.");
            }
            writePrompt();
            continue;
          }

          if (code === 0x7f || ch === "\b") {
            // backspace
            if (cursorPosRef.current > 0) {
              const buf = lineBufRef.current;
              lineBufRef.current = buf.slice(0, cursorPosRef.current - 1) + buf.slice(cursorPosRef.current);
              cursorPosRef.current--;
              refreshLine();
            }
            continue;
          }

          if (code === 0x03) {
            // Ctrl-C
            term.write("^C\r\n");
            lineBufRef.current = "";
            cursorPosRef.current = 0;
            writePrompt();
            continue;
          }

          if (code === 0x0c) {
            // Ctrl-L
            term.write("\x1b[2J\x1b[H");
            writePrompt();
            term.write(lineBufRef.current);
            continue;
          }

          if (code >= 32 && code < 127) {
            const buf = lineBufRef.current;
            lineBufRef.current = buf.slice(0, cursorPosRef.current) + ch + buf.slice(cursorPosRef.current);
            cursorPosRef.current++;
            // simple echo + repaint of remainder
            const tail = lineBufRef.current.slice(cursorPosRef.current);
            term.write(ch + tail + "\x1b[" + Math.max(1, tail.length) + "D");
            if (tail.length === 0) {
              // clean cursor placement
              term.write("");
            }
            continue;
          }
        }
      });

      resizeObs = new ResizeObserver(() => {
        try {
          fit.fit();
        } catch {
          /* ignore */
        }
      });
      if (containerRef.current) resizeObs.observe(containerRef.current);
    })();

    return () => {
      disposed = true;
      if (resizeObs) resizeObs.disconnect();
      try {
        termRef.current?.dispose();
      } catch {
        /* noop */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reset = () => {
    if (typeof window !== "undefined") window.location.reload();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-start justify-between gap-3 border-b border-border bg-bg-surface px-4 py-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-ops text-cyber-green">
            <Target className="h-3 w-3" /> Goals
          </div>
          <ul className="mt-1 space-y-0.5">
            {exercise.goals.map((g, i) => (
              <li key={i} className="text-xs text-ink-muted">
                <span className="text-cyber-green font-mono mr-1.5">▸</span>
                {g}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {solved && (
            <span className="flex items-center gap-1 text-xs text-cyber-green">
              <CheckCircle2 className="h-3.5 w-3.5" /> Done
            </span>
          )}
          <button
            onClick={reset}
            className="flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-ink-muted hover:text-ink"
            title="Reset terminal"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>
      <div
        className={clsx(
          "flex-1 min-h-0 relative",
          solved && "ring-1 ring-cyber-green/40",
        )}
      >
        <div ref={containerRef} className="absolute inset-0 bg-[#07090d]" />
      </div>
      {feedback && (
        <div className="border-t border-cyber-green/30 bg-cyber-green/5 px-4 py-1.5 text-xs text-cyber-green">
          {feedback}
        </div>
      )}
    </div>
  );
}
