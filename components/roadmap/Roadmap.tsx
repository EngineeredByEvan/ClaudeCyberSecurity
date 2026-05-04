"use client";

import Link from "next/link";
import { useProgress, lessonCompletion } from "@/lib/progress";
import { PATHS, lessonsForPath } from "@/content/index";
import type { Path } from "@/lib/types";
import {
  ShieldHalf,
  Network,
  Terminal,
  Lock,
  Bug,
  Cloud,
  Search,
  ChevronRight,
  CheckCircle2,
  Star,
  Cpu,
} from "lucide-react";
import clsx from "clsx";

const ICONS: Record<string, any> = {
  "tier1-foundations": Cpu,
  "tier2-security": ShieldHalf,
  "path-a-soc": Search,
  "path-b-pentest": Bug,
  "path-c-engineer": Cloud,
  "path-d-nvea": Network,
};

const ACCENT_CLASSES: Record<string, { ring: string; text: string; bg: string; bar: string }> = {
  green: {
    ring: "ring-cyber-green/40",
    text: "text-cyber-green",
    bg: "bg-cyber-green/10",
    bar: "bg-cyber-green",
  },
  blue: {
    ring: "ring-cyber-blue/40",
    text: "text-cyber-blue",
    bg: "bg-cyber-blue/10",
    bar: "bg-cyber-blue",
  },
  amber: {
    ring: "ring-cyber-amber/40",
    text: "text-cyber-amber",
    bg: "bg-cyber-amber/10",
    bar: "bg-cyber-amber",
  },
  red: {
    ring: "ring-cyber-red/40",
    text: "text-cyber-red",
    bg: "bg-cyber-red/10",
    bar: "bg-cyber-red",
  },
  purple: {
    ring: "ring-purple-400/40",
    text: "text-purple-300",
    bg: "bg-purple-400/10",
    bar: "bg-purple-400",
  },
};

export function Roadmap() {
  const lessons = useProgress((s) => s.lessons);
  const tier1 = PATHS.filter((p) => p.tier === 1);
  const tier2 = PATHS.filter((p) => p.tier === 2);
  const tier3 = PATHS.filter((p) => p.tier === 3);

  const tier1Done = tier1.every((p) =>
    lessonCompletion(lessonsForPath(p).map((l) => l.id), lessons) === 100,
  );
  const tier2Done = tier2.every((p) =>
    lessonCompletion(lessonsForPath(p).map((l) => l.id), lessons) === 100,
  );

  return (
    <div className="relative mx-auto max-w-[1200px] px-4 py-10 lg:px-8">
      <header className="mb-10">
        <div className="flex items-center gap-2 text-xs uppercase tracking-ops text-cyber-green mb-2">
          <span className="h-1.5 w-1.5 rounded-full bg-cyber-green animate-pulse-slow" />
          <span>Operations Manual // CAF Cyber Operator (MOSID 00378)</span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight">
          Cyber Operations Training Roadmap
        </h1>
        <p className="mt-2 max-w-3xl text-ink-muted">
          A structured path from fundamentals to specialization. Default focus: defensive
          operations / SOC analyst — directly aligned with the Cyber Operator role at CFNOC.
          Three tiers, hands-on terminal labs, curated free resources.
        </p>
      </header>

      <TierLabel n={1} title="Foundations" subtitle="Required" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tier1.map((p) => (
          <PathCard key={p.id} path={p} unlocked={true} />
        ))}
      </div>

      <Connector active={tier1Done} />

      <TierLabel n={2} title="Security Foundations" subtitle="Required" locked={!tier1Done} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tier2.map((p) => (
          <PathCard key={p.id} path={p} unlocked={tier1Done} />
        ))}
      </div>

      <Connector active={tier2Done} branching />

      <TierLabel n={3} title="Specialization Paths" subtitle="Choose one or more" locked={!tier2Done} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {tier3.map((p) => (
          <PathCard key={p.id} path={p} unlocked={tier2Done} featured={p.recommended} />
        ))}
      </div>
    </div>
  );
}

function TierLabel({
  n,
  title,
  subtitle,
  locked,
}: {
  n: number;
  title: string;
  subtitle: string;
  locked?: boolean;
}) {
  return (
    <div className="mb-4 mt-2 flex items-center gap-3">
      <div
        className={clsx(
          "flex h-8 w-8 items-center justify-center rounded border font-mono text-xs",
          locked
            ? "border-border bg-bg-surface text-ink-dim"
            : "border-cyber-green/40 bg-cyber-green/10 text-cyber-green shadow-glow-soft",
        )}
      >
        T{n}
      </div>
      <div>
        <div className={clsx("text-sm uppercase tracking-ops", locked ? "text-ink-dim" : "text-ink")}>
          {title}
        </div>
        <div className="text-xs text-ink-muted">{subtitle}</div>
      </div>
      {locked && <Lock className="h-3.5 w-3.5 text-ink-dim ml-1" />}
    </div>
  );
}

function Connector({ active, branching }: { active: boolean; branching?: boolean }) {
  return (
    <div className="my-6 flex justify-center">
      <div
        className={clsx(
          "w-0.5 h-10 dashed-line transition-opacity",
          active ? "opacity-100" : "opacity-30",
        )}
      />
      {branching && (
        <span className="absolute right-1/2 mt-9 text-[10px] uppercase tracking-ops text-ink-dim">
          {/* visual branching hint - simplified */}
        </span>
      )}
    </div>
  );
}

function PathCard({
  path,
  unlocked,
  featured,
}: {
  path: Path;
  unlocked: boolean;
  featured?: boolean;
}) {
  const lessons = useProgress((s) => s.lessons);
  const lessonIds = lessonsForPath(path).map((l) => l.id);
  const pct = lessonCompletion(lessonIds, lessons);
  const Icon = ICONS[path.id] ?? Terminal;
  const accent = ACCENT_CLASSES[path.accent] ?? ACCENT_CLASSES.green;
  const isComplete = pct === 100 && lessonIds.length > 0;
  const moduleCount = path.modules.length;
  const lessonCount = lessonIds.length;

  return (
    <Link
      href={unlocked ? `/path/${path.id}` : "#"}
      className={clsx(
        "group relative block overflow-hidden rounded-lg border bg-bg-surface p-5 transition-all",
        unlocked
          ? "border-border hover:border-cyber-green/50 hover:bg-bg-elevated"
          : "border-border/40 opacity-50 pointer-events-none",
        featured && "ring-1 ring-cyber-green/30 shadow-glow-soft",
      )}
    >
      {featured && (
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded border border-cyber-green/40 bg-cyber-green/10 px-2 py-0.5 text-[10px] uppercase tracking-ops text-cyber-green">
          <Star className="h-3 w-3" />
          Recommended
        </div>
      )}
      <div className="flex items-start gap-3">
        <div
          className={clsx(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded border ring-1",
            accent.bg,
            accent.ring,
            "border-transparent",
          )}
        >
          <Icon className={clsx("h-5 w-5", accent.text)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold tracking-tight text-ink truncate">{path.title}</h3>
            {isComplete && <CheckCircle2 className="h-4 w-4 text-cyber-green shrink-0" />}
            {!unlocked && <Lock className="h-3.5 w-3.5 text-ink-dim shrink-0" />}
          </div>
          <p className="mt-1 text-sm text-ink-muted line-clamp-2">{path.summary}</p>

          <div className="mt-3 flex items-center gap-3 text-xs text-ink-muted">
            <span>{moduleCount} modules</span>
            <span className="h-1 w-1 rounded-full bg-ink-dim" />
            <span>{lessonCount} lessons</span>
            <span className="h-1 w-1 rounded-full bg-ink-dim" />
            <span className={accent.text}>{pct}%</span>
          </div>

          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-bg-elevated">
            <div
              className={clsx("h-full transition-all duration-500", accent.bar)}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-ink-dim group-hover:text-cyber-green transition-colors mt-1" />
      </div>
    </Link>
  );
}
