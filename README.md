# CyberPath

A self-paced cyber security learning web app for one user, built around the Canadian Armed Forces **Cyber Operator** trade (MOSID 00378).

It's a single-user, no-auth, no-telemetry app. Progress lives in `localStorage`. Run it locally or on a private host.

## Quick start

```bash
npm install
npm run dev
# open http://localhost:3000
```

Build for production:

```bash
npm run build
npm start
```

## Stack

- **Next.js 14** (App Router) + React + TypeScript
- **Tailwind CSS** for styling (military-terminal aesthetic)
- **xterm.js** for the simulated in-browser terminal
- **Zustand** for progress state
- **Anthropic API** (optional, opt-in tutor)

## Curriculum

Three tiers, two paths chosen by default:

1. **Foundations** (Tier 1) — Computing, Linux (eight terminal exercises), Networking, Windows, Cryptography.
2. **Security Foundations** (Tier 2) — Principles, Threats, Vulnerabilities, Tooling Survey, Practical Nmap, Practical Wireshark.
3. **Specializations** (Tier 3):
   - **Path A — SOC Analyst / Defensive Operations** (recommended; full content)
   - **Path B — Penetration Tester**
   - **Path C — Security Engineer**
   - **Path D — Network Vulnerability Assessment** (CAF specialty)

## Features

- **Roadmap dashboard** with tier-by-tier flow and per-path progress.
- **Two-pane lesson page** — markdown content on the left; interactive exercise on the right.
- **Simulated terminal** with virtual filesystem and 30+ Linux commands.
- **Multiple exercise types**: terminal, quiz, code, subnetting drill, PCAP analysis, external lab, SPL practice.
- **AI Tutor (opt-in)** — bring your own Anthropic API key.
- **Cheat sheets** — Linux, networking, Nmap, Wireshark, SPL, ATT&CK.
- **Project lab library** — Home SOC, pfSense, Splunk Free, vulnerable web apps, Pi sensor, Velociraptor.
- **Export/import progress** as JSON.

## Settings

Open `/settings` to:

- Enable the AI Tutor and store an Anthropic API key (kept in `localStorage`; sent only when you ask).
- Export or import your progress JSON.
- Reset all progress.

## Folder layout

```
app/                     Next.js routes (page.tsx files)
components/              UI components (roadmap, lesson, terminal, exercises)
content/                 Curriculum data — TS modules per tier and per path
lib/
  terminal/              VFS, parser, shell with command implementations
  exercises/             Code runners, SPL simulator
  progress.ts            Zustand store with localStorage persistence
  types.ts               Shared types
```

## Curriculum authoring

Lessons are TypeScript objects (see `content/tier1/1-2-linux.ts` for the most complete example). Markdown is rendered with a built-in lightweight renderer in `lib/markdown.ts` (no external dependency).

To add a lesson:

1. Add a new `Lesson` object inside the appropriate module file.
2. If it's a terminal lesson, define `cwd`, `fs`, `goals`, `validators`, `hints`, `solution`.
3. The lesson appears automatically in routes and the path detail page.

## Notes

- This app is **personal**. No multi-user support, no payments, no analytics.
- External resource links go only to free, official, or community-trusted sources.
- The simulated `md5sum` and `sha256sum` are stand-ins, not real cryptographic hashes — they're deterministic placeholders for exercise validation.

See `BUILD_NOTES.md` for known limitations and deviations from the original spec.
