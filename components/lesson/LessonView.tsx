"use client";

import Link from "next/link";
import { useState } from "react";
import type { Path, Module, Lesson } from "@/lib/types";
import { useProgress } from "@/lib/progress";
import { adjacentLessons } from "@/content/index";
import { renderMarkdown } from "@/lib/markdown";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Lightbulb,
  Eye,
  EyeOff,
  Sparkles,
  ExternalLink,
  Clock,
} from "lucide-react";
import clsx from "clsx";
import { ExerciseDispatcher } from "./ExerciseDispatcher";
import { ResourcesPanel } from "./ResourcesPanel";
import { TutorPanel } from "@/components/tutor/TutorPanel";

interface Props {
  path: Path;
  module: Module;
  lesson: Lesson;
}

export function LessonView({ path, module: m, lesson }: Props) {
  const completed = useProgress((s) => s.lessons[lesson.id]?.completed ?? false);
  const completeLesson = useProgress((s) => s.completeLesson);
  const [exerciseDone, setExerciseDone] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);

  const adj = adjacentLessons(lesson.id);
  const canAdvance = !lesson.exercise || exerciseDone || completed;

  const html = renderMarkdown(lesson.body);

  const hints = getHints(lesson);
  const solution = getSolution(lesson);

  const onExerciseSolved = () => {
    setExerciseDone(true);
    if (!completed) completeLesson(lesson.id);
  };

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col">
      {/* Lesson header */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-bg-surface px-4 py-2 lg:px-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-ops text-ink-muted">
            <Link href={`/path/${path.id}`} className="hover:text-cyber-green truncate">
              {path.shortTitle}
            </Link>
            <span>/</span>
            <span className="truncate">{m.title}</span>
          </div>
          <h1 className="text-base font-semibold text-ink truncate">{lesson.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1 text-xs text-ink-muted">
            <Clock className="h-3 w-3" />
            {lesson.estMinutes}m
          </div>
          <button
            onClick={() => setTutorOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded border border-cyber-blue/30 bg-cyber-blue/10 px-2 py-1 text-xs text-cyber-blue hover:bg-cyber-blue/20"
          >
            <Sparkles className="h-3 w-3" /> Tutor
          </button>
          {completed && (
            <span className="flex items-center gap-1 text-xs text-cyber-green">
              <CheckCircle2 className="h-3.5 w-3.5" /> Completed
            </span>
          )}
        </div>
      </div>

      {/* Two-pane layout */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left pane */}
        <aside className="lg:w-[42%] lg:max-w-[560px] border-b lg:border-b-0 lg:border-r border-border overflow-y-auto">
          <div className="p-5 lg:p-6">
            <article
              className="lesson-prose"
              dangerouslySetInnerHTML={{ __html: html }}
            />

            {hints.length > 0 && (
              <div className="mt-6 rounded border border-border bg-bg-surface p-3">
                <button
                  onClick={() => setShowHints((v) => !v)}
                  className="flex items-center gap-2 text-xs uppercase tracking-ops text-cyber-amber"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  {showHints ? "Hide hints" : "Need a hint?"}
                </button>
                {showHints && (
                  <div className="mt-3 space-y-2 text-sm text-ink-muted">
                    {hints.slice(0, hintIndex + 1).map((h, idx) => (
                      <div
                        key={idx}
                        className="rounded border-l-2 border-cyber-amber/60 bg-bg-elevated px-3 py-2"
                      >
                        <span className="text-cyber-amber font-mono text-xs">[{idx + 1}]</span>{" "}
                        {h}
                      </div>
                    ))}
                    {hintIndex < hints.length - 1 && (
                      <button
                        onClick={() => setHintIndex((i) => Math.min(i + 1, hints.length - 1))}
                        className="text-xs text-cyber-amber hover:underline"
                      >
                        Show next hint →
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {solution && (
              <div className="mt-3 rounded border border-border bg-bg-surface p-3">
                <button
                  onClick={() => setShowSolution((v) => !v)}
                  className="flex items-center gap-2 text-xs uppercase tracking-ops text-ink-muted hover:text-ink"
                >
                  {showSolution ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showSolution ? "Hide solution" : "Reveal solution"}
                </button>
                {showSolution && (
                  <pre className="mt-3 whitespace-pre-wrap rounded bg-bg-base p-3 text-xs text-cyber-green font-mono border border-border">
                    {solution}
                  </pre>
                )}
              </div>
            )}

            <ResourcesPanel resources={lesson.resources} />
          </div>
        </aside>

        {/* Right pane */}
        <section className="flex-1 flex flex-col min-h-0 bg-bg-base relative">
          {lesson.exercise ? (
            <ExerciseDispatcher
              lesson={lesson}
              onSolved={onExerciseSolved}
              alreadyCompleted={completed}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-ink-muted">
              <div className="text-center">
                <div className="text-xs uppercase tracking-ops text-cyber-green mb-2">
                  Reading lesson
                </div>
                <p className="text-sm max-w-sm">
                  No exercise on this lesson. Read the material on the left and click Mark
                  Complete to continue.
                </p>
                {!completed && (
                  <button
                    onClick={() => completeLesson(lesson.id)}
                    className="mt-4 rounded border border-cyber-green/40 bg-cyber-green/10 px-4 py-1.5 text-sm text-cyber-green hover:bg-cyber-green/20"
                  >
                    Mark Complete
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="border-t border-border bg-bg-surface px-4 py-2 flex items-center justify-between">
            {adj.prev ? (
              <Link
                href={`/lesson/${adj.prev.id}`}
                className="flex items-center gap-1 text-xs text-ink-muted hover:text-cyber-green"
              >
                <ChevronLeft className="h-3 w-3" /> Previous
              </Link>
            ) : (
              <span />
            )}
            {adj.next ? (
              <Link
                href={canAdvance ? `/lesson/${adj.next.id}` : "#"}
                className={clsx(
                  "flex items-center gap-1 rounded border px-3 py-1 text-xs uppercase tracking-ops",
                  canAdvance
                    ? "border-cyber-green/40 bg-cyber-green/10 text-cyber-green hover:bg-cyber-green/20"
                    : "border-border text-ink-dim cursor-not-allowed",
                )}
                onClick={(e) => {
                  if (!canAdvance) e.preventDefault();
                }}
              >
                Next lesson <ChevronRight className="h-3 w-3" />
              </Link>
            ) : (
              <Link
                href={`/path/${path.id}`}
                className="flex items-center gap-1 rounded border border-cyber-green/40 bg-cyber-green/10 px-3 py-1 text-xs uppercase tracking-ops text-cyber-green"
              >
                Path complete <ChevronRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </section>

        {tutorOpen && (
          <TutorPanel
            lessonTitle={lesson.title}
            lessonBody={lesson.body}
            onClose={() => setTutorOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

function getHints(lesson: Lesson): string[] {
  const ex = lesson.exercise;
  if (!ex) return [];
  if (ex.kind === "terminal") return ex.hints;
  if (ex.kind === "spl") return ex.hints;
  if (ex.kind === "external") return ex.checklist.map((c) => `Step: ${c}`);
  return [];
}

function getSolution(lesson: Lesson): string | undefined {
  const ex = lesson.exercise;
  if (!ex) return undefined;
  if (ex.kind === "terminal") return ex.solution.join("\n");
  return undefined;
}
