import type { Module } from "@/lib/types";

const PATH_ID = "tier2-security";
const MODULE_ID = "mod-2-5-nmap";

export const module2_5: Module = {
  id: MODULE_ID,
  pathId: PATH_ID,
  title: "2.5 — Practical Nmap",
  summary:
    "Scan types, flags, output formats, and a guided lab against scanme.nmap.org (their official legal target).",
  lessons: [
    {
      id: "l-2-5-1",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Scan Types and Flags",
      description: "TCP SYN, connect, UDP, version, scripts. Pick the right scan for the right job.",
      estMinutes: 12,
      difficulty: "easy",
      body: `# Nmap Scan Types

## The most-used scans

| Scan | Flag | What it does |
|------|------|--------------|
| TCP SYN | \`-sS\` | Half-open scan; default for root. Stealthy. |
| TCP connect | \`-sT\` | Full three-way handshake. Used when you can't send raw packets. |
| UDP | \`-sU\` | Slow but reveals UDP services (DNS, SNMP). |
| Version | \`-sV\` | Probes services to fingerprint software/version. |
| OS detect | \`-O\` | TCP/IP stack fingerprint guess for OS. |
| Script | \`-sC\` | Run *default* NSE scripts. \`--script=...\` for specific. |
| Ping sweep | \`-sn\` | Discovery only — who's up? |
| No ping | \`-Pn\` | Skip host discovery; treat all as up. |

## Useful flags

- \`-p 80,443\` — only these ports.
- \`-p-\` — all 65,535 ports (slow).
- \`--top-ports 100\` — fastest reconnaissance.
- \`-T<0-5>\` — timing template. T4 is normal, T5 is aggressive.
- \`-oA basename\` — write all formats (\`.nmap\`, \`.gnmap\`, \`.xml\`).
- \`-v\` — verbose. \`-d\` — debug.
- \`--reason\` — why nmap thinks a port is open/closed.

## Reading output

\`\`\`
PORT     STATE    SERVICE  VERSION
22/tcp   open     ssh      OpenSSH 8.4p1
80/tcp   open     http     nginx 1.18
443/tcp  filtered https
\`\`\`

- **open** — there's a process listening.
- **closed** — host responded but nothing's listening.
- **filtered** — no response (firewall dropping).

## Practical recipe — quick recon

\`\`\`
nmap -sS -sV -O --top-ports 200 -T4 -oA recon target
\`\`\`

We'll do a full lab against the official **scanme.nmap.org** in the next lesson.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "What does -sV add to a scan?",
            options: ["UDP", "Service/version detection", "OS detection", "Aggressive timing"],
            answer: 1,
          },
          {
            prompt: "A port shown as 'filtered' typically means:",
            options: [
              "Closed by the OS",
              "Open with a banner",
              "No response — likely a firewall dropping packets",
              "The service crashed",
            ],
            answer: 2,
          },
          {
            prompt: "Which scan does NOT complete the TCP handshake?",
            options: ["-sT", "-sS", "-sC", "-sV"],
            answer: 1,
          },
        ],
      },
      resources: {
        articles: [
          { title: "Nmap Reference Guide", url: "https://nmap.org/book/man.html", free: true },
        ],
      },
    },
    {
      id: "l-2-5-2",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Lab: Scanning scanme.nmap.org",
      description: "A guided real scan against the only host nmap explicitly invites you to scan.",
      estMinutes: 25,
      difficulty: "medium",
      body: `# Lab: scanme.nmap.org

scanme.nmap.org is **the** official, legally-authorized scanning target for learning Nmap. Anything else without permission is a problem.

## Prerequisites

You need a real shell with \`nmap\` installed. On Kali/Parrot it's pre-installed; on Ubuntu \`sudo apt install nmap\`.

## Steps to complete

The checklist below maps to a typical recon flow. Run each command on your machine; tick it off when you've examined the output.

> **Be polite.** scanme.nmap.org is a community resource. Don't run aggressive scans in tight loops. Once or twice for learning is fine.`,
      exercise: {
        kind: "external",
        platform: "Your terminal (Kali/Linux)",
        url: "https://nmap.org/book/legal-issues.html",
        description:
          "Run real Nmap scans against scanme.nmap.org and observe the output. This is the only target Nmap's authors explicitly authorize for learning.",
        checklist: [
          "Read the Nmap legal page (link above) and note that scanme.nmap.org is approved.",
          "Run a basic ping sweep: nmap -sn scanme.nmap.org",
          "Run a quick scan of the top 100 ports: nmap --top-ports 100 scanme.nmap.org",
          "Add service detection: nmap -sV --top-ports 100 scanme.nmap.org",
          "Try OS detection (requires root/sudo): sudo nmap -O scanme.nmap.org",
          "Run default scripts: nmap -sC -sV scanme.nmap.org",
          "Save output: nmap -sV -oA scanme-recon scanme.nmap.org and inspect the .nmap file",
          "Write a 3-sentence summary in your notes of what's open and what services are running",
        ],
      },
    },
  ],
};
