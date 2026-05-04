export interface CheatSection {
  title: string;
  rows: { left: string; right: string }[];
}

export interface CheatSheet {
  id: string;
  title: string;
  description: string;
  sections: CheatSection[];
}

export const CHEAT_SHEETS: CheatSheet[] = [
  {
    id: "linux",
    title: "Linux Commands",
    description: "Daily-driver Linux commands for analysts.",
    sections: [
      {
        title: "Navigation",
        rows: [
          { left: "pwd", right: "Print working directory" },
          { left: "ls -la", right: "List all files, long format" },
          { left: "cd ~", right: "Go to home directory" },
          { left: "cd -", right: "Go to previous directory" },
          { left: "tree -L 2", right: "Two-level tree (if installed)" },
        ],
      },
      {
        title: "File ops",
        rows: [
          { left: "cat file", right: "Print contents" },
          { left: "less file", right: "Pager (q to quit)" },
          { left: "head -n 20 file", right: "First 20 lines" },
          { left: "tail -F file", right: "Follow growth (caps F = robust)" },
          { left: "cp -r src dst", right: "Recursive copy" },
          { left: "mv old new", right: "Move/rename" },
          { left: "rm -rf dir", right: "Recursive remove (careful)" },
        ],
      },
      {
        title: "Permissions",
        rows: [
          { left: "chmod 600 file", right: "Owner rw only" },
          { left: "chmod 755 dir", right: "Standard executable dir" },
          { left: "chmod u+x script", right: "Owner gains x" },
          { left: "chown user:group file", right: "Change owner" },
          { left: "umask", right: "Default permission mask" },
        ],
      },
      {
        title: "Search",
        rows: [
          { left: 'grep -r "needle" /etc', right: "Recursive grep" },
          { left: 'grep -i "PATTERN" file', right: "Case insensitive" },
          { left: 'grep -v PATTERN file', right: "Invert match" },
          { left: 'find / -name "*.log" 2>/dev/null', right: "Find by name" },
          { left: 'find . -mtime -1 -type f', right: "Files modified in last day" },
          { left: 'find / -perm -4000 -type f', right: "SUID files (privesc hunt)" },
        ],
      },
      {
        title: "Text processing",
        rows: [
          { left: "cut -d':' -f1 /etc/passwd", right: "Field 1 by colon delim" },
          { left: "sort | uniq -c | sort -rn", right: "Rank counts descending" },
          { left: "awk '{print $1, $9}' log", right: "Print fields 1 and 9" },
          { left: "sed 's/foo/bar/g' file", right: "Replace globally" },
          { left: 'tr -d "\\r" < f > f2', right: "Strip CR (DOS→UNIX)" },
        ],
      },
      {
        title: "Processes",
        rows: [
          { left: "ps auxf", right: "Tree with users and CPU/mem" },
          { left: "top / htop", right: "Interactive process list" },
          { left: "pgrep -f pattern", right: "PID matching command line" },
          { left: "kill -9 PID", right: "Force-kill (SIGKILL)" },
          { left: "lsof -i :443", right: "Who's using port 443" },
        ],
      },
      {
        title: "Network",
        rows: [
          { left: "ip a", right: "Show interfaces and IPs" },
          { left: "ss -tlnp", right: "TCP listeners with PID" },
          { left: "ss -tn state established", right: "Established TCP" },
          { left: "tcpdump -i eth0 -nn -s0 -w f.pcap", right: "Capture to PCAP" },
          { left: "dig +short example.com", right: "Quick DNS" },
          { left: "curl -v https://x.com", right: "Verbose HTTP debug" },
        ],
      },
    ],
  },
  {
    id: "networking",
    title: "Networking Quick-Reference",
    description: "Common ports, addressing, and CLI.",
    sections: [
      {
        title: "Common ports",
        rows: [
          { left: "22 / TCP", right: "SSH" },
          { left: "53 / UDP·TCP", right: "DNS" },
          { left: "80 / 443 TCP", right: "HTTP / HTTPS" },
          { left: "139 / 445 TCP", right: "SMB" },
          { left: "389 / 636 TCP", right: "LDAP / LDAPS" },
          { left: "3389 TCP", right: "RDP" },
          { left: "5985 / 5986", right: "WinRM HTTP / HTTPS" },
          { left: "514 UDP", right: "Syslog" },
        ],
      },
      {
        title: "CIDR",
        rows: [
          { left: "/30", right: "4 addrs (2 usable)" },
          { left: "/29", right: "8 (6)" },
          { left: "/28", right: "16 (14)" },
          { left: "/24", right: "256 (254)" },
          { left: "/16", right: "65,536 (65,534)" },
          { left: "Private 10.0.0.0/8", right: "RFC1918" },
          { left: "Private 172.16.0.0/12", right: "RFC1918" },
          { left: "Private 192.168.0.0/16", right: "RFC1918" },
        ],
      },
    ],
  },
  {
    id: "nmap",
    title: "Nmap Flags",
    description: "Scan types and useful flags.",
    sections: [
      {
        title: "Scan types",
        rows: [
          { left: "-sS", right: "TCP SYN (default for root)" },
          { left: "-sT", right: "TCP connect" },
          { left: "-sU", right: "UDP" },
          { left: "-sV", right: "Service/version detect" },
          { left: "-sC", right: "Default scripts" },
          { left: "-O", right: "OS detection (root)" },
          { left: "-sn", right: "Ping sweep only" },
          { left: "-Pn", right: "Skip host discovery" },
        ],
      },
      {
        title: "Output and timing",
        rows: [
          { left: "-p- ", right: "All 65,535 ports" },
          { left: "--top-ports 100", right: "Quick" },
          { left: "-T4", right: "Aggressive but safe-ish" },
          { left: "-oA basename", right: "Save all formats" },
          { left: "--reason", right: "Show why state was determined" },
          { left: "--script vuln", right: "Vuln NSE pack" },
        ],
      },
    ],
  },
  {
    id: "wireshark",
    title: "Wireshark Display Filters",
    description: "Most useful display filter expressions.",
    sections: [
      {
        title: "Common",
        rows: [
          { left: "ip.addr == 10.0.0.5", right: "Source or dest" },
          { left: "tcp.port == 443", right: "TCP 443 either direction" },
          { left: "tcp.flags.syn==1 && tcp.flags.ack==0", right: "SYN-only" },
          { left: 'http.request.method == "POST"', right: "POST requests" },
          { left: "http.response.code >= 400", right: "HTTP errors" },
          { left: 'dns.qry.name contains "evil"', right: "DNS by name substring" },
          { left: "tls.handshake.type == 1", right: "TLS Client Hello" },
          { left: "tcp.analysis.flags", right: "Wireshark anomaly flags" },
        ],
      },
      {
        title: "Capture filters (BPF)",
        rows: [
          { left: "host 10.0.0.5", right: "Limit to host" },
          { left: "port 443", right: "TCP/UDP 443" },
          { left: "not port 22", right: "Exclude SSH" },
          { left: "tcp[tcpflags] & tcp-syn != 0", right: "SYN packets" },
        ],
      },
    ],
  },
  {
    id: "spl",
    title: "Splunk SPL",
    description: "Stages and patterns.",
    sections: [
      {
        title: "Common stages",
        rows: [
          { left: "search index=auth action=failure", right: "Filter" },
          { left: "stats count by user, src_ip", right: "Group + count" },
          { left: "stats dc(src_ip) by user", right: "Distinct count" },
          { left: "where count > 5", right: "Computed-field filter" },
          { left: "sort -count", right: "Descending sort" },
          { left: "top 10 src_ip", right: "Top values" },
          { left: "rare 10 user", right: "Rare values" },
          { left: "table _time, user, src_ip", right: "Pick fields" },
          { left: "rename A as B", right: "Rename" },
          { left: "bin _time span=15m", right: "Time bucketing" },
          { left: "dedup user, host", right: "Remove duplicates" },
        ],
      },
    ],
  },
  {
    id: "attack",
    title: "MITRE ATT&CK Tactics",
    description: "The fourteen tactic columns.",
    sections: [
      {
        title: "Tactics",
        rows: [
          { left: "Reconnaissance", right: "TA0043" },
          { left: "Resource Development", right: "TA0042" },
          { left: "Initial Access", right: "TA0001" },
          { left: "Execution", right: "TA0002" },
          { left: "Persistence", right: "TA0003" },
          { left: "Privilege Escalation", right: "TA0004" },
          { left: "Defense Evasion", right: "TA0005" },
          { left: "Credential Access", right: "TA0006" },
          { left: "Discovery", right: "TA0007" },
          { left: "Lateral Movement", right: "TA0008" },
          { left: "Collection", right: "TA0009" },
          { left: "Command and Control", right: "TA0011" },
          { left: "Exfiltration", right: "TA0010" },
          { left: "Impact", right: "TA0040" },
        ],
      },
    ],
  },
];
