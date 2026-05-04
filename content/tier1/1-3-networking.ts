import type { Module } from "@/lib/types";

const PATH_ID = "tier1-foundations";
const MODULE_ID = "mod-1-3-networking";

export const module1_3: Module = {
  id: MODULE_ID,
  pathId: PATH_ID,
  title: "1.3 — Networking Fundamentals",
  summary:
    "OSI, TCP/IP, addressing, common protocols, and the practical commands you'll use every day at a SOC desk.",
  lessons: [
    {
      id: "l-1-3-1",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "OSI Model and TCP/IP",
      description: "What lives at each layer and why the model is still useful.",
      estMinutes: 12,
      difficulty: "intro",
      body: `# OSI Model and TCP/IP

The OSI model is a 7-layer abstraction. You don't recite it for trivia — you use it to localize problems. *"Is this a layer-7 problem (the app) or a layer-3 problem (the route)?"*

| Layer | Name | Examples |
|------:|------|----------|
| 7 | Application | HTTP, DNS, SSH, SMTP |
| 6 | Presentation | TLS, encoding |
| 5 | Session | NetBIOS, RPC |
| 4 | Transport | TCP, UDP |
| 3 | Network | IP, ICMP, routing |
| 2 | Data Link | Ethernet, ARP, MAC addressing |
| 1 | Physical | Cables, radio |

## TCP vs UDP

**TCP** — reliable, ordered, connection-oriented. Three-way handshake (\`SYN\`, \`SYN-ACK\`, \`ACK\`). Used for HTTP/HTTPS, SSH, SMTP.

**UDP** — connectionless, no delivery guarantee, lower overhead. Used for DNS, DHCP, NTP, and most real-time/voice traffic.

## The TCP three-way handshake

\`\`\`
Client                 Server
   |  SYN  ─────────────>  |
   |  <───────  SYN/ACK    |
   |  ACK  ─────────────>  |
   ↓                       ↓
   data flows
\`\`\`

A SYN scan (\`nmap -sS\`) sends SYN, receives SYN/ACK if open, then RST instead of ACK to never complete the handshake. That's why it's "stealthy" — the OS doesn't fully open the connection.

## Mapping to the analyst's day

When you're debugging or investigating:

- "DNS won't resolve" → layer 7 (the protocol) but routing might be the actual issue (layer 3).
- "TCP keeps RSTing" → mid-path firewall or stateful inspection.
- "ARP table is full of unknown MACs" → layer 2 issue, possibly an ARP spoof.

Internalize the model so you can ask the right diagnostic question first.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "DNS most commonly uses which transport protocol?",
            options: ["TCP", "UDP", "ICMP", "ARP"],
            answer: 1,
            explanation:
              "DNS queries use UDP (port 53) by default. It falls back to TCP for large responses or zone transfers.",
          },
          {
            prompt: "Which layer does ARP operate at?",
            options: ["Layer 1 (Physical)", "Layer 2 (Data Link)", "Layer 3 (Network)", "Layer 4 (Transport)"],
            answer: 1,
          },
          {
            prompt: "The TCP three-way handshake order is:",
            options: ["ACK, SYN, SYN-ACK", "SYN, ACK, SYN-ACK", "SYN, SYN-ACK, ACK", "SYN, RST, ACK"],
            answer: 2,
          },
          {
            prompt: "An nmap -sS scan is called stealthy because:",
            options: [
              "It encrypts all packets",
              "It never sends a final ACK so the connection isn't fully established",
              "It runs in a virtual machine",
              "It only uses UDP",
            ],
            answer: 1,
          },
        ],
      },
    },
    {
      id: "l-1-3-2",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "IP Addressing and CIDR",
      description: "IPv4, subnet masks, CIDR notation — the math you actually need.",
      estMinutes: 14,
      difficulty: "medium",
      body: `# IP Addressing and CIDR

An IPv4 address is 32 bits, written as four octets: \`192.168.1.42\`.

A network is a contiguous range of addresses. The **mask** says which bits are network and which are host.

## CIDR notation

\`192.168.1.0/24\` means *the first 24 bits are network*. That's mask \`255.255.255.0\`. The remaining 8 host bits give you 256 addresses: \`192.168.1.0–.255\`.

| CIDR | Mask | Hosts (usable) |
|------|------|----------------|
| /30  | 255.255.255.252 | 2 |
| /29  | 255.255.255.248 | 6 |
| /28  | 255.255.255.240 | 14 |
| /24  | 255.255.255.0   | 254 |
| /16  | 255.255.0.0     | 65,534 |
| /8   | 255.0.0.0       | 16,777,214 |

(Subtract 2 for the network address and broadcast — they're reserved.)

## Private ranges (RFC 1918)

- \`10.0.0.0/8\`
- \`172.16.0.0/12\`
- \`192.168.0.0/16\`

These are non-routable on the public internet. Most home and corp LANs sit in one of these.

## Useful technique

To find the network and broadcast of \`192.168.50.77/26\`:

- /26 means 26 network bits, so 6 host bits.
- Block size = 2^6 = 64.
- Networks step by 64 in the last octet: \`.0, .64, .128, .192\`.
- 77 falls in \`.64\` — so network = \`192.168.50.64\`, broadcast = \`192.168.50.127\`.

Practice this until it's automatic. CFNOC analysts read CIDR all day.

## Exercise

The simulator will generate three problems. Compute network address, broadcast, mask, and usable host count for each.`,
      exercise: {
        kind: "subnet",
        count: 3,
      },
      resources: {
        articles: [
          {
            title: "CIDR cheat sheet",
            url: "https://www.aelius.com/njh/subnet_sheet.html",
            free: true,
          },
        ],
        videos: [
          {
            title: "Subnetting Made Easy",
            creator: "NetworkChuck",
            url: "https://www.youtube.com/@NetworkChuck",
            free: true,
          },
        ],
      },
    },
    {
      id: "l-1-3-3",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Common Protocols and Ports",
      description: "The list you should know cold.",
      estMinutes: 9,
      difficulty: "intro",
      body: `# Common Protocols and Ports

| Port | Proto | Service |
|-----:|-------|---------|
| 20/21 | TCP | FTP (data/control) |
| 22    | TCP | SSH |
| 23    | TCP | Telnet (avoid) |
| 25    | TCP | SMTP |
| 53    | UDP/TCP | DNS |
| 67/68 | UDP | DHCP |
| 80    | TCP | HTTP |
| 110   | TCP | POP3 |
| 123   | UDP | NTP |
| 135   | TCP | MS RPC |
| 139/445 | TCP | SMB |
| 143   | TCP | IMAP |
| 161/162 | UDP | SNMP |
| 389   | TCP/UDP | LDAP |
| 443   | TCP | HTTPS |
| 514   | UDP | Syslog |
| 587   | TCP | SMTP (submission, TLS) |
| 636   | TCP | LDAPS |
| 993   | TCP | IMAPS |
| 995   | TCP | POP3S |
| 1433  | TCP | MSSQL |
| 1521  | TCP | Oracle DB |
| 3306  | TCP | MySQL |
| 3389  | TCP | RDP |
| 5432  | TCP | PostgreSQL |
| 5985/5986 | TCP | WinRM (HTTP/HTTPS) |
| 6379  | TCP | Redis |
| 8080  | TCP | HTTP alt |

## Memorization tactic

Group by purpose:
- **Web**: 80, 443, 8080
- **Mail**: 25, 110, 143, 587, 993, 995
- **Names**: 53, 67/68, 389
- **Remote shell**: 22, 23, 3389, 5985
- **File**: 21, 22 (sftp), 139/445
- **DBs**: 1433, 1521, 3306, 5432, 6379

When a SOC alert says "outbound to TCP/3389 from a workstation," your gut should immediately say *RDP — why?* before you even look up the port.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "TCP/3389 is most associated with:",
            options: ["MySQL", "RDP", "SMB", "WinRM"],
            answer: 1,
          },
          {
            prompt: "Which port does Kerberos NOT use?",
            options: ["88", "464", "389", "443"],
            answer: 3,
            explanation: "Kerberos uses 88 and 464. 389 is LDAP. 443 is HTTPS.",
          },
          {
            prompt: "An analyst sees outbound UDP/53 to a non-corp resolver. What's their first concern?",
            options: [
              "DNS tunneling or rogue resolver",
              "User clicking through SSL warnings",
              "RDP exposed to the internet",
              "LDAP misconfiguration",
            ],
            answer: 0,
          },
          {
            prompt: "SMB primarily uses which port today?",
            options: ["22", "23", "139", "445"],
            answer: 3,
          },
        ],
      },
    },
    {
      id: "l-1-3-4",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Practical: ifconfig, ss, dig",
      description: "Identify your address, list listeners, query DNS — the daily tools.",
      estMinutes: 12,
      difficulty: "easy",
      body: `# Practical Networking Commands

## See your own address

\`\`\`
ip a            # modern
ifconfig        # legacy but still common
\`\`\`

Look for an interface with an IP and \`UP\` state.

## See open sockets

\`\`\`
ss -tlnp         # TCP, listening, numeric, with PID
ss -tn           # established TCP
netstat -tlnp    # legacy equivalent
\`\`\`

When you suspect a backdoor on a host, listing listeners is step one.

## Resolve names

\`\`\`
dig example.com
dig +short example.com
dig MX gmail.com
nslookup example.com
\`\`\`

\`dig\` is more flexible. \`+short\` strips boilerplate.

## Trace routes

\`\`\`
traceroute example.com
mtr example.com
\`\`\`

## Exercise

In the simulator:

1. Show your current IP info with \`ifconfig\`.
2. List listening sockets with \`ss\` (or \`netstat\`).
3. Resolve \`example.com\` with \`dig\`.`,
      exercise: {
        kind: "terminal",
        cwd: "/home/operator",
        host: "cyberpath",
        user: "operator",
        fs: {
          "/home/operator": { type: "dir", mode: 0o755, owner: "operator" },
        },
        goals: ["Run ifconfig (or ip a)", "Run ss (or netstat) to list listeners", "Resolve example.com with dig"],
        validators: [
          { kind: "any", of: [{ kind: "ranCommand", pattern: "^ifconfig|^ip\\b" }] },
          { kind: "any", of: [{ kind: "ranCommand", pattern: "^ss\\b|^netstat\\b" }] },
          { kind: "ranCommand", pattern: "^dig\\b.*example\\.com|^nslookup\\b.*example\\.com", flags: "m" },
        ],
        hints: ["ifconfig", "ss -tlnp", "dig example.com"],
        solution: ["ifconfig", "ss -tlnp", "dig example.com"],
      },
    },
  ],
};
