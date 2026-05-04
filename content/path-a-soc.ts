import type { Path } from "@/lib/types";

const PATH_ID = "path-a-soc";

export const pathSoc: Path = {
  id: PATH_ID,
  tier: 3,
  title: "Path A — SOC Analyst / Defensive Operations",
  shortTitle: "SOC Analyst",
  summary:
    "Defensive operations, SIEM, log analysis, network and endpoint detection, incident response, and threat intelligence. Direct alignment with the CAF Cyber Operator role.",
  accent: "green",
  recommended: true,
  prereqs: ["tier1-foundations", "tier2-security"],
  modules: [
    // A.1
    {
      id: "mod-a-1-soc-ops",
      pathId: PATH_ID,
      title: "A.1 — SOC Operations Overview",
      summary:
        "How a real SOC works: tiers, workflows, on-call, ticketing, and the analyst's day.",
      lessons: [
        {
          id: "l-a-1-1",
          moduleId: "mod-a-1-soc-ops",
          pathId: PATH_ID,
          title: "Inside a SOC",
          description: "Tiers 1/2/3, escalation, the alert lifecycle, and what 'good' looks like.",
          estMinutes: 11,
          difficulty: "intro",
          body: `# Inside a SOC

A Security Operations Center is a team — usually 24x7 in mature orgs — responsible for monitoring, detecting, triaging, and initially responding to security events.

## Tiers

| Tier | Role | Skills emphasized |
|------|------|-------------------|
| 1 | Triage / monitoring | Pattern recognition, ticket hygiene, escalation discipline |
| 2 | Investigation | Log analysis, scripting, IR fundamentals, network/endpoint forensics |
| 3 | Threat hunting / engineering | Detection engineering, malware analysis, custom tooling |

The CAF Cyber Operator role at CFNOC blends Tier 1/2/3 work depending on cell and watch. Expect to spend the first stretch on Tier 1/2 patterns (alert triage, IR playbooks).

## The alert lifecycle

1. **Detection fires** — a SIEM rule, EDR alert, or ticket from a user.
2. **Triage** — Is this real? Severity? Scope?
3. **Investigation** — Pull logs, PCAPs, host telemetry. Form a hypothesis.
4. **Containment** — Isolate, block, disable accounts.
5. **Eradication** — Remove the cause.
6. **Recovery** — Restore service, validate.
7. **Lessons learned** — Update runbooks and detections.

For most alerts you stop at step 2 (false positive). For real incidents you and the IR team do all seven.

## Ticket hygiene

Boring but critical:

- Every alert closed with a one-line "what was it / what did I do" note.
- Linked artifacts (hash, IP, user, host).
- Time to acknowledgement and time to closure tracked.
- A finished ticket should let a colleague reconstruct your reasoning at a glance.

## Metrics that matter

- **MTTD** — Mean Time to Detect.
- **MTTR** — Mean Time to Respond.
- **Dwell time** — how long before detection.
- **False positive rate** per detection.

You'll see these in your team's dashboards. Drive them down.`,
          exercise: {
            kind: "quiz",
            questions: [
              {
                prompt: "Mean Time to Detect (MTTD) measures:",
                options: [
                  "How fast a vendor patches",
                  "How long from compromise to detection",
                  "How quickly a ticket closes",
                  "Total downtime",
                ],
                answer: 1,
              },
              {
                prompt: "First step in the alert lifecycle is:",
                options: ["Eradication", "Detection", "Triage", "Recovery"],
                answer: 1,
              },
              {
                prompt: "A high false-positive rate primarily harms:",
                options: ["Endpoint performance", "Analyst attention and morale", "Bandwidth", "Disk space"],
                answer: 1,
              },
            ],
          },
        },
      ],
    },

    // A.2
    {
      id: "mod-a-2-logs",
      pathId: PATH_ID,
      title: "A.2 — Log Analysis Fundamentals",
      summary:
        "Windows Event Logs, Linux syslog, and web server logs — what's there and how to read them.",
      lessons: [
        {
          id: "l-a-2-1",
          moduleId: "mod-a-2-logs",
          pathId: PATH_ID,
          title: "Windows Event IDs You Must Know",
          description: "The fifteen IDs every defender should recognize on sight.",
          estMinutes: 13,
          difficulty: "easy",
          body: `# Windows Event IDs You Must Know

| ID | Channel | Meaning |
|----|---------|---------|
| 4624 | Security | Successful logon |
| 4625 | Security | Failed logon |
| 4634 | Security | Logoff |
| 4648 | Security | Explicit credentials (e.g., RunAs) |
| 4672 | Security | Special privileges assigned |
| 4720 | Security | User account created |
| 4732 | Security | Member added to local group |
| 4756 | Security | Member added to universal group |
| 4768 | Security | Kerberos TGT requested |
| 4769 | Security | Kerberos service ticket requested |
| 4776 | Security | NTLM authentication |
| 4798 | Security | User's local groups enumerated |
| 7045 | System | New service installed |
| 1102 | Security | Audit log cleared (red flag) |
| 4104 | PowerShell/Operational | Script block logging |

## Logon types (in 4624/4625)

| Type | Means |
|------|-------|
| 2  | Interactive (console) |
| 3  | Network (SMB, IPC) |
| 4  | Batch / scheduled task |
| 5  | Service |
| 7  | Unlock |
| 8  | NetworkCleartext (bad) |
| 9  | NewCredentials (RunAs /netonly) |
| 10 | RemoteInteractive (RDP) |
| 11 | CachedInteractive |

Know these mappings. "An RDP logon (type 10) succeeded as Domain Admin from an unusual workstation" is *the* alert.

## Sysmon — the must-have add-on

Microsoft Sysinternals. Fills gaps in built-in logging:

- Event 1: Process create (with full command line and hashes).
- Event 3: Network connection.
- Event 7: Image loaded.
- Event 11: File created.
- Event 22: DNS query.

Most Splunk/ELK detection libraries assume Sysmon is on. Standardize on a tuned Sysmon config (SwiftOnSecurity's is the popular baseline).`,
          exercise: {
            kind: "quiz",
            questions: [
              {
                prompt: "Event 1102 indicates:",
                options: [
                  "A Windows Update installed",
                  "A user changed their password",
                  "The Security audit log was cleared (suspicious)",
                  "A Kerberos ticket was issued",
                ],
                answer: 2,
              },
              {
                prompt: "Logon type 10 is:",
                options: ["Service", "RemoteInteractive (RDP)", "Network", "Batch"],
                answer: 1,
              },
              {
                prompt: "Sysmon Event ID 1 captures:",
                options: ["Process create + command line + hash", "DNS queries", "TCP connections", "File deletions"],
                answer: 0,
              },
              {
                prompt: "Why is Event 4648 interesting?",
                options: [
                  "It's a normal logoff",
                  "It captures use of explicit credentials — common in lateral movement",
                  "It's only for service accounts",
                  "It indicates DNS was queried",
                ],
                answer: 1,
              },
            ],
          },
        },
        {
          id: "l-a-2-2",
          moduleId: "mod-a-2-logs",
          pathId: PATH_ID,
          title: "Linux Auth and Web Logs",
          description: "Where to look on a Linux server when you suspect intrusion.",
          estMinutes: 11,
          difficulty: "easy",
          body: `# Linux Auth and Web Logs

## /var/log layout

| Path | Contents |
|------|---------|
| \`/var/log/auth.log\` (Debian) or \`/var/log/secure\` (RHEL) | sshd, sudo, PAM |
| \`/var/log/syslog\` or \`/var/log/messages\` | General system |
| \`/var/log/kern.log\` | Kernel |
| \`/var/log/audit/audit.log\` | auditd events |
| \`/var/log/nginx/access.log\` | Web access |
| \`/var/log/nginx/error.log\` | Web errors |
| \`/var/log/apache2/access.log\` | Apache equivalent |
| \`/var/log/lastlog\` | Last login per user (binary) |
| \`/var/log/wtmp\` | All login records (binary; \`last\`) |
| \`/var/log/btmp\` | Bad login attempts (\`lastb\`) |

## Common SSH log patterns

\`\`\`
Failed password for invalid user admin from 1.2.3.4 port 35112 ssh2
Failed password for root from 1.2.3.4 port 35113 ssh2
Accepted publickey for operator from 10.0.0.6 port 49250 ssh2
\`\`\`

A real attacker pattern: hundreds of "Failed" then a single "Accepted" from the same IP — credentials stuffed.

## Web access log (combined format)

\`\`\`
1.2.3.4 - - [03/May/2026:09:14:21 +0000] "GET /admin HTTP/1.1" 401 412 "-" "curl/7.88"
\`\`\`

Fields: IP, ident, user, time, request, status, bytes, referer, UA. SOC questions you can answer with this:

- Top URIs that 401/403'd by IP — credential stuffing or scanning.
- Spikes of 5xx — possible exploitation.
- UA strings without normal browser markers — automation.

## Practical: tail -F

\`\`\`
sudo tail -F /var/log/auth.log
\`\`\`

Watch new lines stream as you do work on another terminal. Lifesaver for debugging.

You'll do real log analysis in the SIEM module next. This is the source of truth.`,
        },
      ],
    },

    // A.3
    {
      id: "mod-a-3-siem",
      pathId: PATH_ID,
      title: "A.3 — SIEM Deep Dive",
      summary:
        "SPL basics, ELK queries, dashboards, and writing detection rules. Includes SPL practice exercises.",
      lessons: [
        {
          id: "l-a-3-1",
          moduleId: "mod-a-3-siem",
          pathId: PATH_ID,
          title: "Splunk SPL Basics",
          description: "search, where, stats, sort — 80% of SPL is these.",
          estMinutes: 12,
          difficulty: "easy",
          body: `# Splunk SPL Basics

SPL (Search Processing Language) is a pipeline like the Unix shell — \`|\` glues stages.

## Anatomy of a search

\`\`\`
search index=auth sourcetype=linux_secure action=failure
| stats count by user, src_ip
| sort -count
| head 20
\`\`\`

Step by step:

1. \`search ...\` — pull events with these fields. Often the index/sourcetype filter is implicit if set as default.
2. \`stats count by ...\` — group and count.
3. \`sort -count\` — descending by count.
4. \`head 20\` — top 20.

## Frequent commands

| Command | Use |
|---------|-----|
| \`search\` | filter |
| \`where\` | filter on computed fields, math/comparison |
| \`stats\` | aggregations: count, sum, avg, dc (distinct count), values |
| \`top\` | top N values of a field |
| \`rare\` | least common values |
| \`table\` | pick columns |
| \`rename\` | rename fields |
| \`eval\` | compute new fields |
| \`dedup\` | remove duplicates by field |
| \`bin _time span=1h\` | time bucketing |
| \`tstats\` | accelerated counts off data models |

## Worked example

> *"Show me users with at least 5 failed SSH logins in the last hour, sorted by attempt count."*

\`\`\`
search index=auth action=failure
| bin _time span=1h
| stats count as fails by user
| where fails >= 5
| sort -fails
\`\`\`

We'll let you play with a simulated dataset on the next lesson.`,
          exercise: {
            kind: "quiz",
            questions: [
              {
                prompt: "Which command groups events and counts them per user?",
                options: ["stats count by user", "where user > 0", "top user", "table user count"],
                answer: 0,
              },
              {
                prompt: "stats dc(field) returns:",
                options: ["sum of field", "distinct count of values", "the most common value", "first-seen time"],
                answer: 1,
              },
              {
                prompt: "Sort descending by count is written:",
                options: ["sort count desc", "sort by -count", "sort -count", "sort count -1"],
                answer: 2,
              },
            ],
          },
        },
        {
          id: "l-a-3-2",
          moduleId: "mod-a-3-siem",
          pathId: PATH_ID,
          title: "SPL Practice — Brute Force Hunt",
          description: "Find the ranking of failed logins per source IP in a simulated auth dataset.",
          estMinutes: 18,
          difficulty: "medium",
          body: `# SPL Practice — Brute Force Hunt

You've been handed a simulated **auth_logs** dataset (sshd events). Your job: find the source IPs with the most failed logins and rank them.

## What you need to write

\`\`\`
search action=failure
| stats count by src_ip
| sort -count
\`\`\`

Or equivalently:

\`\`\`
search action="failure" | top 10 src_ip
\`\`\`

Use the simulator on the right. The expected SPL keywords: **search**, **action=failure**, and either **stats**+**by src_ip** or **top src_ip**.

> Tip: the simulator is forgiving — it just checks for the presence of the keywords listed under the editor.`,
          exercise: {
            kind: "spl",
            dataset: "auth_logs",
            goals: [
              "Filter events to only failed authentication attempts",
              "Group/count by source IP",
              "Sort descending by count",
            ],
            expects: ["search", "action=failure", "src_ip"],
            hints: [
              "Start with: search action=failure",
              "Aggregate: | stats count by src_ip",
              "Then: | sort -count",
            ],
          },
        },
        {
          id: "l-a-3-3",
          moduleId: "mod-a-3-siem",
          pathId: PATH_ID,
          title: "SPL Practice — Web Recon Detection",
          description: "Spot scanning behavior in web access logs.",
          estMinutes: 18,
          difficulty: "medium",
          body: `# SPL Practice — Web Recon Detection

Dataset: **web_access** (HTTP access logs).

## Goal

Identify clients that hammered the \`/admin\` URI with non-200 status codes, and rank them.

A reasonable SPL:

\`\`\`
search uri="/admin" status!=200
| stats count by src_ip
| sort -count
\`\`\`

The SPL simulator on the right checks the keywords \`uri=\` and \`stats\` (or \`top\`) and \`src_ip\`.`,
          exercise: {
            kind: "spl",
            dataset: "web_access",
            goals: [
              "Filter to /admin requests",
              "Group/count by source IP",
              "Sort descending or use top",
            ],
            expects: ["uri", "src_ip"],
            hints: [
              "search uri=\"/admin\"",
              "| stats count by src_ip",
              "| sort -count   (or use top src_ip)",
            ],
          },
        },
        {
          id: "l-a-3-4",
          moduleId: "mod-a-3-siem",
          pathId: PATH_ID,
          title: "Writing Detection Rules",
          description: "From a hunt query to a deployed alert. The lifecycle.",
          estMinutes: 11,
          difficulty: "medium",
          body: `# Writing Detection Rules

A SPL hunt query becomes a detection rule when it:

1. Runs on a schedule (every 5–15 min).
2. Triggers an alert when results > 0 (or some threshold).
3. Lands in a queue with a clear runbook.

## Thresholds that matter

- **Sensitivity** — how aggressive (lower threshold = more alerts).
- **Specificity** — how often it fires on real bad vs background.

You want both high. In practice, you trade off and tune.

## A worked example

Detection: *"Alert on users with ≥10 failed SSH logins in 10 minutes from a single source IP."*

\`\`\`
index=auth action=failure
| bucket _time span=10m
| stats count as fails by _time, user, src_ip
| where fails >= 10
\`\`\`

## ATT&CK mapping and runbook

A good rule includes:

- **Name** — e.g., "SSH Brute Force - Single Source"
- **ATT&CK** — T1110.001
- **Severity** — medium (low if low impact target).
- **Runbook**:
  1. Confirm the source IP — corp range or external?
  2. Check if the user account exists.
  3. Look for a successful 4624 / Accepted soon after.
  4. If success → IR ticket; if not → block source if external, watchlist.

## False positive sources

- Legitimate vulnerability scanners.
- Misconfigured monitoring scripts.
- Credential rotation gone wrong.

Keep an "exception" sublist on your team's wiki — known sources you've cleared.`,
          exercise: {
            kind: "quiz",
            questions: [
              {
                prompt: "A detection rule that fires for every failed login is:",
                options: ["Sensitive but not specific", "Specific but not sensitive", "Both", "Neither"],
                answer: 0,
              },
              {
                prompt: "ATT&CK T1110 covers:",
                options: ["Phishing", "Brute Force", "Process injection", "OS credential dumping"],
                answer: 1,
              },
            ],
          },
        },
      ],
    },

    // A.4
    {
      id: "mod-a-4-network",
      pathId: PATH_ID,
      title: "A.4 — Network Traffic Analysis",
      summary:
        "Wireshark and Zeek beyond fundamentals; identifying C2, beaconing, DNS tunnels.",
      lessons: [
        {
          id: "l-a-4-1",
          moduleId: "mod-a-4-network",
          pathId: PATH_ID,
          title: "Identifying C2 and Beaconing",
          description: "Patterns malware uses to call home — and how to spot them.",
          estMinutes: 12,
          difficulty: "medium",
          body: `# Identifying C2 and Beaconing

Once a payload lands, it usually phones home (C2) for instructions. Defenders catch these patterns:

## Beaconing

Regular, periodic outbound connections — every \`N\` seconds plus jitter. The signature isn't the destination; it's the **rhythm**.

In Zeek's \`conn.log\` you can compute inter-arrival times per pair. Outliers are flat distributions clustered around a single interval.

\`\`\`
zeek-cut id.orig_h id.resp_h ts < conn.log | sort -k1,1 -k3,3 | awk '...'
\`\`\`

In Splunk:

\`\`\`
| stats count, avg(_time), stdev(_time) by src_ip, dest_ip
| where stdev < 5     # very regular
\`\`\`

## Domain generation algorithms (DGAs)

Malware computes a daily set of pseudo-random domains and tries them. Look in DNS:
- Many failed lookups (\`NXDOMAIN\`) for randomly-named domains.
- High Shannon entropy in second-level labels (\`hgsdf2x.example\`).

## DNS tunneling

Long subdomains carrying base32/64 data. Look for:
- Unusually long DNS labels (>50 chars).
- Many TXT queries.
- Many distinct subdomains under one parent.

## TLS-based C2

- Self-signed certs, weird CN/SAN values.
- Known JA3/JA3S fingerprints (Cobalt Strike, Sliver, Mythic profiles are publicly tracked).
- Long-lived connections to one IP/SNI on TCP/443.

## TL;DR

Look for **regularity**, **anomalous size**, and **anomalous shape**. C2 hides in volume, not in protocols.`,
          exercise: {
            kind: "quiz",
            questions: [
              {
                prompt: "A pattern of one TCP connection every 60s ± 2s to the same external host is most consistent with:",
                options: ["NTP", "Beaconing C2", "DNS resolution", "DHCP renewal"],
                answer: 1,
              },
              {
                prompt: "JA3 fingerprints client TLS hellos. They're useful because:",
                options: [
                  "They include the user's password",
                  "They're stable per-tool/version, so known C2 frameworks can be matched",
                  "They reveal the certificate's issuer",
                  "They decrypt the session",
                ],
                answer: 1,
              },
              {
                prompt: "Many NXDOMAIN responses for randomly-named domains suggest:",
                options: ["Cache poisoning", "DGA-driven malware", "DNS over HTTPS", "Recursive resolver outage"],
                answer: 1,
              },
            ],
          },
        },
      ],
    },

    // A.5
    {
      id: "mod-a-5-endpoint",
      pathId: PATH_ID,
      title: "A.5 — Endpoint Detection",
      summary:
        "EDR concepts, Sysmon, common IOCs, and process trees.",
      lessons: [
        {
          id: "l-a-5-1",
          moduleId: "mod-a-5-endpoint",
          pathId: PATH_ID,
          title: "EDR and Sysmon Patterns",
          description: "What process trees attackers leave — and what an EDR shows.",
          estMinutes: 12,
          difficulty: "medium",
          body: `# EDR and Sysmon Patterns

## What an EDR sees

- Every process create with command line, parent, hashes.
- Every file write by suspicious processes.
- Network connections per process.
- Registry writes, persistence keys.
- Driver loads.

The EDR's value is the **graph**: who spawned what.

## Patterns to recognize

### Office spawning shells

Word/Excel as parent of \`powershell.exe\` or \`cmd.exe\` is almost always bad in modern environments (macros are off by default for files from internet).

### LOLBins (living off the land)

Built-in binaries used maliciously:
- \`powershell.exe -nop -w hidden -enc <base64>\` → encoded command.
- \`rundll32.exe javascript:..\\..\\mshtml,RunHTMLApplication ...\` → mshta-style script.
- \`regsvr32.exe /s /i:URL scrobj.dll\` → script over network.
- \`mshta.exe http://...\` → run remote HTA.
- \`certutil.exe -urlcache -split -f http://...\` → HTTP downloader.
- \`bitsadmin /transfer ...\` → BITS download.
- \`wmic process call create ...\` → remote/local process spawn.

### Suspicious child of explorer

A user double-clicks "Invoice.docx.lnk" → \`explorer.exe\` spawns \`cmd.exe\` → script runs. The full command line goes in your alert.

### LSASS access

Any process opening \`lsass.exe\` with handle access \`0x1410\`/\`0x1010\` is potentially Mimikatz. EDRs alert on this. Sysmon Event 10 (process access).

## A defender's hunt

\`\`\`
Sysmon EID=1 ParentImage in (winword.exe, excel.exe, powerpnt.exe, outlook.exe)
   AND Image in (cmd.exe, powershell.exe, wscript.exe, mshta.exe)
\`\`\`

You'd be amazed how often that catches the start of an intrusion.`,
          exercise: {
            kind: "spl",
            dataset: "edr_alerts",
            goals: [
              "Filter to high-severity EDR alerts",
              "Group/count by host",
              "Sort to find the noisiest hosts",
            ],
            expects: ["severity=high", "host"],
            hints: [
              "Start: search severity=high",
              "Aggregate: | stats count by host",
              "Sort: | sort -count",
            ],
          },
        },
      ],
    },

    // A.6
    {
      id: "mod-a-6-attack",
      pathId: PATH_ID,
      title: "A.6 — MITRE ATT&CK in Practice",
      summary:
        "Mapping observed behavior to TTPs; Navigator; coverage and gaps.",
      lessons: [
        {
          id: "l-a-6-1",
          moduleId: "mod-a-6-attack",
          pathId: PATH_ID,
          title: "Mapping Behavior to TTPs",
          description: "Take a real-ish event chain and produce ATT&CK tags.",
          estMinutes: 11,
          difficulty: "medium",
          body: `# Mapping Behavior to TTPs

## Workflow

1. Pull the alert + adjacent events.
2. Walk through the kill chain in order.
3. Tag each step with the most specific ATT&CK ID you can.
4. Identify gaps — where did your sensors NOT see something?

## A worked chain

Telemetry:

- 09:14:21 — Email delivered with attachment \`Invoice.zip\` containing \`Invoice.lnk\`.
- 09:15:02 — User opens the LNK; \`explorer.exe\` → \`powershell.exe -nop -w hidden -enc ...\`.
- 09:15:12 — PowerShell child writes \`%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\update.ps1\`.
- 09:15:30 — Outbound TLS to \`195.0.0.5:443\`, JA3 matches Cobalt Strike default profile.
- 09:18:55 — \`reg add HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\` for persistence.

Map:

| Step | Tactic | Technique |
|------|--------|-----------|
| Email + LNK | Initial Access | T1566.001 |
| LNK launches PS | Execution | T1059.001 |
| Hidden PS w/ -enc | Defense Evasion | T1027 |
| Startup folder | Persistence | T1547.001 |
| C2 over TLS | C2 | T1071.001 |
| Run key | Persistence | T1547.001 |

## Why bother

- Coverage gets measurable in Navigator.
- Reports across teams use the same vocabulary.
- Detection engineers can backtrack and ask "do we have a rule for T1547.001?"

## Practice tip

Read public reports (CrowdStrike, Mandiant, Microsoft). They tag TTPs explicitly. Try to predict the IDs before you see them.`,
          resources: {
            articles: [
              { title: "ATT&CK Navigator", url: "https://mitre-attack.github.io/attack-navigator/", free: true },
              { title: "Mandiant M-Trends Report", url: "https://www.mandiant.com/m-trends", free: true },
            ],
          },
          exercise: {
            kind: "quiz",
            questions: [
              {
                prompt: "Hidden PowerShell with -enc flag maps best to:",
                options: ["T1059.001 + T1027 (Defense Evasion: Obfuscated Files)", "T1078", "T1190", "T1003"],
                answer: 0,
              },
              {
                prompt: "A Run key under HKCU is which technique?",
                options: ["T1547.001 (Boot/Logon Autostart - Registry Run Keys)", "T1098", "T1136", "T1543"],
                answer: 0,
              },
            ],
          },
        },
      ],
    },

    // A.7
    {
      id: "mod-a-7-ti",
      pathId: PATH_ID,
      title: "A.7 — Threat Intelligence Fundamentals",
      summary: "IOCs, TTPs, threat feeds, OSINT, and MISP.",
      lessons: [
        {
          id: "l-a-7-1",
          moduleId: "mod-a-7-ti",
          pathId: PATH_ID,
          title: "From IOCs to Intelligence",
          description: "The pyramid of pain and why TTPs beat IPs.",
          estMinutes: 10,
          difficulty: "easy",
          body: `# From IOCs to Intelligence

## David Bianco's Pyramid of Pain

The harder it is for an adversary to change a thing, the more painful it is when you detect on it.

\`\`\`
TTPs                ◀─ hardest to change (most pain)
  ▲
Tools
  ▲
Network/Host artifacts
  ▲
Domain names
  ▲
IP addresses
  ▲
Hashes              ◀─ easiest to change
\`\`\`

A detection rule keyed on a single hash is brittle — the attacker recompiles. A rule on a behavior (LOLBin sequence, command-line pattern) survives.

## Sources

- **Vendor reports** — Mandiant, CrowdStrike, Microsoft Threat Intelligence Center, Talos.
- **Free feeds** — abuse.ch URLhaus / SSL Blacklist / ThreatFox.
- **CSE / NCSC bulletins** — sector-relevant.
- **MISP** — community sharing platform.

## Operationalizing

Don't dump every IOC into your blocklist. Score them:

- **Confidence** — how sure?
- **Severity** — if true, how bad?
- **Decay** — IPs and domains have short half-lives.

Most teams convert high-confidence IOCs to blocks and lower-confidence to watchlists/SIEM correlations.

## Outputs of a TI cell

- **Bulletins** — "this campaign is targeting our sector."
- **Detection ideas** — "rule for T1059.001 with these patterns."
- **Hunt hypotheses** — "look for these LOLBin combinations in last 30 days."
- **IOC packages** — sharing with peers.`,
          exercise: {
            kind: "quiz",
            questions: [
              {
                prompt: "Which is hardest for an attacker to change?",
                options: ["File hash", "IP address", "TTP", "Domain name"],
                answer: 2,
              },
              {
                prompt: "A 7-day-old IP IOC for an active C2 should be:",
                options: ["Permanently blocked", "Treated with caution; IPs decay fast", "Ignored", "Used as evidence in court"],
                answer: 1,
              },
            ],
          },
          resources: {
            articles: [
              { title: "Pyramid of Pain (David Bianco)", url: "https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html", free: true },
              { title: "abuse.ch", url: "https://abuse.ch/", free: true },
            ],
          },
        },
      ],
    },

    // A.8
    {
      id: "mod-a-8-ir",
      pathId: PATH_ID,
      title: "A.8 — Incident Response",
      summary:
        "NIST IR lifecycle, evidence collection, chain of custody, communications.",
      lessons: [
        {
          id: "l-a-8-1",
          moduleId: "mod-a-8-ir",
          pathId: PATH_ID,
          title: "NIST 800-61 Lifecycle",
          description: "Preparation → Detection → Containment → Eradication → Recovery → Lessons Learned.",
          estMinutes: 11,
          difficulty: "easy",
          body: `# NIST 800-61 Lifecycle

The canonical incident response cycle. Memorize the phases — every IR runbook you'll see is a riff on this.

## 1. Preparation

Before anything happens. Build:

- Runbooks for top scenarios (ransomware, BEC, insider).
- Contact tree.
- Communication templates (internal exec, legal, comms, customers).
- Forensic toolkit ready and tested.
- Tabletop exercises every quarter.

## 2. Detection & Analysis

The SOC fires the alert. Triage. Decide if it's an incident. Set initial scope.

## 3. Containment

Short-term: isolate hosts, disable accounts, block IOCs.
Long-term: re-image, rotate keys, segment.

Trade-off: containment can erase evidence. Always **preserve first, contain second** — image disks, dump RAM.

## 4. Eradication

Remove the cause: persistence, accounts, malware, vulnerable software.

## 5. Recovery

Restore service. Validate (don't trust the rebuilt host on day 1).

## 6. Lessons Learned

Post-incident review. Update detections. Update runbooks. Share with the SOC. **Don't blame humans for system failures.**

## Chain of custody (analyst-relevant)

If anything might end up in court (insider abuse, fraud), evidence handling matters:

- Hash before and after collection (\`sha256sum\`).
- Document who, what, when, where, why.
- Use write-blockers on disks.
- Keep originals; work on copies.

You won't usually be the lead investigator, but knowing the language matters.`,
          exercise: {
            kind: "quiz",
            questions: [
              {
                prompt: "Imaging a host before pulling the network is to:",
                options: [
                  "Save bandwidth",
                  "Preserve volatile evidence (RAM, network state) before disturbing it",
                  "Bypass EDR",
                  "Re-create the host elsewhere",
                ],
                answer: 1,
              },
              {
                prompt: "Which phase is most often skipped/neglected?",
                options: ["Preparation", "Containment", "Recovery", "Lessons Learned"],
                answer: 3,
                explanation:
                  "Lessons Learned. Teams move on to the next fire. Schedule it; protect the time.",
              },
            ],
          },
          resources: {
            articles: [
              { title: "NIST SP 800-61r2", url: "https://csrc.nist.gov/publications/detail/sp/800-61/rev-2/final", free: true },
              { title: "SANS DFIR Cheat Sheets", url: "https://www.sans.org/posters/", free: true },
            ],
          },
        },
      ],
    },

    // A.9
    {
      id: "mod-a-9-malware",
      pathId: PATH_ID,
      title: "A.9 — Malware Analysis Basics",
      summary: "Static vs dynamic, sandboxing with Any.Run and VirusTotal.",
      lessons: [
        {
          id: "l-a-9-1",
          moduleId: "mod-a-9-malware",
          pathId: PATH_ID,
          title: "Static vs Dynamic, Safely",
          description: "What you can learn from a sample without detonating it.",
          estMinutes: 10,
          difficulty: "easy",
          body: `# Static vs Dynamic Analysis

Two complementary approaches. **Always do static first** — you may decide detonation is unwise.

## Static (no execution)

- File type (\`file sample.exe\`).
- Size, hashes (\`md5sum\`, \`sha256sum\`).
- VirusTotal lookup of the hash.
- Strings (\`strings -a -el sample.exe\` for unicode + ASCII).
- PE analysis (\`pefile\`, \`peStudio\`, \`die\`).
- Imports/exports — what APIs does it use?
- YARA rules — are there hits in known rule packs?

## Dynamic (execution in a controlled environment)

- A sandbox: Any.Run (free with limits), Cuckoo, VirtualBox + INetSim + ProcMon.
- Watch process tree, file writes, registry writes, network traffic.
- Capture memory; pull strings post-execution (often more meaningful than static).

## Online services (free for hashes)

- **VirusTotal** — multi-AV verdict, sandbox runs, related campaigns.
- **Hybrid Analysis** — similar to VT.
- **MalwareBazaar** (abuse.ch) — sample sharing, search.
- **Any.Run** — interactive sandbox; you watch the run.
- **URLhaus** — URL reputation.
- **Triage / Hatching** — auto-sandbox.

## Cautions

- A hash search on VirusTotal is **public**. Anyone watching your APT can see you saw it. For sensitive incidents, use **private** Tier API or local detonation.
- Don't run unknown binaries on your own machine. Ever.

You won't do deep RE in the SOC role — but you'll triage hashes daily.`,
          exercise: {
            kind: "quiz",
            questions: [
              {
                prompt: "First action when you've got an unknown binary at the SOC:",
                options: [
                  "Run it on your workstation",
                  "Compute its hash and look it up on VirusTotal",
                  "Email it to a colleague",
                  "Delete it",
                ],
                answer: 1,
              },
              {
                prompt: "Strings extraction is most useful for:",
                options: [
                  "Decompiling the program",
                  "Finding readable indicators (URLs, paths, registry keys) embedded in binaries",
                  "Detecting buffer overflows",
                  "Computing hashes",
                ],
                answer: 1,
              },
            ],
          },
          resources: {
            tools: [
              { name: "VirusTotal", url: "https://www.virustotal.com/" },
              { name: "Any.Run", url: "https://any.run/" },
              { name: "MalwareBazaar", url: "https://bazaar.abuse.ch/" },
            ],
          },
        },
      ],
    },

    // A.10
    {
      id: "mod-a-10-capstone",
      pathId: PATH_ID,
      title: "A.10 — Capstone: Multi-Stage Incident",
      summary: "Investigate a simulated multi-stage incident from logs.",
      lessons: [
        {
          id: "l-a-10-1",
          moduleId: "mod-a-10-capstone",
          pathId: PATH_ID,
          title: "Capstone — Tying It All Together",
          description: "Use the SPL simulator across all three datasets to walk a chain of events.",
          estMinutes: 25,
          difficulty: "hard",
          body: `# Capstone — Tying It All Together

You're on watch. Three datasets are in front of you in the simulator across the next exercises:

- **auth_logs** — sshd events.
- **web_access** — web server access logs.
- **edr_alerts** — endpoint alerts.

Your hypothesis (rough storyline):

> "An external IP has been scraping our login page, brute-forcing SSH, and we've seen a suspicious PowerShell run on a workstation."

Walk it like an analyst would.

## Goal queries

1. From **auth_logs** — confirm there are failed SSH logins from external IPs (203.0.113.7 or 198.51.100.42) using a search and stats by src_ip.

This exercise's simulator on the right is configured for the auth_logs dataset; expected keywords are \`search\`, \`action=failure\`, and \`src_ip\`.

After this lesson is complete, browse the other modules' SPL labs to keep practicing.`,
          exercise: {
            kind: "spl",
            dataset: "auth_logs",
            goals: [
              "Filter auth events to failures only",
              "Group/count by source IP",
              "Sort to find the noisy external sources",
            ],
            expects: ["search", "action=failure", "src_ip"],
            hints: [
              "search action=failure",
              "| stats count by src_ip",
              "| sort -count",
            ],
          },
        },
      ],
    },
  ],
};
