"use client";

import dynamic from "next/dynamic";
import type { Lesson } from "@/lib/types";
import { QuizExerciseView } from "@/components/exercises/QuizExerciseView";
import { ExternalLabView } from "@/components/exercises/ExternalLabView";
import { PCAPExerciseView } from "@/components/exercises/PCAPExerciseView";
import { SubnetExerciseView } from "@/components/exercises/SubnetExerciseView";
import { CodeExerciseView } from "@/components/exercises/CodeExerciseView";
import { SPLExerciseView } from "@/components/exercises/SPLExerciseView";

const TerminalPane = dynamic(
  () => import("@/components/terminal/Terminal").then((m) => m.TerminalPane),
  { ssr: false, loading: () => <div className="p-6 text-ink-muted text-sm">Loading terminal…</div> },
);

interface Props {
  lesson: Lesson;
  onSolved: () => void;
  alreadyCompleted?: boolean;
}

export function ExerciseDispatcher({ lesson, onSolved, alreadyCompleted }: Props) {
  const ex = lesson.exercise;
  if (!ex) return null;
  switch (ex.kind) {
    case "terminal":
      return <TerminalPane exercise={ex} onSolved={onSolved} alreadyCompleted={alreadyCompleted} />;
    case "quiz":
      return <QuizExerciseView exercise={ex} onSolved={onSolved} alreadyCompleted={alreadyCompleted} />;
    case "external":
      return <ExternalLabView exercise={ex} onSolved={onSolved} alreadyCompleted={alreadyCompleted} />;
    case "pcap":
      return <PCAPExerciseView exercise={ex} onSolved={onSolved} alreadyCompleted={alreadyCompleted} />;
    case "subnet":
      return <SubnetExerciseView exercise={ex} onSolved={onSolved} alreadyCompleted={alreadyCompleted} />;
    case "code":
      return <CodeExerciseView exercise={ex} onSolved={onSolved} alreadyCompleted={alreadyCompleted} />;
    case "spl":
      return <SPLExerciseView exercise={ex} onSolved={onSolved} alreadyCompleted={alreadyCompleted} />;
  }
}
