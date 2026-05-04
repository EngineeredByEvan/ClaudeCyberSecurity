import { notFound } from "next/navigation";
import { getLesson, PATHS } from "@/content/index";
import { LessonView } from "@/components/lesson/LessonView";
import { ProgressHydrator } from "@/components/ProgressHydrator";

export function generateStaticParams() {
  const ids: { lessonId: string }[] = [];
  for (const p of PATHS) for (const m of p.modules) for (const l of m.lessons) {
    ids.push({ lessonId: l.id });
  }
  return ids;
}

export default function LessonPage({ params }: { params: { lessonId: string } }) {
  const lookup = getLesson(params.lessonId);
  if (!lookup) notFound();
  return (
    <>
      <ProgressHydrator />
      <LessonView path={lookup.path} module={lookup.module} lesson={lookup.lesson} />
    </>
  );
}
