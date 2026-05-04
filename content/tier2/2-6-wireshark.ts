import type { Module } from "@/lib/types";

const PATH_ID = "tier2-security";
const MODULE_ID = "mod-2-6-wireshark";

export const module2_6: Module = {
  id: MODULE_ID,
  pathId: PATH_ID,
  title: "2.6 — Practical Wireshark",
  summary:
    "Capture and display filters, following streams, and a hands-on PCAP from Malware-Traffic-Analysis.net.",
  lessons: [
    {
      id: "l-2-6-1",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Capture vs Display Filters",
      description: "Two filter languages — when to use each.",
      estMinutes: 12,
      difficulty: "easy",
      body: `# Capture vs Display Filters

Wireshark has two filter languages. They're easy to mix up early on.

## Capture filters (BPF syntax)

Applied **at capture time**. Determine which packets are written to disk. Faster, less flexible.

\`\`\`
host 10.0.0.5
port 443
not port 22
src host 10.0.0.5 and tcp port 80
\`\`\`

Use when capturing is expensive (huge volume, limited disk).

## Display filters (Wireshark's own)

Applied **after capture** to view a subset. Richer expression language.

\`\`\`
ip.addr == 10.0.0.5
tcp.port == 443
http.request.method == "POST"
dns.qry.name contains "evil.com"
tls.handshake.extensions.server_name == "example.com"
http contains "password"
\`\`\`

Note the differences:
- Capture filter: \`host 10.0.0.5\`
- Display filter: \`ip.addr == 10.0.0.5\`

## Useful display filters to memorize

| Filter | What it shows |
|--------|---------------|
| \`tcp.flags.syn == 1 and tcp.flags.ack == 0\` | SYNs (start of connections) |
| \`tcp.analysis.flags\` | Wireshark-flagged anomalies (retransmits, etc.) |
| \`http.response.code >= 400\` | Server errors |
| \`dns.flags.response == 0\` | DNS queries only |
| \`tls.handshake.type == 1\` | Client Hellos |
| \`ip.addr == 10.0.0.5 and not ip.addr == 8.8.8.8\` | Filter complex |

## Following streams

Right-click any TCP/UDP/QUIC packet → Follow → TCP Stream. Wireshark reassembles the conversation.

## Statistics

The Statistics menu is where investigations actually happen — Endpoints, Conversations, IO Graphs, HTTP Statistics. Spend a session just clicking through them.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "Display filter to find all DNS queries (not responses):",
            options: ["dns", "dns.flags.response == 0", "udp.port == 53", "ip.dst == 53"],
            answer: 1,
          },
          {
            prompt: "Capture filter to record only port 443 traffic:",
            options: ["tcp.port == 443", "port 443", "ip.port == 443", "443"],
            answer: 1,
            explanation:
              "Capture filters use BPF syntax. tcp.port == 443 is a *display* filter; capture uses 'port 443'.",
          },
          {
            prompt: "Wireshark's 'Follow → TCP Stream' is useful for:",
            options: [
              "Replaying packets back onto the wire",
              "Reassembling and viewing a TCP conversation as text",
              "Decrypting TLS without keys",
              "Generating a PCAP from logs",
            ],
            answer: 1,
          },
        ],
      },
      resources: {
        articles: [
          {
            title: "Wireshark Display Filter Reference",
            url: "https://www.wireshark.org/docs/dfref/",
            free: true,
          },
          {
            title: "Malware-Traffic-Analysis.net (free PCAPs)",
            url: "https://www.malware-traffic-analysis.net/",
            free: true,
          },
        ],
      },
    },
    {
      id: "l-2-6-2",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Lab: Triaging a Real Capture",
      description: "Open a free MTA capture in Wireshark and answer the questions.",
      estMinutes: 30,
      difficulty: "medium",
      body: `# Lab: Triaging a Capture

## Setup

You'll need Wireshark installed locally.

For this lab use any free PCAP from **Malware-Traffic-Analysis.net** — pick a 2024 entry from the index. The questions below are intentionally generic so they work with any sample.

## Method

1. Open the PCAP in Wireshark.
2. Statistics → Conversations → Sort by bytes. Note the noisiest endpoints.
3. Statistics → HTTP → Requests. Note suspicious URIs.
4. Apply display filter \`http.request\` and skim methods/hosts.
5. Apply \`dns\` and look for unusual TLDs / DGAs.
6. Right-click anything interesting → Follow → TCP/HTTP Stream.

## Questions

The PCAP-mode form on the right asks you for things you can find in any reasonable capture. Treat the answers as case-insensitive.`,
      exercise: {
        kind: "pcap",
        pcapUrl: "https://www.malware-traffic-analysis.net/training-exercises.html",
        description:
          "Use any free PCAP from Malware-Traffic-Analysis.net. Questions are intentionally generic so they apply to most of their training samples. Replace 'unknown' answers with actual values you find in your chosen capture if you want a stricter exercise.",
        questions: [
          {
            prompt:
              "Which Wireshark display filter shows only HTTP request packets? (Answer with the filter syntax.)",
            answer: "http.request",
            hint: "The dotted notation field name + nothing else.",
          },
          {
            prompt:
              "Which display filter shows only DNS queries (not responses)?",
            answer: "dns.flags.response == 0",
            hint: "Look at the dns.flags.response field.",
          },
          {
            prompt:
              "What menu in Wireshark gives you a per-endpoint byte breakdown for an investigation?",
            answer: "statistics",
            hint: "Top-level menu name.",
          },
        ],
      },
    },
  ],
};
