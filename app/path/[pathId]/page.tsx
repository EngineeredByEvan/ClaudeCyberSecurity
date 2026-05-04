import { notFound } from "next/navigation";
import { getPath, PATHS } from "@/content/index";
import { PathView } from "@/components/roadmap/PathView";
import { ProgressHydrator } from "@/components/ProgressHydrator";

export function generateStaticParams() {
  return PATHS.map((p) => ({ pathId: p.id }));
}

export default function PathPage({ params }: { params: { pathId: string } }) {
  const path = getPath(params.pathId);
  if (!path) notFound();
  return (
    <>
      <ProgressHydrator />
      <PathView path={path} />
    </>
  );
}
