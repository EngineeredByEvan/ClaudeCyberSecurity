import type { Module } from "@/lib/types";

const PATH_ID = "tier2-security";
const MODULE_ID = "mod-2-4-tooling";

export const module2_4: Module = {
  id: MODULE_ID,
  pathId: PATH_ID,
  title: "2.4 — Security Tooling Survey",
  summary:
    "A whirlwind tour of the canonical tools — Nmap, Wireshark, Burp, Metasploit, SIEMs, IDS/IPS.",
  lessons: [
    {
      id: "l-2-4-1",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "The Tool Map",
      description: "Where each tool fits in the kill chain and your daily workflow.",
      estMinutes: 11,
      difficulty: "intro",
      body: `# The Tool Map

| Category | Tool | Purpose |
|----------|------|---------|
| Scanner | **Nmap** | Discovery, port/service scanning |
| Vuln scanner | **Nessus / OpenVAS** | Identify known vulns |
| Packet capture | **Wireshark** / tshark / dumpcap | Layer-2-7 analysis |
| Network monitor | **Zeek** (Bro) | Protocol-level metadata |
| IDS/IPS | **Snort**, **Suricata** | Signature + protocol IDS |
| Web proxy | **Burp Suite**, OWASP ZAP | HTTP MITM analysis |
| Exploit fw | **Metasploit** | Modular exploits + post-ex |
| Recon | **theHarvester**, recon-ng | OSINT |
| AD recon | **BloodHound** + SharpHound | AD privilege graph |
| Endpoint | **Sysmon**, EDR (CrowdStrike, Defender) | Process telemetry |
| Forensics | **Volatility**, **The Sleuth Kit** | Memory and disk forensics |
| SIEM | **Splunk**, **Elastic SIEM**, **Sentinel** | Log analysis |
| Threat intel | **MISP** | IOC sharing |

## How they cooperate

A typical SOC pipeline:

1. Endpoint and network sensors emit events (Sysmon, Suricata, firewalls).
2. A log shipper (NXLog, Filebeat, Windows Event Forwarding) ships them.
3. The SIEM ingests, parses, and stores.
4. Detection rules fire alerts.
5. The analyst pivots between SIEM, full PCAPs, and EDR consoles.

## What you'll deepen here

This module gives you a map. The next two modules dive into Nmap and Wireshark — the two tools every operator uses every week.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "Which tool gives a privilege graph of an Active Directory environment?",
            options: ["BloodHound", "Wireshark", "Nessus", "MISP"],
            answer: 0,
          },
          {
            prompt: "Suricata is best classified as:",
            options: ["A SIEM", "An IDS/IPS", "A vuln scanner", "An EDR"],
            answer: 1,
          },
          {
            prompt: "MISP exists primarily to:",
            options: ["Deploy patches", "Share indicators of compromise across teams", "Detect web app vulns", "Capture packets"],
            answer: 1,
          },
        ],
      },
    },
  ],
};
