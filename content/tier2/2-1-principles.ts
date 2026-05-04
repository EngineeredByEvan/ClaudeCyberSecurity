import type { Module } from "@/lib/types";

const PATH_ID = "tier2-security";
const MODULE_ID = "mod-2-1-principles";

export const module2_1: Module = {
  id: MODULE_ID,
  pathId: PATH_ID,
  title: "2.1 — Security Principles",
  summary:
    "CIA, defense in depth, least privilege, zero trust, and the risk equation. The mental model behind every control.",
  lessons: [
    {
      id: "l-2-1-1",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "The CIA Triad",
      description: "Confidentiality, Integrity, Availability — and the tradeoffs between them.",
      estMinutes: 8,
      difficulty: "intro",
      body: `# The CIA Triad

Every security control maps to one of three goals.

- **Confidentiality** — only authorized parties read the data.
- **Integrity** — data is not tampered with; if it is, you can detect.
- **Availability** — authorized parties get the data when they need it.

## Tradeoffs

These goals push against each other.

- A backup tape (availability) makes confidentiality harder if it's stolen.
- Encrypting everything (confidentiality) hurts availability if the key is lost.
- Strong rate-limiting (integrity / abuse protection) can degrade availability.

A mature program picks **threat models** and writes controls that fit. There is no universally "secure" — only secure-against-X.

## Mapping controls

| Control | Primarily protects |
|---------|--------------------|
| TLS in transit | Confidentiality + integrity |
| Off-site backups | Availability |
| HMAC on a message | Integrity |
| RBAC on a database | Confidentiality |
| Multi-AZ HA database | Availability |
| Log signing / WORM storage | Integrity |
| MFA | Confidentiality (auth) |

Every alert and every architecture review can be traced back to one of these. Practice classifying.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "A ransomware attack primarily damages which property?",
            options: ["Confidentiality", "Integrity", "Availability", "Non-repudiation"],
            answer: 2,
            explanation:
              "Ransomware encrypts data so legitimate users can't access it — that's an availability hit. Modern strains also exfiltrate (confidentiality), but the original mechanism is availability.",
          },
          {
            prompt: "A signed software update protects:",
            options: ["Confidentiality", "Integrity", "Availability", "All three"],
            answer: 1,
          },
          {
            prompt: "Forcing MFA on every login most directly improves:",
            options: ["Availability", "Confidentiality", "Integrity", "Resilience"],
            answer: 1,
          },
        ],
      },
    },
    {
      id: "l-2-1-2",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Defense in Depth and Least Privilege",
      description: "Layering controls; minimizing blast radius.",
      estMinutes: 9,
      difficulty: "intro",
      body: `# Defense in Depth and Least Privilege

## Defense in Depth

No single control is sufficient. A perimeter firewall fails. Endpoint AV fails. MFA can be phished. The answer isn't *the perfect control* — it's *enough overlapping imperfect controls that an adversary has to defeat several*.

A normal stack:

1. Network — firewalls, segmentation, IDS/IPS, DNS filtering.
2. Endpoint — patching, EDR, host firewall.
3. Identity — MFA, conditional access, just-in-time admin.
4. Application — secure coding, WAF, rate-limiting.
5. Data — encryption, DLP, careful access reviews.
6. People — phishing training, reporting culture.
7. Detection & response — SOC, IR retainers.

If layer 1 fails, layer 2 catches it. If a phisher catches the user (layer 6), MFA catches the credential reuse (layer 3). If an attacker bypasses MFA, EDR catches the post-exploitation tooling (layer 2). And so on.

## Least Privilege

A subject (user, process, service) should have only the access needed to perform its function — and no more.

Examples:

- Service accounts shouldn't be Domain Admins. Use \`gMSA\` or scoped service accounts.
- An app should connect to its DB with the smallest role that works.
- A developer shouldn't have prod write access by default; they should have **just-in-time** elevation.
- A laptop user shouldn't be a local admin.

A breach with least privilege contained is a Tier-2 ticket. A breach with everyone-is-admin is a board-level incident.

## Why this matters at CFNOC

When you triage events, you're often deciding "is this normal noise or is this a privileged process doing something it shouldn't?" The answer requires you to know what *should* be allowed. Least privilege gives that baseline.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "An app connects to its DB as 'sa' (DB superuser). The least-privilege fix is:",
            options: [
              "Change the password regularly",
              "Create a scoped DB role with only the rights the app needs",
              "Disable the DB",
              "Move the app to a private subnet",
            ],
            answer: 1,
          },
          {
            prompt: "Defense in depth assumes:",
            options: [
              "Each control will succeed",
              "Each control may fail, so layer them",
              "Only the perimeter matters",
              "Logging is optional",
            ],
            answer: 1,
          },
        ],
      },
    },
    {
      id: "l-2-1-3",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Zero Trust and the Risk Equation",
      description: "Never trust, always verify — plus the math you'll see in risk reports.",
      estMinutes: 10,
      difficulty: "easy",
      body: `# Zero Trust and the Risk Equation

## Zero Trust

The old model: a hard perimeter, soft inside. Once you're on the corp LAN, you're trusted.
The reality: laptops are mobile, services are SaaS, supply chains compromise insiders.

**Zero Trust**: every request is authenticated and authorized as if it came from the internet. The principles, condensed:

1. **Verify explicitly** — strong MFA, device posture checks, conditional access.
2. **Use least privilege** — JIT, short-lived tokens.
3. **Assume breach** — micro-segmentation, anomaly detection.

You won't deploy a zero-trust architecture in a week, but every control you encounter slots into this model. Recognize the language.

## The risk equation

A common formulation:

\`\`\`
Risk = Threat × Vulnerability × Impact
\`\`\`

Or in plain English: the chance that someone wants to attack you, multiplied by their likelihood of succeeding, multiplied by what it costs you if they do.

## Working it

Imagine an internet-facing FTP server with weak creds.

- Threat: high (commodity scanners hit it constantly).
- Vulnerability: high (weak creds).
- Impact: depends — what's on it? PII? Build artifacts? Public files?

You can mitigate at any of the three levers:

- **Threat** — reduce attack surface (no internet exposure).
- **Vulnerability** — patch, MFA, strong creds.
- **Impact** — encrypt at rest, segment, monitor egress.

Most security spend is on vulnerability and impact reduction. Threat reduction is often the cheapest if you can do it (just don't expose the thing).`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "Which is closest to a Zero Trust principle?",
            options: [
              "Trust traffic from the corp network without checks",
              "Authenticate and authorize every request, regardless of source",
              "Disable logging on internal networks",
              "Drop all encrypted traffic",
            ],
            answer: 1,
          },
          {
            prompt: "If the threat is high but impact is near-zero, the risk is:",
            options: ["Always high", "Always medium", "Low — even popular targets matter little if loss is trivial", "Equal to vulnerability"],
            answer: 2,
          },
        ],
      },
    },
  ],
};
