import type { Module } from "@/lib/types";

const PATH_ID = "tier1-foundations";
const MODULE_ID = "mod-1-1-computing";

export const module1_1: Module = {
  id: MODULE_ID,
  pathId: PATH_ID,
  title: "1.1 — Computing Fundamentals",
  summary:
    "How computers represent data, the layers underneath the OS, and the mental model you need before any security work.",
  lessons: [
    {
      id: "l-1-1-1",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Binary, Hex, and ASCII",
      description: "How computers represent numbers and text — and why analysts care.",
      estMinutes: 12,
      difficulty: "intro",
      body: `# Binary, Hex, and ASCII

A computer only understands two states: on and off. We model these as bits — \`0\` and \`1\`. Eight bits make a **byte**. A byte can hold 256 distinct values (\`0–255\`).

## Why this matters for security

When you stare at a packet capture, a memory dump, an exploit payload, or a hash, you'll see bytes — usually rendered in **hexadecimal**. Hex is base-16: each digit (\`0–9\`, \`a–f\`) represents 4 bits. So one byte = exactly two hex digits. When a CTF challenge tells you a magic number is \`0x4D5A\`, you should immediately recognize that's two bytes — \`MZ\` in ASCII — the start of every Windows PE executable.

## Conversions to know cold

| Decimal | Binary    | Hex |
|--------:|-----------|-----|
| 0       | 0000 0000 | 00  |
| 10      | 0000 1010 | 0a  |
| 64      | 0100 0000 | 40  |
| 127     | 0111 1111 | 7f  |
| 255     | 1111 1111 | ff  |

## ASCII

ASCII maps the values \`0–127\` to characters. \`A\` is \`0x41\` (65), \`a\` is \`0x61\` (97). The lowercase/uppercase shift is exactly bit 5 (\`0x20\`). Knowing this lets you eyeball strings inside hex dumps.

> Practical tip: if you see \`48 65 6c 6c 6f\` in a hex dump, that's \`Hello\`. \`0x48\` = \`H\`, \`0x65\` = \`e\`, \`0x6c\` = \`l\`, \`0x6f\` = \`o\`.

Worked example — convert \`0xFF\` to decimal:

\`F\` = 15. So \`0xFF\` = \`15 × 16 + 15\` = \`255\`.

Now write a small JavaScript function that converts a non-negative integer to a lowercase hex string with no \`0x\` prefix.`,
      exercise: {
        kind: "code",
        language: "javascript",
        starter: `// Implement toHex(n)
// Examples: toHex(0) => "0", toHex(255) => "ff", toHex(4096) => "1000"
function toHex(n) {
  // your code
}
`,
        testDescription: "Implement toHex(n) — return lowercase hex with no '0x' prefix.",
        runner: "hexConverter",
      },
      resources: {
        videos: [
          {
            title: "Number systems for hackers",
            creator: "LiveOverflow",
            url: "https://www.youtube.com/@LiveOverflow",
            type: "video",
            free: true,
          },
        ],
        articles: [
          {
            title: "ASCII Table",
            url: "https://www.asciitable.com/",
            type: "article",
            free: true,
          },
        ],
        tools: [
          {
            name: "CyberChef",
            url: "https://gchq.github.io/CyberChef/",
          },
        ],
      },
    },
    {
      id: "l-1-1-2",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "How a Computer Actually Runs Code",
      description: "CPU, RAM, storage, and the OS — the picture you need before talking about exploits.",
      estMinutes: 10,
      difficulty: "intro",
      body: `# How a Computer Actually Runs Code

The simplified picture: the **CPU** fetches instructions from **RAM**, decodes them, and executes them. RAM is fast and volatile — it loses contents at power-off. **Storage** (SSD/HDD) is slower but persistent.

When you double-click a program, the OS:

1. Reads the executable from disk into RAM (paging it in lazily).
2. Sets up a new **process** with its own virtual address space, stack, and heap.
3. Hands control to the program's entry point.
4. Schedules CPU time across processes via **threads**.

## Why analysts care

- **Volatile vs non-volatile** — captured RAM contains running secrets (encryption keys, decrypted strings). Disk forensics misses this. Live response uses tools like \`procdump\` or \`volatility\` to capture and analyze memory.
- **Virtual memory** — every process sees its own address space. Address randomization (ASLR) is a defense against memory corruption exploits, because attackers can't predict where code or data will land.
- **User vs kernel mode** — the CPU has privilege rings. User-mode code calls the kernel via syscalls; the kernel mediates access to hardware. Privilege escalation == jumping rings.

## Key terms in 30 seconds

- **Process**: a running program, with its own memory map and resources.
- **Thread**: a unit of execution inside a process; threads share memory.
- **File system**: structured layout of files on storage.
- **Syscall**: how a user program asks the kernel to do something privileged (e.g., open a file).
- **Driver**: kernel-level code that talks to hardware; a vulnerable driver = total system compromise.

You don't need to memorize this today. You need to know where each piece sits so the rest of the curriculum doesn't feel like jargon.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "Which memory loses its contents when power is removed?",
            options: ["Disk (SSD/HDD)", "RAM", "ROM", "Tape backup"],
            answer: 1,
            explanation:
              "RAM is volatile. That's why memory forensics is time-sensitive — once the box reboots, secrets in RAM are gone.",
          },
          {
            prompt:
              "Two processes see different memory at virtual address 0x40000000. Why?",
            options: [
              "Each process has its own virtual address space",
              "RAM is randomly assigned",
              "The CPU is multi-core",
              "ASLR rewrites code on every read",
            ],
            answer: 0,
            explanation:
              "Each process has an isolated virtual address space mapped to physical RAM by the kernel.",
          },
          {
            prompt: "A syscall is best described as:",
            options: [
              "A function call to another user-space library",
              "A request from user-mode code asking the kernel to do something privileged",
              "An interrupt fired by hardware to the OS",
              "A scheduled background job",
            ],
            answer: 1,
          },
          {
            prompt: "Privilege escalation usually means:",
            options: [
              "Changing the screen resolution",
              "Moving from one user account to another with more rights",
              "Connecting to a higher-bandwidth network",
              "Compiling code with optimizations",
            ],
            answer: 1,
          },
        ],
      },
      resources: {
        videos: [
          {
            title: "What is a Process? (operating systems)",
            creator: "Computerphile",
            url: "https://www.youtube.com/c/Computerphile",
            free: true,
          },
        ],
        articles: [
          {
            title: "Linux Inside (open book)",
            url: "https://0xax.gitbooks.io/linux-insides/content/",
            free: true,
          },
        ],
      },
    },
    {
      id: "l-1-1-3",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "File Systems and Paths",
      description: "Hierarchies, paths, and what 'everything is a file' means in practice.",
      estMinutes: 8,
      difficulty: "intro",
      body: `# File Systems and Paths

A file system is a tree. The root is \`/\` on Unix-like OSes and \`C:\\\` on Windows. Every file or directory has a path — the route from the root to it.

## Absolute vs relative

- **Absolute path** starts at root: \`/etc/passwd\`, \`C:\\Windows\\System32\`.
- **Relative path** starts at the current working directory: \`./logs\`, \`../config.yml\`.

\`.\` means *here*; \`..\` means *parent*. \`~\` is *your home directory* in most shells.

## Everything is a file (Unix)

On Unix, devices, sockets, pipes, and even kernel state appear as files in the filesystem. \`/proc/cpuinfo\` describes the CPU. \`/dev/null\` is a sink. \`/dev/random\` is a randomness source. Treating disparate resources uniformly is a Unix superpower — and a recurring theme in security tooling.

## File metadata

Each file has owner, group, permissions, size, and timestamps. \`ls -la\` shows them. Permissions in Unix are three triplets:
- **Owner** (\`u\`)
- **Group** (\`g\`)
- **Other** (\`o\`)

Each has bits for **r**ead, **w**rite, e**x**ecute. We'll dig into this in the Linux module.

## Why analysts care

- A compromised host's \`~/.ssh/authorized_keys\` shows persistence.
- Webshells often live in \`/var/www/html\`.
- Windows persistence frequently uses \`%APPDATA%\` or registry \`Run\` keys.

You'll be reading paths constantly — get fluent at parsing them at a glance.`,
    },
  ],
  resources: {
    articles: [
      { title: "How a CPU works (Ben Eater)", url: "https://eater.net/", free: true },
    ],
  },
};
