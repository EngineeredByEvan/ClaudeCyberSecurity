"use client";

import Link from "next/link";
import type { Path, Lesson, Module } from "@/lib/types";
import { useProgress, lessonCompletion } from "@/lib/progress";
import { CheckCircle2, Circle, Clock, ChevronLeft, ArrowRight, Hash } from "lucide-react";
import clsx from "clsx";

const DIFFICULTY_COLOR: Record<string, string> = {
  intro: "text-ink-muted border-border",
  easy: "text-cyber-green border-cyber-green/40",
  medium: "text-cyber-amber border-cyber-amber/40",
  hard: "text-cyber-red border-cyber-red/40",
};

export function PathView({ path }: { path: Path }) {
  const lessons = useProgress((s) => s.lessons);
  const allIds = path.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const overall = lessonCompletion(allIds, lessons);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs uppercase tracking-ops text-ink-muted hover:text-cyber-green mb-4"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Roadmap
      </Link>

      <header className="border-b border-border pb-6 mb-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-ops text-cyber-green mb-2">
          <Hash className="h-3 w-3" />
          Tier {path.tier} {path.recommended ? "· Recommended" : ""}
        </div>
        <h1 className="text-3xl font-semibold">{path.title}</h1>
        <p className="mt-2 text-ink-muted max-w-3xl">{path.summary}</p>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-1 flex-1 max-w-md overflow-hidden rounded-full bg-bg-elevated">
            <div
              className="h-full bg-cyber-green transition-all duration-500"
              style={{ width: `${overall}%` }}
            />
          </div>
          <span className="text-sm text-cyber-green">{overall}%</span>
        </div>
      </header>

      <div className="space-y-6">
        {path.modules.map((m, idx) => (
          <ModuleSection key={m.id} module={m} idx={idx + 1} />
        ))}
      </div>
    </div>
  );
}

function ModuleSection({ module: m, idx }: { module: Module; idx: number }) {
  const lessons = useProgress((s) => s.lessons);
  const lessonIds = m.lessons.map((l) => l.id);
  const pct = lessonCompletion(lessonIds, lessons);

  return (
    <section className="rounded-lg border border-border bg-bg-surface overflow-hidden">
      <div className="border-b border-border bg-bg-elevated px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded border border-cyber-green/30 bg-cyber-green/10 text-xs font-mono text-cyber-green">
            {String(idx).padStart(2, "0")}
          </div>
          <div className="flex-1">
            <h2 className="font-semibold text-ink">{m.title}</h2>
            <p className="text-xs text-ink-muted mt-0.5">{m.summary}</p>
          </div>
          <span className="text-xs font-mono text-cyber-green">{pct}%</span>
        </div>
      </div>
      <ul className="divide-y divide-border">
        {m.lessons.map((l) => (
          <LessonRow key={l.id} lesson={l} />
        ))}
      </ul>
    </section>
  );
}

function LessonRow({ lesson }: { lesson: Lesson }) {
  const completed = useProgress((s) => s.lessons[lesson.id]?.completed ?? false);
  return (
    <li>
      <Link
        href={`/lesson/${lesson.id}`}
        className="flex items-center gap-4 px-5 py-3 hover:bg-bg-elevated/60 transition-colors group"
      >
        <div className="shrink-0">
          {completed ? (
            <CheckCircle2 className="h-5 w-5 text-cyber-green" />
          ) : (
            <Circle className="h-5 w-5 text-ink-dim" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm text-ink truncate">{lesson.title}</div>
          <div className="text-xs text-ink-muted line-clamp-1">{lesson.description}</div>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <div
            className={clsx(
              "rounded border px-1.5 py-0.5 text-[10px] uppercase tracking-ops",
              DIFFICULTY_COLOR[lesson.difficulty],
            )}
          >
            {lesson.difficulty}
          </div>
          <div className="flex items-center gap-1 text-xs text-ink-muted">
            <Clock className="h-3 w-3" />
            {lesson.estMinutes}m
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-ink-dim group-hover:text-cyber-green transition-colors" />
      </Link>
    </li>
  );
}
