"use client";

import Link from "next/link";
import { ShieldHalf, FlaskConical, Settings, LayoutGrid, BookOpen } from "lucide-react";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const NAV = [
  { href: "/", label: "Roadmap", icon: LayoutGrid },
  { href: "/labs", label: "Labs", icon: FlaskConical },
  { href: "/cheatsheets", label: "Cheat Sheets", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function TopNav() {
  const pathname = usePathname();
  return (
    <header className="fixed top-0 inset-x-0 z-30 h-14 border-b border-border bg-bg-base/80 backdrop-blur">
      <div className="mx-auto h-full flex items-center justify-between px-4 lg:px-8 max-w-[1400px]">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative flex h-7 w-7 items-center justify-center rounded border border-cyber-green/40 bg-cyber-green/10 shadow-glow-soft">
            <ShieldHalf className="h-4 w-4 text-cyber-green" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-ops uppercase text-ink">
              CyberPath
            </div>
            <div className="text-[10px] tracking-ops uppercase text-ink-muted -mt-0.5">
              Cyber Operations Training
            </div>
          </div>
        </Link>
        <nav className="flex items-center gap-1">
          {NAV.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex items-center gap-2 rounded px-3 py-1.5 text-sm transition-colors",
                  active
                    ? "bg-cyber-green/10 text-cyber-green border border-cyber-green/30"
                    : "text-ink-muted hover:text-ink hover:bg-bg-elevated border border-transparent"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
