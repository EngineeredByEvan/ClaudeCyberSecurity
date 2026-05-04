"use client";
import { useEffect } from "react";
import { useProgress } from "@/lib/progress";

export function ProgressHydrator() {
  const hydrate = useProgress((s) => s.hydrate);
  const hydrated = useProgress((s) => s.hydrated);
  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);
  return null;
}
