import type { Path } from "@/lib/types";

const PATH_ID = "path-d-nvea";

export const pathNvea: Path = {
  id: PATH_ID,
  tier: 3,
  title: "Path D — Network Vulnerability Assessment",
  shortTitle: "NVEA",
  summary:
    "CAF-specific specialty: asset discovery, vulnerability management lifecycle, scanning tools, risk reporting, and compliance frameworks.",
  accent: "purple",
  prereqs: ["tier1-foundations", "tier2-security"],
  modules: [
    {
      id: "mod-d-1-assets",
      pathId: PATH_ID,
      title: "D.1 — Asset Discovery and Management",
      summary: "If you don't know what you have, you can't defend it.",
      lessons: [
        {
          id: "l-d-1-1",
          moduleId: "mod-d-1-assets",
          pathId: PATH_ID,
          title: "Discovery Methods",
          description: "Active scanning, passive listening, and integrations.",
          estMinutes: 10,
          difficulty: "easy",
          body: `# Discovery Methods

You can't scan what you don't know exists. Asset inventory is the bedrock.

## Methods

- **Active scanning** — Nmap sweeps, ICMP, ARP probes. Useful but noisy.
- **Passive monitoring** — Zeek logs, NetFlow. Sees devices without probing.
- **DHCP / DNS records** — every device that ever got an IP.
- **AD computer accounts** — domain-joined assets.
- **Cloud APIs** — single source for cloud-managed assets.
- **CMDB integration** — dump from ServiceNow/Jira.

## Reconciliation

The hard problem: combining sources without duplicates. A laptop has:
- A DHCP record by MAC.
- An AD computer account by name.
- An EDR record by host ID.
- A user assignment in HR.

Match across these. Tools like Axonius and runZero specialize here.

## What good looks like

- Every asset → owner.
- Every asset → criticality tag.
- Stale asset reaper (nothing-seen-in-30-days).`,
        },
      ],
    },
    {
      id: "mod-d-2-vmlife",
      pathId: PATH_ID,
      title: "D.2 — Vulnerability Management Lifecycle",
      summary: "From scan to closed ticket — and how to not drown.",
      lessons: [
        {
          id: "l-d-2-1",
          moduleId: "mod-d-2-vmlife",
          pathId: PATH_ID,
          title: "The Lifecycle",
          description: "Scan → triage → remediate → verify → report.",
          estMinutes: 10,
          difficulty: "easy",
          body: `# Vulnerability Management Lifecycle

## Phases

1. **Discover** — assets identified.
2. **Assess** — vulnerability scans run.
3. **Prioritize** — score and rank.
4. **Remediate** — patch, mitigate, accept.
5. **Verify** — re-scan to confirm.
6. **Report** — to leadership and operators.

## Prioritization beyond CVSS

CVSS alone over-rates network-exploitable bugs that aren't actually exposed. Modern programs combine:

- **CVSS** — severity.
- **EPSS** — exploit probability.
- **KEV (CISA)** — known exploited.
- **Exposure** — internet-facing? authenticated?
- **Asset criticality** — domain controller? printer?

## SLAs

A common pattern:

| Severity | SLA |
|----------|-----|
| Critical / KEV | 7 days |
| High           | 30 days |
| Medium         | 90 days |
| Low            | 180 days |

Hold the line. Exceptions documented and time-boxed.`,
          resources: {
            articles: [
              { title: "CISA KEV", url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog", free: true },
              { title: "EPSS", url: "https://www.first.org/epss/", free: true },
            ],
          },
        },
      ],
    },
    {
      id: "mod-d-3-tools",
      pathId: PATH_ID,
      title: "D.3 — Scanner Tools: Nessus, OpenVAS, Qualys",
      summary: "What each tool does well; tuning to reduce noise.",
      lessons: [
        {
          id: "l-d-3-1",
          moduleId: "mod-d-3-tools",
          pathId: PATH_ID,
          title: "Tool Comparison",
          description: "Pick the right one for the engagement.",
          estMinutes: 8,
          difficulty: "easy",
          body: `# Scanner Tools

| Tool | Strengths |
|------|-----------|
| Nessus (Tenable) | Mature, broad plugin coverage, good auth scans |
| OpenVAS / Greenbone | Open source, decent on commodity infra |
| Qualys | SaaS, good for distributed orgs |
| Rapid7 InsightVM | Strong remediation workflow |

## Tuning for signal

- **Authenticated scans** drastically cut false positives.
- **Plugin sets** — match to environment (don't run Solaris checks on AWS Linux fleets).
- **Bandwidth & timing** — production safety; off-peak windows.
- **Exclusions** — fragile devices (industrial control, printers).

## Dealing with output

A 2,000-line scan report is paralysis. Top-N views, severity buckets, and asset-grouping turn it into work.`,
        },
      ],
    },
    {
      id: "mod-d-4-reporting",
      pathId: PATH_ID,
      title: "D.4 — Reporting and Risk Communication",
      summary: "Communicating to operators and to executives.",
      lessons: [
        {
          id: "l-d-4-1",
          moduleId: "mod-d-4-reporting",
          pathId: PATH_ID,
          title: "Make Reports Useful",
          description: "Two audiences, two formats.",
          estMinutes: 8,
          difficulty: "easy",
          body: `# Make Reports Useful

## Operator report

Per-team, per-system: list of vulns, owners, due dates, evidence, remediation steps.

## Executive report

Trends over time. Are we shrinking the backlog? Are we meeting SLAs? What's the **risk reduction** trend?

A bad executive report is a list of CVEs. A good one is **two charts** and **one paragraph** of narrative.

## Visualizations that work

- Critical/High open by month — a downward slope is the goal.
- SLA compliance percentage.
- Top 10 hosts by open vuln count — drives action.

Avoid the impulse to dump every detail into the deck. Decision-makers need decisions, not data.`,
        },
      ],
    },
    {
      id: "mod-d-5-compliance",
      pathId: PATH_ID,
      title: "D.5 — Compliance Frameworks",
      summary:
        "CSE Top 10, NIST CSF, ISO 27001, and how mapping works.",
      lessons: [
        {
          id: "l-d-5-1",
          moduleId: "mod-d-5-compliance",
          pathId: PATH_ID,
          title: "Frameworks for Operators",
          description: "Why every control eventually has a framework citation.",
          estMinutes: 10,
          difficulty: "easy",
          body: `# Frameworks for Operators

## CSE Top 10

Canada-specific. Plain-language priorities for IT security from the Communications Security Establishment. Good lever in CAF/government contexts.

## NIST CSF

Five functions: Identify, Protect, Detect, Respond, Recover. Versionless and adopted widely.

## NIST 800-53

Detailed control catalog. Specific organizations (US federal) must implement these. Other orgs use it as a reference.

## ISO 27001

International standard. Requires an Information Security Management System (ISMS) and Annex A controls. Common in commercial / multinational contexts.

## How mapping works

You don't pick one framework. You implement controls that **map** to your relevant frameworks. A single control like "MFA on internet-facing services" satisfies CSE Top 10, NIST CSF (Protect), 800-53 (IA-2), and ISO Annex A (A.9.4).

GRC platforms (OneTrust, Drata, Vanta) automate mapping evidence to multiple frameworks.

## What you should know going in

- Don't memorize controls.
- Recognize the major frameworks by name.
- Understand that compliance ≠ security but absence of compliance is a signal.`,
          resources: {
            articles: [
              { title: "CSE Top 10", url: "https://www.cyber.gc.ca/en/guidance/top-10-it-security-actions", free: true },
              { title: "NIST CSF 2.0", url: "https://www.nist.gov/cyberframework", free: true },
            ],
          },
        },
      ],
    },
  ],
};
