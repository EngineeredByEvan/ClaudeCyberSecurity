import type { Module } from "@/lib/types";

const PATH_ID = "tier2-security";
const MODULE_ID = "mod-2-3-vulns";

export const module2_3: Module = {
  id: MODULE_ID,
  pathId: PATH_ID,
  title: "2.3 — Common Vulnerabilities",
  summary:
    "OWASP Top 10, buffer overflows (conceptual), misconfigs, unpatched systems, and credential weaknesses.",
  lessons: [
    {
      id: "l-2-3-1",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "OWASP Top 10 — A Walkthrough",
      description: "The web vulnerabilities you must recognize on sight.",
      estMinutes: 14,
      difficulty: "medium",
      body: `# OWASP Top 10 (2021 edition)

## A01: Broken Access Control

Users do things they shouldn't. The classic: \`/api/users/123\` works for user 123 *and* user 456 because the server doesn't check ownership. **IDOR** (Insecure Direct Object Reference). The OWASP #1 for years running.

Fix: enforce authorization on every request, server-side, against the *authenticated* identity.

## A02: Cryptographic Failures

Weak/old crypto, plaintext passwords, missing TLS, hard-coded keys. Includes secrets in source control.

## A03: Injection

User input becomes part of a query/command without separation. SQLi, command injection, LDAP injection.

\`\`\`sql
SELECT * FROM users WHERE name = '$input'
\`\`\`

Where \`$input\` is \`'; DROP TABLE users; --\`. Use **parameterized queries**, not string concatenation.

## A04: Insecure Design

Architectural flaws — e.g., a password reset that emails the new password in plain text, or a checkout that trusts the price from the client.

## A05: Security Misconfiguration

Default credentials, verbose errors, dev tools shipped to prod, S3 buckets public, exposed admin panels.

## A06: Vulnerable and Outdated Components

That npm package from 2018 with a known RCE. Tools: \`npm audit\`, \`pip-audit\`, Dependabot, Snyk, Trivy for containers.

## A07: Identification and Authentication Failures

Brute-forceable login, no rate limit, predictable session tokens, weak password policy, no MFA.

## A08: Software and Data Integrity Failures

CI/CD without signed artifacts. Insecure deserialization. Auto-updating from untrusted sources.

## A09: Security Logging and Monitoring Failures

You can't catch what you can't see. SOCs eat this for breakfast.

## A10: Server-Side Request Forgery (SSRF)

App makes HTTP requests on behalf of the user — to a URL the user supplies. Attacker points it at \`169.254.169.254\` (cloud metadata) or internal services.

## How an analyst recognizes them

You see them indirectly. SQLi attempts in WAF logs. Brute force in auth logs. SSRF in app logs (\`GET http://169.254.169.254/\`). Knowing the categories means you know what to look for.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "An app accepts a URL parameter and fetches it server-side. Risk?",
            options: ["XSS", "SSRF", "Open redirect", "CSRF"],
            answer: 1,
          },
          {
            prompt: "Strongest fix for SQL injection:",
            options: [
              "Sanitize input with regex",
              "Use parameterized queries / prepared statements",
              "Hide SQL errors from users",
              "Disable the SQL DELETE keyword",
            ],
            answer: 1,
          },
          {
            prompt: "169.254.169.254 is interesting because:",
            options: ["It's the corporate gateway", "It's the cloud instance metadata service in AWS/Azure", "It's a public DNS", "It's reserved multicast"],
            answer: 1,
          },
        ],
      },
      resources: {
        articles: [
          { title: "OWASP Top 10", url: "https://owasp.org/Top10/", free: true },
          {
            title: "PortSwigger Web Security Academy",
            url: "https://portswigger.net/web-security",
            free: true,
          },
        ],
      },
    },
    {
      id: "l-2-3-2",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Buffer Overflows (Conceptual)",
      description: "Memory layout, the stack, and why mitigations like ASLR and DEP exist.",
      estMinutes: 11,
      difficulty: "medium",
      body: `# Buffer Overflows (Conceptual)

A buffer overflow occurs when a program writes past the end of a fixed-size buffer, corrupting adjacent memory.

## A picture of the stack

\`\`\`
+--------------------+   high addresses
| function arguments |
+--------------------+
| return address     |  <-- attacker wants this
+--------------------+
| saved frame ptr    |
+--------------------+
| local: char buf[64]|  <-- target
+--------------------+   low addresses
\`\`\`

If \`buf\` is only 64 bytes and the program does \`strcpy(buf, attacker_input)\` with 200 bytes, the write spills upward, overwriting the saved frame pointer, then the **return address**.

The classic exploit overwrites the return address with the address of attacker-supplied shellcode. When the function returns, execution jumps there.

## Modern mitigations

- **DEP/NX** — memory marked non-executable (so shellcode in the stack won't run).
- **ASLR** — randomize where libraries and the stack live (so attackers can't predict addresses).
- **Stack canaries** — random value before saved registers; checked on return.
- **CFI** — control flow integrity.
- **Memory-safe languages** — Rust, Go, managed languages largely eliminate the class.

Attackers respond with **ROP** (Return-Oriented Programming) — chaining existing code "gadgets" — and info leaks to defeat ASLR.

## What you need to know as an analyst

- You won't develop exploits in this role. You will see CVEs claiming "remote code execution due to buffer overflow." Recognize the class.
- Defender's lever: patch fast. Compensating: EDR rules for unusual child processes from the vulnerable service.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "ASLR makes which exploit primitive harder?",
            options: ["XSS", "Predicting useful addresses for ROP/shellcode", "Phishing", "Hash cracking"],
            answer: 1,
          },
          {
            prompt: "Which of these languages is generally NOT vulnerable to classic buffer overflows?",
            options: ["C", "C++", "Rust", "Assembly"],
            answer: 2,
          },
        ],
      },
    },
    {
      id: "l-2-3-3",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Misconfigurations and Credential Weaknesses",
      description: "Defaults, weak passwords, exposed services — the boring stuff that gets you hacked.",
      estMinutes: 9,
      difficulty: "easy",
      body: `# Misconfigurations and Credential Weaknesses

The largest share of real-world incidents has nothing to do with novel exploits. It's mundane misconfiguration and credential reuse.

## Common misconfigs

- Default creds on routers, switches, IoT, DBs.
- Open management interfaces (RDP, SSH, web admin) exposed to the internet.
- Cloud storage buckets readable by anyone.
- Verbose error pages leaking stack traces.
- IAM policies with \`*:*\`.
- Backups in a cloud bucket without encryption.
- Logs sent to stdout but never collected.

## Credential weaknesses

- Reused across services. The 2022 LastPass breach is partly explained by this.
- Stored in plain text or weak hashes (MD5, unsalted SHA1).
- Hard-coded in repos. \`git secrets\` and GitHub secret scanning catch the obvious cases.
- No MFA. The single highest-leverage control after patching.

## Detective controls

- **Have I Been Pwned** — check leaked-password datasets.
- **Hashcat** — defensively, run against your own dumps to find users with weak passwords.
- **Account lockout monitoring** — repeated 4625 events from the same source.
- **Internet exposure scanners** — Shodan, Censys for your own IP space.

## A cultural note

You'll fight these for the rest of your career. The work is unsexy. It is also where 80% of the real-world risk reduction comes from. Embrace it.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "Which is the highest-leverage single control against credential abuse?",
            options: ["Force complex passwords every 30 days", "Phishing-resistant MFA", "Disable copy/paste in browsers", "Block all RDP"],
            answer: 1,
          },
          {
            prompt: "An exposed S3 bucket with PII is most accurately classified as:",
            options: ["A09 logging failure", "A05 misconfiguration", "A03 injection", "A07 auth failure"],
            answer: 1,
          },
        ],
      },
    },
  ],
};
