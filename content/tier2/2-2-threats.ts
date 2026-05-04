import type { Module } from "@/lib/types";

const PATH_ID = "tier2-security";
const MODULE_ID = "mod-2-2-threats";

export const module2_2: Module = {
  id: MODULE_ID,
  pathId: PATH_ID,
  title: "2.2 — The Threat Landscape",
  summary:
    "Threat actors, attack types, the kill chain, and an introduction to MITRE ATT&CK.",
  lessons: [
    {
      id: "l-2-2-1",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Threat Actors",
      description: "Nation-state, criminal, hacktivist, insider — and what each implies for defense.",
      estMinutes: 9,
      difficulty: "intro",
      body: `# Threat Actors

A defender's response depends on **who** is attacking. The categories overlap but useful tags are:

| Actor | Motive | Capability | Examples |
|-------|--------|-----------|----------|
| Nation-state / APT | Intelligence, sabotage | High; long-term | APT28/Fancy Bear, Lazarus, APT1 |
| Organized crime | Profit | Medium-high | Conti, REvil, FIN7 |
| Ransomware affiliates | Profit | Variable | Black Basta, ALPHV affiliates |
| Hacktivist | Ideology | Variable; often DDoS or defacement | Anonymous |
| Insider | Grievance, profit | Variable; insider access | Snowden category, but also rogue admins |
| Script kiddie | Curiosity / clout | Low | n/a — name varies |

## What changes with the actor?

- **APT** — patient, custom malware, stealthy. Defense leans on detection of TTPs and threat intelligence sharing.
- **Crime** — opportunistic; commodity tooling (Cobalt Strike, AnyDesk, RDP brute-force). Patching, MFA, endpoint isolation matter most.
- **Insiders** — UEBA, data exfiltration controls, dual-control on sensitive operations.

For CAF Cyber Operators, the defensive remit covers all of these on different network segments. The CSE *Cyber Threat Bulletin* is a good open-source feed.

## Kill chain quick mention

The Lockheed Martin Cyber Kill Chain — Recon → Weaponization → Delivery → Exploitation → Installation → C2 → Actions on Objectives — gives defenders a mental order. We'll dig deeper in the SOC Analyst path.`,
      resources: {
        articles: [
          {
            title: "CSE Cyber Threat Bulletins",
            url: "https://www.cyber.gc.ca/en/news-events",
            free: true,
          },
          {
            title: "Mandiant M-Trends",
            url: "https://www.mandiant.com/m-trends",
            free: true,
          },
        ],
      },
    },
    {
      id: "l-2-2-2",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Attack Types",
      description: "Phishing, malware, ransomware, DDoS, supply chain — how they actually work.",
      estMinutes: 11,
      difficulty: "intro",
      body: `# Attack Types

## Phishing

The original sin. A user receives a message tricking them into:
- Clicking a malicious link (credential phish, drive-by).
- Opening a payload (Word macro, ISO with LNK, signed installer).
- Approving an OAuth consent (consent phishing).

Modern phishing leans heavily on **legitimate** infrastructure: shared docs, Calendly invites, gift card subjects.

## Malware families

- **Trojan** — masquerades as legitimate software.
- **Worm** — propagates without user action.
- **Rootkit** — kernel/firmware-level persistence; very hard to remove.
- **RAT** — remote access tool; gives attacker shell-like control.
- **Loader/dropper** — small first-stage that pulls down the real payload.
- **Ransomware** — encrypts data, demands payment.
- **Stealer** — exfils browser credentials, cookies, crypto wallets.

## Ransomware lifecycle (modern)

1. Initial access (phish, RDP brute, exposed VPN, vuln).
2. Privilege escalation.
3. Reconnaissance + AD enumeration (BloodHound).
4. Persistence + lateral movement.
5. Data exfiltration (double extortion).
6. Encryption deployment.
7. Ransom note.

Defenders interrupt at any of these — earlier is cheaper.

## DDoS

Volumetric (saturate bandwidth), protocol (SYN floods), or application (slowloris, Layer-7). Defense: upstream scrubbing (Cloudflare, AWS Shield), rate limiting, anycast.

## Supply chain

Compromise something *upstream* of the target — a build pipeline, an installer, a npm package. SolarWinds (2020) and 3CX (2023) are textbook cases. Hard to detect because the binary is signed and distributed normally.

## Business email compromise (BEC)

No malware required. Adversary impersonates an exec or supplier and tricks finance into wiring money. The most expensive attack class by direct loss according to FBI IC3 reports.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "Double extortion ransomware adds which step compared to traditional ransomware?",
            options: ["Distributed denial of service", "Data exfiltration before encryption", "Wormable spreading", "Bootloader rootkitting"],
            answer: 1,
          },
          {
            prompt: "OAuth consent phishing tricks a user into:",
            options: [
              "Disabling MFA",
              "Granting a malicious app persistent access to their mailbox or files",
              "Visiting a malicious site",
              "Installing a kernel driver",
            ],
            answer: 1,
          },
          {
            prompt: "BEC primarily exploits:",
            options: ["Kernel vulnerabilities", "Trust between humans/processes", "Weak ciphers", "Unpatched routers"],
            answer: 1,
          },
        ],
      },
    },
    {
      id: "l-2-2-3",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "MITRE ATT&CK Introduction",
      description: "Tactics, techniques, sub-techniques — and why everyone in the SOC speaks ATT&CK.",
      estMinutes: 11,
      difficulty: "easy",
      body: `# MITRE ATT&CK Introduction

ATT&CK is a public knowledge base of adversary behavior, organized as **Tactics** (the *why*) → **Techniques** (the *how*) → **Sub-techniques** (the *specifically*).

## Tactics (the columns)

1. Reconnaissance
2. Resource Development
3. Initial Access
4. Execution
5. Persistence
6. Privilege Escalation
7. Defense Evasion
8. Credential Access
9. Discovery
10. Lateral Movement
11. Collection
12. Command and Control
13. Exfiltration
14. Impact

## A worked example

Adversary phishes a user, who opens a document with a macro that runs PowerShell. The macro pulls down a loader. The loader installs persistence via a Run key, dumps LSASS, and uses the dumped hashes to authenticate to a file server.

| Step | Tactic | Technique |
|------|--------|-----------|
| Phishing email | Initial Access | T1566.001 (Spearphishing Attachment) |
| Macro launches PS | Execution | T1059.001 (PowerShell) |
| Run key | Persistence | T1547.001 (Registry Run Keys) |
| LSASS dump | Credential Access | T1003.001 (LSASS Memory) |
| Pass-the-hash | Lateral Movement | T1550.002 |

## Why analysts care

- Detection engineers map every detection rule to ATT&CK techniques. "Coverage" is then measurable.
- Threat intel reports describe campaigns in ATT&CK language so different teams stay aligned.
- After-action reports use the same vocabulary.

We come back to ATT&CK in depth in the SOC Analyst path. For now, bookmark the Navigator and the website.`,
      resources: {
        articles: [
          {
            title: "MITRE ATT&CK",
            url: "https://attack.mitre.org",
            free: true,
          },
          {
            title: "ATT&CK Navigator",
            url: "https://mitre-attack.github.io/attack-navigator/",
            free: true,
          },
        ],
        videos: [
          {
            title: "ATT&CK 101 (MITRE)",
            url: "https://www.youtube.com/c/MITREATTACK",
            free: true,
          },
        ],
      },
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "T1059 covers:",
            options: ["LSASS access", "Command and Scripting Interpreter (e.g., PowerShell, bash)", "DNS C2", "Bootloader persistence"],
            answer: 1,
          },
          {
            prompt: "ATT&CK tactic 'Execution' answers which question?",
            options: ["Why is the adversary doing this?", "How is the adversary running their code?", "Where does the data go?", "Which CVE was used?"],
            answer: 1,
          },
        ],
      },
    },
  ],
};
