import type { Module } from "@/lib/types";

const PATH_ID = "tier1-foundations";
const MODULE_ID = "mod-1-4-windows";

export const module1_4: Module = {
  id: MODULE_ID,
  pathId: PATH_ID,
  title: "1.4 — Windows Fundamentals",
  summary:
    "Architecture, registry, AD basics, PowerShell, and event logs. Most enterprise endpoints run Windows.",
  lessons: [
    {
      id: "l-1-4-1",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Windows Architecture and Registry",
      description: "Subsystems, processes, and the registry hives a defender cares about.",
      estMinutes: 11,
      difficulty: "intro",
      body: `# Windows Architecture and Registry

Windows is split into kernel and user-mode subsystems. The Object Manager and Security Reference Monitor are the parts attackers fight to bypass.

## Critical processes

| Process | Role |
|---------|------|
| \`smss.exe\` | Session manager — first user-mode process |
| \`csrss.exe\` | Client/server runtime; subsystem for Win32 |
| \`wininit.exe\` | Starts services |
| \`services.exe\` | Service control manager |
| \`lsass.exe\` | Local Security Authority — credential store |
| \`svchost.exe\` | Hosts services. **Many** instances normally |

A defender memorizes typical parents:
- \`csrss.exe\` parent → \`smss.exe\`. Anything else is suspicious.
- \`lsass.exe\` parent → \`wininit.exe\`. Mimikatz attacks this process.
- \`explorer.exe\` parent → \`userinit.exe\`.

## The Registry

The registry is a hierarchical key-value store. Five top-level "hives":

| Hive | Common abbrev | Purpose |
|------|---------------|---------|
| HKEY_LOCAL_MACHINE | HKLM | System-wide settings |
| HKEY_CURRENT_USER  | HKCU | Current user |
| HKEY_USERS         | HKU  | All loaded users |
| HKEY_CLASSES_ROOT  | HKCR | File associations |
| HKEY_CURRENT_CONFIG | HKCC | Hardware profile |

## Persistence keys an analyst checks first

- \`HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\`
- \`HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\`
- \`HKLM\\System\\CurrentControlSet\\Services\` (services)
- \`HKLM\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\` (IFEO debugger trick)
- Scheduled tasks: \`HKLM\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Schedule\\TaskCache\`

You don't memorize the strings — you bookmark them. The point is knowing where to look.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "Which process holds password hashes in memory?",
            options: ["explorer.exe", "lsass.exe", "csrss.exe", "winlogon.exe"],
            answer: 1,
            explanation:
              "LSASS (Local Security Authority Subsystem Service) caches credentials in memory. Tools like Mimikatz target it.",
          },
          {
            prompt: "Which registry hive holds per-user run keys?",
            options: ["HKLM", "HKU", "HKCU", "HKCR"],
            answer: 2,
          },
          {
            prompt: "Multiple svchost.exe processes are:",
            options: ["Always malicious", "Normal — services are grouped under svchost", "Indication of a worm", "An OS bug"],
            answer: 1,
          },
        ],
      },
    },
    {
      id: "l-1-4-2",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Active Directory in 10 Minutes",
      description: "Domains, OUs, GPOs, and the privilege graph attackers exploit.",
      estMinutes: 11,
      difficulty: "medium",
      body: `# Active Directory in 10 Minutes

AD is the directory service that runs most enterprises. It's a database of users, computers, groups, and policies, accessed over LDAP and Kerberos.

## Concepts

- **Domain** — security boundary. \`corp.example.com\`.
- **Forest** — collection of domains sharing schema.
- **OU (Organizational Unit)** — a folder for grouping objects to apply policy.
- **GPO (Group Policy Object)** — a bundle of settings linked to OUs.
- **Domain Controller (DC)** — server holding the AD database.
- **Group** — set of users; can be nested.

## Privileged groups (memorize)

- **Domain Admins** — full control of the domain.
- **Enterprise Admins** — across the forest.
- **Schema Admins** — modify the AD schema.
- **Account Operators**, **Server Operators**, **Backup Operators** — escalation paths.

## Authentication: Kerberos vs NTLM

- **Kerberos** is the modern protocol — TGTs, service tickets, all cryptographic.
- **NTLM** is the legacy challenge-response. Susceptible to relay/pass-the-hash.

## Why this matters for defense

Most "lateral movement" in modern intrusions is just abusing AD privileges. The skills you'll build later (BloodHound, ATT&CK lateral movement detection, Sysmon analysis) all assume the picture above. Spend a few minutes drawing it on paper.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "A Domain Controller is:",
            options: [
              "A network firewall in front of the domain",
              "A server that holds the AD database and authenticates users",
              "A workstation with admin rights",
              "A type of GPO",
            ],
            answer: 1,
          },
          {
            prompt: "Pass-the-hash mostly abuses:",
            options: ["Kerberos AS-REP", "NTLM challenge-response", "TLS certificates", "DNS tunnels"],
            answer: 1,
          },
          {
            prompt: "Group Policy is applied to:",
            options: ["Files only", "Network adapters only", "OUs (and their contents)", "TCP sessions"],
            answer: 2,
          },
        ],
      },
    },
    {
      id: "l-1-4-3",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "PowerShell for Defenders",
      description: "Cmdlets, the pipeline, and ten commands you should know cold.",
      estMinutes: 12,
      difficulty: "easy",
      body: `# PowerShell for Defenders

PowerShell is an object pipeline. Cmdlets follow \`Verb-Noun\` (\`Get-Process\`, \`Set-Service\`, \`Stop-Computer\`).

## Ten you'll use weekly

| Cmdlet | Use |
|--------|-----|
| \`Get-Process\` | List processes |
| \`Get-Service\` | List services |
| \`Get-EventLog -LogName Security\` | Read event logs (legacy API) |
| \`Get-WinEvent -LogName Security\` | Read modern event log |
| \`Get-NetTCPConnection\` | Like \`netstat\` |
| \`Get-LocalUser\` | List local accounts |
| \`Get-ChildItem\` (\`gci\`, \`ls\`) | List files |
| \`Select-Object\` (\`select\`) | Pick fields |
| \`Where-Object\` (\`where\`) | Filter |
| \`Export-Csv\` | Save results to CSV |

## Why pipelines matter

\`\`\`powershell
Get-Process | Where-Object { $_.WorkingSet -gt 100MB } |
  Select-Object Name, Id, WorkingSet | Sort-Object WorkingSet -Descending
\`\`\`

That returns memory-hogging processes, sorted, with just the fields you want. The same logic in cmd.exe is painful.

## Defender one-liners

- Find a service running as a non-system user:
  \`Get-CimInstance Win32_Service | where { $_.StartName -notlike "*SYSTEM*" -and $_.StartName -notlike "*LocalService*" }\`
- Last 50 failed logons:
  \`Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 50\`

You won't run these in this simulator (no Windows here), but knowing the shape now means you'll move faster when you sit at a real Windows endpoint or jump host.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "Which cmdlet reads modern Windows event logs and supports XPath filtering?",
            options: ["Get-EventLog", "Get-WinEvent", "Read-Log", "Search-Event"],
            answer: 1,
          },
          {
            prompt: "Event ID 4625 indicates:",
            options: ["Successful logon", "Failed logon", "Account creation", "Service start"],
            answer: 1,
          },
          {
            prompt: "Which is a defensive use of PowerShell logging?",
            options: [
              "Disable Defender",
              "Enable Script Block Logging via Group Policy",
              "Allow unrestricted execution policy",
              "Hide consoles with -WindowStyle Hidden",
            ],
            answer: 1,
          },
        ],
      },
    },
  ],
};
