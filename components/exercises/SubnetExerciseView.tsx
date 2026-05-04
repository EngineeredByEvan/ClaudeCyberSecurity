"use client";

import { useState, useMemo } from "react";
import type { SubnetExercise } from "@/lib/types";
import { CheckCircle2, ArrowRight, RotateCcw } from "lucide-react";
import clsx from "clsx";

interface Props {
  exercise: SubnetExercise;
  onSolved: () => void;
  alreadyCompleted?: boolean;
}

interface SubnetQ {
  cidr: string;
  network: string;
  broadcast: string;
  hosts: number;
  mask: string;
}

function ipToInt(ip: string): number {
  return ip.split(".").reduce((acc, p) => (acc << 8) + Number(p), 0) >>> 0;
}
function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}
function maskFromBits(b: number): string {
  if (b === 0) return "0.0.0.0";
  return intToIp((0xffffffff << (32 - b)) >>> 0);
}

function generate(): SubnetQ {
  const a = 10 + Math.floor(Math.random() * 200);
  const b = Math.floor(Math.random() * 256);
  const c = Math.floor(Math.random() * 256);
  const bits = [16, 20, 22, 24, 26, 28, 30][Math.floor(Math.random() * 7)];
  const ip = `${a}.${b}.${c}.${Math.floor(Math.random() * 256)}`;
  const ipInt = ipToInt(ip);
  const maskInt = (0xffffffff << (32 - bits)) >>> 0;
  const network = ipInt & maskInt;
  const broadcast = network | (~maskInt >>> 0);
  return {
    cidr: `${ip}/${bits}`,
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    hosts: Math.max(0, Math.pow(2, 32 - bits) - 2),
    mask: maskFromBits(bits),
  };
}

export function SubnetExerciseView({ exercise, onSolved, alreadyCompleted }: Props) {
  const [seed, setSeed] = useState(0);
  const questions = useMemo(
    () => Array.from({ length: exercise.count }, () => generate()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seed, exercise.count],
  );
  const [answers, setAnswers] = useState<{ network: string; broadcast: string; hosts: string; mask: string }[]>(
    () => questions.map(() => ({ network: "", broadcast: "", hosts: "", mask: "" })),
  );
  const [submitted, setSubmitted] = useState(!!alreadyCompleted);

  const verdicts = questions.map((q, i) => {
    const a = answers[i];
    return (
      a.network.trim() === q.network &&
      a.broadcast.trim() === q.broadcast &&
      a.mask.trim() === q.mask &&
      Number(a.hosts.trim()) === q.hosts
    );
  });
  const passed = submitted && verdicts.every(Boolean);

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="border-b border-border bg-bg-surface px-4 py-2">
        <div className="text-[10px] uppercase tracking-ops text-cyber-blue">Subnetting Drill</div>
        <div className="text-sm text-ink">Compute network, broadcast, mask, and usable hosts</div>
      </div>
      <div className="p-5 lg:p-6 space-y-4 flex-1">
        {questions.map((q, i) => (
          <div key={i} className="rounded border border-border bg-bg-surface p-4">
            <div className="font-mono text-sm text-cyber-blue mb-3">
              {String.fromCharCode(65 + i)}. {q.cidr}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(["network", "broadcast", "mask", "hosts"] as const).map((field) => (
                <label key={field} className="text-xs text-ink-muted block">
                  <span className="uppercase tracking-ops text-[10px] mb-1 block">{field}</span>
                  <input
                    value={answers[i][field]}
                    onChange={(e) => {
                      const next = [...answers];
                      next[i] = { ...next[i], [field]: e.target.value };
                      setAnswers(next);
                    }}
                    placeholder={field === "hosts" ? "usable hosts" : "x.x.x.x"}
                    className={clsx(
                      "w-full rounded border bg-bg-base px-3 py-1.5 text-sm font-mono",
                      submitted
                        ? answers[i][field].trim() ===
                          (field === "hosts" ? String(q.hosts) : q[field])
                          ? "border-cyber-green/40 text-cyber-green"
                          : "border-cyber-red/40 text-cyber-red"
                        : "border-border text-ink",
                    )}
                  />
                </label>
              ))}
            </div>
            {submitted && !verdicts[i] && (
              <div className="mt-2 text-xs text-cyber-amber font-mono">
                Expected: net={q.network} bc={q.broadcast} mask={q.mask} hosts={q.hosts}
              </div>
            )}
          </div>
        ))}

        <div className="flex items-center justify-end gap-3">
          <button
            onClick={() => {
              setSeed((s) => s + 1);
              setSubmitted(false);
              setAnswers(questions.map(() => ({ network: "", broadcast: "", hosts: "", mask: "" })));
            }}
            className="flex items-center gap-1 rounded border border-border px-3 py-1.5 text-sm text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" /> New problems
          </button>
          {!passed && (
            <button
              onClick={() => {
                setSubmitted(true);
                if (verdicts.every(Boolean)) onSolved();
              }}
              className="flex items-center gap-1 rounded border border-cyber-green/40 bg-cyber-green/10 px-4 py-1.5 text-sm text-cyber-green hover:bg-cyber-green/20"
            >
              Submit <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
          {passed && (
            <span className="flex items-center gap-1 text-sm text-cyber-green">
              <CheckCircle2 className="h-4 w-4" /> Correct
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
