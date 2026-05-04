"use client";

import type { Resources } from "@/lib/types";
import { ExternalLink, Video, FileText, FlaskConical, Wrench, BookOpen } from "lucide-react";
import { useProgress } from "@/lib/progress";

export function ResourcesPanel({ resources }: { resources?: Resources }) {
  const markViewed = useProgress((s) => s.markResourceViewed);
  if (!resources) return null;
  const sections = [
    { key: "videos", title: "Videos", items: resources.videos, Icon: Video },
    { key: "articles", title: "Articles", items: resources.articles, Icon: FileText },
    { key: "labs", title: "Labs", items: resources.labs, Icon: FlaskConical },
    { key: "tools", title: "Tools", items: resources.tools, Icon: Wrench },
    { key: "books", title: "Books", items: resources.books, Icon: BookOpen },
  ] as const;
  const any = sections.some((s) => s.items && s.items.length > 0);
  if (!any) return null;

  return (
    <div className="mt-6">
      <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-ops text-cyber-green">
        <ExternalLink className="h-3 w-3" />
        Curated Resources
      </div>
      <div className="space-y-3">
        {sections.map((s) =>
          s.items && s.items.length > 0 ? (
            <div key={s.key} className="rounded border border-border bg-bg-surface p-3">
              <div className="flex items-center gap-1.5 text-xs uppercase tracking-ops text-ink-muted mb-2">
                <s.Icon className="h-3 w-3" />
                {s.title}
              </div>
              <ul className="space-y-1">
                {s.items.map((r, i) => (
                  <li key={i}>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => markViewed(r.url)}
                      className="group flex items-start gap-2 rounded px-2 py-1 hover:bg-bg-elevated"
                    >
                      <ExternalLink className="h-3 w-3 text-cyber-blue mt-0.5 shrink-0" />
                      <span className="text-sm text-ink group-hover:text-cyber-blue">
                        {r.title ?? r.name ?? r.url}
                        {r.platform && (
                          <span className="text-xs text-ink-muted"> · {r.platform}</span>
                        )}
                        {r.creator && (
                          <span className="text-xs text-ink-muted"> · {r.creator}</span>
                        )}
                        {r.duration && (
                          <span className="text-xs text-ink-muted"> · {r.duration}</span>
                        )}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null,
        )}
      </div>
    </div>
  );
}
