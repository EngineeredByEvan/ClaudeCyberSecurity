import type { Path, Module, Lesson } from "@/lib/types";
import { tier1 } from "./tier1";
import { tier2 } from "./tier2";
import { pathSoc } from "./path-a-soc";
import { pathPentest } from "./path-b-pentest";
import { pathEngineer } from "./path-c-engineer";
import { pathNvea } from "./path-d-nvea";

export const PATHS: Path[] = [
  ...tier1,
  ...tier2,
  pathSoc,
  pathPentest,
  pathEngineer,
  pathNvea,
];

export function getPath(id: string): Path | undefined {
  return PATHS.find((p) => p.id === id);
}

export function getModule(moduleId: string): { path: Path; module: Module } | undefined {
  for (const p of PATHS) {
    const m = p.modules.find((mm) => mm.id === moduleId);
    if (m) return { path: p, module: m };
  }
  return undefined;
}

export function getLesson(
  lessonId: string,
): { path: Path; module: Module; lesson: Lesson } | undefined {
  for (const p of PATHS) {
    for (const m of p.modules) {
      const l = m.lessons.find((ll) => ll.id === lessonId);
      if (l) return { path: p, module: m, lesson: l };
    }
  }
  return undefined;
}

export function lessonsForPath(path: Path): Lesson[] {
  return path.modules.flatMap((m) => m.lessons);
}

export function lessonsForModule(module: Module): Lesson[] {
  return module.lessons;
}

export function adjacentLessons(lessonId: string): { prev?: Lesson; next?: Lesson } {
  const all: Lesson[] = PATHS.flatMap((p) => p.modules.flatMap((m) => m.lessons));
  const idx = all.findIndex((l) => l.id === lessonId);
  if (idx === -1) return {};
  return { prev: all[idx - 1], next: all[idx + 1] };
}
