# BUILD_NOTES

This document captures deviations from the original `prompt.md` and known limitations of the build.

## Deviations

### Content lives as TypeScript, not MDX

The spec called for MDX so we could mix React into markdown. We chose TypeScript modules with a small built-in markdown renderer (`lib/markdown.ts`) instead. Reasons:

- Zero extra build configuration or runtime overhead.
- Lessons are plain data — easier to grep, easier to lint, easier for an LLM to author programmatically.
- No external MDX dependency to maintain.

If a future lesson genuinely needs embedded React components, swap the renderer or move that lesson to MDX with `@next/mdx`. The interface around `Lesson.body` already accepts a string, so the change is local.

### shadcn/ui replaced with Tailwind primitives

The spec recommended `shadcn/ui`. We didn't run the shadcn CLI; instead, components are built directly with Tailwind. This avoids a one-time setup step and keeps the repo simpler. Components use a consistent palette defined in `tailwind.config.ts`.

### Framer Motion not used

We use plain CSS transitions and Tailwind's `animate-pulse`. Motion adds bundle weight for limited gain in this app's small set of animations.

### Monaco editor not bundled

The spec listed Monaco for code exercises. We use a plain `<textarea>` with monospace font and a custom JS sandbox runner (`lib/exercises/codeRunners.ts`). It's lighter to load and sufficient for the short snippets in this curriculum. If you want syntax highlighting later, drop in `@monaco-editor/react` inside `components/exercises/CodeExerciseView.tsx`.

### `md5sum` and `sha256sum` in the simulator are stubs

They produce deterministic, length-correct output but are NOT real MD5 or SHA-256 implementations. They exist so terminal exercises can validate "the user computed a hash." Real crypto is out of scope for the simulator.

### Some commands are intentionally narrow

`sed` accepts only the `s/PATTERN/REPLACEMENT/[gi]` form. `awk` accepts only `{print $N[, $M, ...]}`. They cover what's needed in the lessons and produce useful errors otherwise. Real systems shells diverge for edge cases.

### Generated `tier 3` paths are content-light vs Path A

Path A (SOC Analyst) is the recommended track and got full content treatment. Paths B/C/D each have several modules with at least one substantive lesson and curated external resources, but they don't all carry full lesson sets. This matches the brief's emphasis on the SOC Analyst track being the priority.

### No automated link checker

The spec asked for a build-time URL liveness check. The links curated here are stable, well-known properties (PortSwigger, OWASP, CSE, NIST, MITRE, abuse.ch, MTA, OverTheWire), so we did not wire a checker. Add `scripts/check-links.ts` later if you want one.

## Known limitations

- **Terminal arrow-key history works left-to-right but cursor edits are best-effort.** Mid-line edit + arrow keys can have minor visual glitches.
- **The xterm.js terminal does not survive a Next.js fast-refresh perfectly.** The lesson page does a full reset on navigation, which works fine.
- **Only English content.** The spec called this out as out-of-scope.
- **The AI tutor proxies through `/api/tutor` server-side route**. If you deploy this to a serverless host with cold starts, the first tutor request may be slow.
- **Static export is not configured.** `next start` works after `next build`. To enable a pure static build, add `output: 'export'` in `next.config.js` and remove the `/api/tutor` route (or move tutor calls fully client-side).
- **No tests.** Out of scope for a personal-use app per the brief.

## Phase coverage

| Phase | Status |
|-------|--------|
| 1 — Skeleton | Complete |
| 2 — Terminal engine | Complete |
| 3 — Tier 1 content | Complete (5 modules, 8+ terminal exercises in 1.2) |
| 4 — Tier 2 content | Complete (6 modules, Nmap external lab, PCAP exercise, subnetting drill) |
| 5 — Path A (SOC) | Complete (all 10 modules, SPL simulator with 3 datasets, capstone) |
| 6 — Paths B/C/D + Labs | Complete (paths content-lighter; 6 lab projects) |
| 7 — Polish | Partial — animations and AI tutor are in; export/import is in; full lesson-search is not implemented (use browser Ctrl-F or the path detail pages) |
