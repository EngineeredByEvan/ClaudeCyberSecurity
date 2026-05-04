import type { Module } from "@/lib/types";

const PATH_ID = "tier1-foundations";
const MODULE_ID = "mod-1-2-linux";

const baseFs = {
  "/home/operator": { type: "dir" as const, mode: 0o755, owner: "operator" },
  "/home/operator/notes.txt": {
    type: "file" as const,
    mode: 0o644,
    owner: "operator",
    content: "Cyber Operations 101\nBuilt for CFNOC prep.\n",
  },
  "/etc": { type: "dir" as const, mode: 0o755, owner: "root" },
  "/etc/passwd": {
    type: "file" as const,
    mode: 0o644,
    owner: "root",
    content: `root:x:0:0:root:/root:/bin/bash
operator:x:1000:1000:Operator:/home/operator:/bin/bash
sshd:x:101:65534::/run/sshd:/usr/sbin/nologin
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
`,
  },
  "/etc/hostname": {
    type: "file" as const,
    mode: 0o644,
    owner: "root",
    content: "cyberpath\n",
  },
  "/var": { type: "dir" as const, mode: 0o755, owner: "root" },
  "/var/log": { type: "dir" as const, mode: 0o755, owner: "root" },
};

export const module1_2: Module = {
  id: MODULE_ID,
  pathId: PATH_ID,
  title: "1.2 — Linux Essentials",
  summary:
    "The Linux command line, file system layout, permissions, processes, and text processing. Eight hands-on terminal exercises.",
  lessons: [
    {
      id: "l-1-2-1",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Why Linux Matters in Security",
      description: "The shape of the FHS, why every tool runs here, and the muscle memory you need to build.",
      estMinutes: 8,
      difficulty: "intro",
      body: `# Why Linux Matters in Security

Most security tooling — Nmap, Wireshark, Suricata, Zeek, Volatility, Snort, Splunk's underlying agents, kernel forensics utilities — runs on Linux first and ports elsewhere later. SOC platforms typically ingest from Linux servers and network appliances. If you can't navigate Linux comfortably, every other skill suffers a constant tax.

## The Filesystem Hierarchy Standard (FHS)

These are the directories you'll see on every Linux system:

| Path     | What's there |
|----------|--------------|
| \`/\`        | Root of everything |
| \`/etc\`     | System configuration files |
| \`/home\`    | User home directories |
| \`/root\`    | Home directory for the root user |
| \`/var\`     | Variable data — logs, mail spools, caches |
| \`/var/log\` | System and application logs |
| \`/tmp\`     | Temporary files; world-writable |
| \`/opt\`     | Optional / third-party software |
| \`/usr\`     | User-space programs and libs |
| \`/bin\`,\`/sbin\` | Essential binaries |
| \`/proc\`    | Virtual filesystem; live kernel/process info |
| \`/dev\`     | Device files |

Memorize the rough purpose of each. When you tail a suspicious log, you know where to look.

## What you'll do in this module

You'll spend most of your time in the right-hand terminal building muscle memory. Eight exercises cover navigation, file ops, permissions, processes, and text processing pipelines.

Click Mark Complete when you've read this, then move to the navigation exercise.`,
    },
    {
      id: "l-1-2-2",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Navigation: pwd, ls, cd",
      description: "The first three commands you'll type 100 times a day.",
      estMinutes: 10,
      difficulty: "easy",
      body: `# Navigation: pwd, ls, cd

You always need three pieces of orientation:

- **\`pwd\`** — *print working directory*. Where am I?
- **\`ls\`** — *list*. What's here?
- **\`cd\`** — *change directory*. Move somewhere.

## Useful flags

- \`ls -l\` — long format with permissions, owner, size, mtime.
- \`ls -a\` — show hidden files (those starting with \`.\`).
- \`ls -la\` — both. (Order doesn't matter; \`ls -al\` is the same.)
- \`cd ..\` — up one level.
- \`cd ~\` or just \`cd\` — back to your home.
- \`cd -\` — back to where you were last (not always supported in this simulator).

## Hidden files

Files whose name begins with \`.\` are conventionally hidden. They aren't *secret* — \`ls -a\` shows them. Examples: \`.bashrc\`, \`.ssh/\`, \`.profile\`. Forensically interesting because attackers often hide artifacts in dotfiles or dot-directories.

## Exercise

You're sitting in your home directory. Use the terminal to:

1. Confirm where you are with \`pwd\`.
2. List everything (including hidden files) in long format.
3. Change directory into \`/etc\`.
4. List the contents of \`/etc\`.

The validator checks that you've used \`pwd\`, listed with \`-la\`, navigated to \`/etc\`, and listed it.`,
      exercise: {
        kind: "terminal",
        cwd: "/home/operator",
        host: "cyberpath",
        user: "operator",
        banner: "== Navigation Lab — Module 1.2 ==\nGoals on the upper right. Type `help` for built-ins.",
        fs: {
          ...baseFs,
          "/home/operator/.bashrc": {
            type: "file",
            mode: 0o644,
            owner: "operator",
            content: "# .bashrc\nexport PS1='\\u@\\h:\\w\\$ '\n",
          },
          "/home/operator/.profile": {
            type: "file",
            mode: 0o644,
            owner: "operator",
            content: "# .profile\n",
          },
        },
        goals: [
          "Run pwd to confirm your location",
          "List all files including hidden ones in long format",
          "cd into /etc and list its contents",
        ],
        validators: [
          { kind: "ranCommand", pattern: "^pwd\\s*$", flags: "m" },
          {
            kind: "any",
            of: [
              { kind: "ranCommand", pattern: "^ls\\b.*-l.*a|^ls\\b.*-a.*l|^ls\\s+-la|^ls\\s+-al" },
            ],
          },
          { kind: "cwdIs", path: "/etc" },
          { kind: "ranCommand", pattern: "^ls\\s+/?etc|cd\\s+/etc.*\\bls\\b", flags: "m" },
        ],
        hints: [
          "Type pwd and press enter — that prints the current directory.",
          "Use ls -la to list everything including dotfiles in long format.",
          "Use cd /etc to change directory, then run ls.",
        ],
        solution: ["pwd", "ls -la", "cd /etc", "ls"],
      },
      resources: {
        articles: [
          {
            title: "The Linux command line — chapter 2",
            creator: "William Shotts",
            url: "https://linuxcommand.org/tlcl.php",
            free: true,
          },
        ],
      },
    },
    {
      id: "l-1-2-3",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "File Operations: cat, cp, mv, rm, mkdir, touch",
      description: "Create, read, copy, move, and delete files. Build the basic muscle memory.",
      estMinutes: 12,
      difficulty: "easy",
      body: `# File Operations

The core verbs:

- **\`cat\` FILE** — print the contents of a file (or several, concatenated).
- **\`mkdir\` DIR** — make a directory. Use \`mkdir -p a/b/c\` to create the whole chain.
- **\`touch\` FILE** — create an empty file (or update an existing file's timestamp).
- **\`cp\` SRC DST** — copy. Add \`-r\` to copy a directory recursively.
- **\`mv\` SRC DST** — move/rename.
- **\`rm\` FILE** — delete. Add \`-r\` for directories. \`-f\` to force.

## Read-before-modify

When you find something interesting on a host — a config, a log, a strange script — \`cat\` it first to understand it. Don't \`mv\` it before you've read it.

## A common gotcha

\`rm -rf /\` is the meme — but \`rm -rf "$dir/"*\` with an empty \`$dir\` is the real-world disaster. In incident response, **never** delete artifacts. Copy them off first.

## Exercise

In your home directory, build a small evidence layout. The terminal already has you in \`/home/operator\`.

1. Create a directory \`incident-001\` and inside it a sub-directory \`artifacts\`.
2. Create a file \`incident-001/notes.md\` with the text \`Initial triage\`.
3. Copy \`/etc/passwd\` into \`incident-001/artifacts/passwd.bak\`.
4. List the tree to verify.`,
      exercise: {
        kind: "terminal",
        cwd: "/home/operator",
        host: "cyberpath",
        user: "operator",
        fs: { ...baseFs },
        goals: [
          "Create incident-001/artifacts as a nested directory",
          "Write 'Initial triage' to incident-001/notes.md",
          "Copy /etc/passwd to incident-001/artifacts/passwd.bak",
        ],
        validators: [
          { kind: "fsHasFile", path: "/home/operator/incident-001" },
          { kind: "fsHasFile", path: "/home/operator/incident-001/artifacts" },
          {
            kind: "fsFileContains",
            path: "/home/operator/incident-001/notes.md",
            pattern: "Initial triage",
          },
          {
            kind: "fsFileContains",
            path: "/home/operator/incident-001/artifacts/passwd.bak",
            pattern: "root:",
          },
        ],
        hints: [
          "Use mkdir -p incident-001/artifacts to create the chain at once.",
          "Use echo 'Initial triage' > incident-001/notes.md to write a file.",
          "Use cp /etc/passwd incident-001/artifacts/passwd.bak.",
        ],
        solution: [
          "mkdir -p incident-001/artifacts",
          "echo 'Initial triage' > incident-001/notes.md",
          "cp /etc/passwd incident-001/artifacts/passwd.bak",
          "ls -R incident-001",
        ],
      },
    },
    {
      id: "l-1-2-4",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Permissions and chmod",
      description: "Read/write/execute, octal vs symbolic, and why this is exploited constantly.",
      estMinutes: 12,
      difficulty: "medium",
      body: `# Permissions and chmod

A file's permission string from \`ls -l\` looks like \`-rwxr-xr--\`.

| Position | Means |
|----------|-------|
| 1        | File type (\`-\`=file, \`d\`=dir, \`l\`=symlink) |
| 2-4      | Owner: r/w/x |
| 5-7      | Group: r/w/x |
| 8-10     | Other: r/w/x |

## Octal mode

Each triplet is a digit \`0-7\`:

- \`r\` = 4
- \`w\` = 2
- \`x\` = 1

So:
- \`755\` = \`rwxr-xr-x\` (owner can do everything; group/others can read+execute).
- \`644\` = \`rw-r--r--\` (typical for plain files).
- \`600\` = \`rw-------\` (private — like SSH private keys).
- \`777\` = \`rwxrwxrwx\` (a red flag).

## Symbolic mode

\`chmod u+x file\` adds execute for owner.
\`chmod go-w file\` removes write for group and other.
\`chmod a=r file\` sets exactly read for everyone.

## Why analysts care

- A backup script with \`chmod 4755\` and owner \`root\` is **setuid root** — runs as root. A defender's nightmare and an attacker's gift if writable.
- World-writable directories (\`777\`) are persistence and pivot points.
- A private key checked into a repo with \`644\` is broken (SSH refuses to use it).

## Exercise

Build a private key file and lock it down.

1. Create a file \`/home/operator/id_rsa.bak\` with the text \`PRIVATE KEY DATA\`.
2. Set its permissions to \`600\` (owner read/write only).
3. Verify with \`ls -l\`.`,
      exercise: {
        kind: "terminal",
        cwd: "/home/operator",
        host: "cyberpath",
        user: "operator",
        fs: { ...baseFs },
        goals: [
          "Create /home/operator/id_rsa.bak with 'PRIVATE KEY DATA'",
          "Set its mode to 600",
          "Confirm with ls -l",
        ],
        validators: [
          {
            kind: "fsFileContains",
            path: "/home/operator/id_rsa.bak",
            pattern: "PRIVATE KEY DATA",
          },
          { kind: "fileMode", path: "/home/operator/id_rsa.bak", mode: 0o600 },
          { kind: "ranCommand", pattern: "^ls\\b.*-l", flags: "m" },
        ],
        hints: [
          "echo 'PRIVATE KEY DATA' > id_rsa.bak",
          "chmod 600 id_rsa.bak",
          "ls -l id_rsa.bak",
        ],
        solution: [
          "echo 'PRIVATE KEY DATA' > id_rsa.bak",
          "chmod 600 id_rsa.bak",
          "ls -l id_rsa.bak",
        ],
      },
    },
    {
      id: "l-1-2-5",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Pipes and Redirection",
      description: "Glue commands together. Send output to files. The Unix philosophy in two operators.",
      estMinutes: 10,
      difficulty: "easy",
      body: `# Pipes and Redirection

Three operators do most of the work:

- **\`>\`** — write stdout to a file (overwrite).
- **\`>>\`** — append stdout to a file.
- **\`|\`** — *pipe* stdout from one command into stdin of the next.

\`cmd1 | cmd2\` means: run \`cmd1\`, take its standard output, and feed it as standard input to \`cmd2\`.

## Worked example

\`\`\`
cat /etc/passwd | grep operator | wc -l
\`\`\`

Step through:
1. \`cat /etc/passwd\` — print the whole file.
2. \`grep operator\` — keep only lines containing "operator".
3. \`wc -l\` — count lines.

The result is the number of lines in \`/etc/passwd\` that mention "operator".

## Redirecting to files

\`\`\`
ps aux > processes.txt        # overwrite
echo "checked at 09:14" >> notes.md   # append
\`\`\`

## stdin (\`<\`)

Less common. \`grep root < /etc/passwd\` is equivalent to \`grep root /etc/passwd\`.

## Exercise

Use pipes and grep on \`/etc/passwd\` to:

1. Find lines containing \`bash\` and write them to \`/home/operator/bash-users.txt\`.
2. Print the count of those lines to your terminal.`,
      exercise: {
        kind: "terminal",
        cwd: "/home/operator",
        host: "cyberpath",
        user: "operator",
        fs: { ...baseFs },
        goals: [
          "Write lines from /etc/passwd containing 'bash' to /home/operator/bash-users.txt",
          "Print the line count of those bash-shell users",
        ],
        validators: [
          {
            kind: "fsFileContains",
            path: "/home/operator/bash-users.txt",
            pattern: "bash",
          },
          { kind: "ranCommand", pattern: "wc\\s+-l", flags: "m" },
        ],
        hints: [
          "grep bash /etc/passwd > bash-users.txt",
          "Then grep bash /etc/passwd | wc -l",
        ],
        solution: [
          "grep bash /etc/passwd > bash-users.txt",
          "cat bash-users.txt",
          "grep bash /etc/passwd | wc -l",
        ],
      },
    },
    {
      id: "l-1-2-6",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Searching: grep, find",
      description: "Find files by name and content. The defender's lookup tools.",
      estMinutes: 12,
      difficulty: "medium",
      body: `# Searching: grep and find

## grep — search inside files

\`\`\`
grep PATTERN [FILE...]
grep -r PATTERN DIR     # recursive (not in this sim — use find + grep)
grep -i PATTERN FILE    # case-insensitive
grep -v PATTERN FILE    # invert: lines NOT matching
grep -c PATTERN FILE    # count
grep -E REGEX FILE      # extended regex
\`\`\`

## find — search for files by name/type/etc.

\`\`\`
find /etc -name "*.conf"
find /var/log -type f -name "auth*"
find /home -name ".ssh" -type d
\`\`\`

## Combining

A defender's lookup: *find configs that mention a suspicious IP*.

\`\`\`
find /etc -type f -name "*.conf" | xargs grep "10.0.0.5"
\`\`\`

## Exercise

There's a layout under \`/var/log\`. (We've prepared it for you.) Use \`find\` to locate every file ending in \`.log\`, then grep for the word \`Failed\` across them.

1. Find all \`.log\` files under \`/var/log\`.
2. Locate the line(s) containing \`Failed\` in any \`.log\` file.`,
      exercise: {
        kind: "terminal",
        cwd: "/home/operator",
        host: "cyberpath",
        user: "operator",
        fs: {
          ...baseFs,
          "/var/log/auth.log": {
            type: "file",
            mode: 0o644,
            owner: "root",
            content: `May 03 09:14:21 cyberpath sshd[1234]: Accepted password for operator from 10.0.0.6 port 49250
May 03 09:14:24 cyberpath sshd[1234]: Failed password for root from 10.0.0.5 port 49232
May 03 09:14:30 cyberpath sshd[1240]: Failed password for admin from 10.0.0.5 port 49233
`,
          },
          "/var/log/syslog.log": {
            type: "file",
            mode: 0o644,
            owner: "root",
            content: "May 03 09:14:21 cyberpath systemd[1]: Started session-1.scope.\n",
          },
        },
        goals: [
          "Use find to locate .log files under /var/log",
          "Use grep to find lines containing 'Failed' in /var/log",
        ],
        validators: [
          { kind: "ranCommand", pattern: "^find\\s+/var/log\\b.*\\.log", flags: "m" },
          {
            kind: "any",
            of: [
              { kind: "ranCommand", pattern: "grep.*Failed.*/var/log", flags: "m" },
              { kind: "ranCommand", pattern: "grep\\b.*Failed", flags: "m" },
            ],
          },
          { kind: "outputContains", pattern: "Failed password" },
        ],
        hints: [
          "find /var/log -name '*.log'",
          "grep Failed /var/log/auth.log",
          "Or combine: grep Failed /var/log/*.log",
        ],
        solution: [
          "find /var/log -name '*.log'",
          "grep Failed /var/log/auth.log",
        ],
      },
    },
    {
      id: "l-1-2-7",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Text Processing: cut, sort, uniq, wc",
      description: "Slice columns, sort lines, count uniques. Triaging logs is mostly this.",
      estMinutes: 12,
      difficulty: "medium",
      body: `# Text Processing

Triage is data wrangling. Master a tiny set of tools and you can answer most "who did what most often" questions in seconds.

## cut — pick columns

\`\`\`
cut -d':' -f1 /etc/passwd     # first colon-separated field (usernames)
cut -d',' -f1,3 data.csv      # 1st and 3rd CSV fields
\`\`\`

## sort — sort lines

\`\`\`
sort file
sort -n file        # numeric sort
sort -r file        # reverse
\`\`\`

## uniq — collapse adjacent duplicates

Crucially, \`uniq\` only collapses *adjacent* duplicates. You almost always pipe through \`sort\` first.

\`\`\`
sort file | uniq
sort file | uniq -c           # count occurrences
sort file | uniq -c | sort -rn # rank
\`\`\`

## wc — line/word/char counts

\`\`\`
wc -l file        # lines
wc -w file        # words
wc -c file        # bytes
\`\`\`

## A real example

> *"Which user has the most failed SSH logins right now?"*

\`\`\`
grep "Failed password" /var/log/auth.log \\
  | awk '{print $9}' \\
  | sort | uniq -c | sort -rn
\`\`\`

The pipeline reads naturally left-to-right. This is the analyst's bread and butter.

## Exercise

Pull the **usernames** out of \`/etc/passwd\`, sort them, and count how many lines you get.

1. Use \`cut\` with delimiter \`:\` to extract field 1 of \`/etc/passwd\`.
2. Sort it.
3. Count lines with \`wc -l\`.`,
      exercise: {
        kind: "terminal",
        cwd: "/home/operator",
        host: "cyberpath",
        user: "operator",
        fs: { ...baseFs },
        goals: [
          "Extract usernames (field 1, delimiter ':') from /etc/passwd",
          "Sort and count them with wc -l",
        ],
        validators: [
          { kind: "ranCommand", pattern: "cut\\s+-d", flags: "m" },
          { kind: "ranCommand", pattern: "wc\\s+-l", flags: "m" },
          { kind: "ranCommand", pattern: "/etc/passwd", flags: "m" },
        ],
        hints: [
          "cut -d':' -f1 /etc/passwd",
          "Then pipe to sort: cut -d':' -f1 /etc/passwd | sort",
          "Then pipe to wc -l: cut -d':' -f1 /etc/passwd | sort | wc -l",
        ],
        solution: [
          "cut -d':' -f1 /etc/passwd",
          "cut -d':' -f1 /etc/passwd | sort | wc -l",
        ],
      },
    },
    {
      id: "l-1-2-8",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Processes: ps, top, kill",
      description: "Listing processes, basic process state, and how to terminate them.",
      estMinutes: 9,
      difficulty: "easy",
      body: `# Processes

A process is a running program. Linux assigns each one a numeric PID.

## Listing

- \`ps\` — snapshot of your current shell's processes.
- \`ps aux\` — every process with user, CPU, memory.
- \`ps -ef\` — alternative format with parent PIDs.
- \`top\`, \`htop\` — interactive, real-time view.

## Background and signals

- \`cmd &\` — run in background.
- \`fg\` / \`bg\` — bring foreground / send to background.
- \`Ctrl+Z\` — pause foreground job.
- \`kill PID\` — send SIGTERM (polite stop).
- \`kill -9 PID\` — send SIGKILL (cannot be ignored).
- \`pkill name\` / \`killall name\` — kill by name.

## What an analyst looks for

- Processes running from \`/tmp\` (suspicious).
- Network listeners with weird parents (\`/usr/bin/python3\` as a child of \`apache2\`).
- Long-running processes with random names.

## Exercise

Run \`ps\` to see processes, and pipe into \`grep\` to find any \`bash\` process.`,
      exercise: {
        kind: "terminal",
        cwd: "/home/operator",
        host: "cyberpath",
        user: "operator",
        fs: { ...baseFs },
        goals: ["Run ps", "Find bash processes via ps and grep"],
        validators: [
          { kind: "ranCommand", pattern: "^ps\\b", flags: "m" },
          { kind: "ranCommand", pattern: "ps.*\\|.*grep\\s+bash|grep\\s+bash", flags: "m" },
        ],
        hints: ["ps", "ps | grep bash"],
        solution: ["ps", "ps | grep bash"],
      },
    },
    {
      id: "l-1-2-9",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Bash Scripting Crash Course",
      description: "Variables, conditionals, loops, and writing your first defender script.",
      estMinutes: 15,
      difficulty: "medium",
      body: `# Bash Scripting Crash Course

A script is just commands in a file with a *shebang* line at the top:

\`\`\`bash
#!/bin/bash
echo "hello"
\`\`\`

Make it executable: \`chmod +x script.sh\`. Run it: \`./script.sh\`.

## Variables

\`\`\`bash
name="operator"
echo "$name"
echo "\${name^^}"   # uppercase
\`\`\`

## Command substitution

\`\`\`bash
count=$(grep -c "Failed" /var/log/auth.log)
echo "$count failed logins"
\`\`\`

## if / test

\`\`\`bash
if [ "$count" -gt 10 ]; then
  echo "alert"
elif [ "$count" -gt 0 ]; then
  echo "warn"
else
  echo "ok"
fi
\`\`\`

Notes:
- \`-eq\`, \`-ne\`, \`-lt\`, \`-le\`, \`-gt\`, \`-ge\` for numeric.
- \`=\`, \`!=\` for strings.
- Always quote variables.

## Loops

\`\`\`bash
for ip in 10.0.0.1 10.0.0.2 10.0.0.3; do
  echo "scanning $ip"
done

while read line; do
  echo "$line"
done < hosts.txt
\`\`\`

## Functions

\`\`\`bash
ipinfo() {
  local ip="$1"
  echo "checking $ip"
}
ipinfo 10.0.0.42
\`\`\`

## Exercise — defender script

Write a JS function (we use JS in the simulator instead of bash for ease) that:

- Takes a string of log lines (newline separated).
- Returns the count of lines containing \`"Failed password"\`.

Function name: \`countFailedLogins(log)\`.`,
      exercise: {
        kind: "code",
        language: "javascript",
        starter: `// Count "Failed password" lines in a multi-line log string.
function countFailedLogins(log) {
  // your code
}
`,
        testDescription: "Implement countFailedLogins(log) — return number of lines that contain 'Failed password'.",
        runner: "logParser",
      },
    },
    {
      id: "l-1-2-10",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Capstone: Triage Drill",
      description: "Read /var/log/auth.log, identify the brute-force IP, and write a one-liner.",
      estMinutes: 12,
      difficulty: "medium",
      body: `# Capstone: Triage Drill

A small auth log is on disk at \`/var/log/auth.log\`. Your job:

1. Identify the source IP responsible for the most **failed** SSH login attempts.
2. Write that IP and the count to \`/home/operator/finding.txt\` like this:

\`\`\`
10.0.0.5 6
\`\`\`

## Hints

- \`grep "Failed password" /var/log/auth.log\` shows the candidate lines.
- The IP is the field after \`from\`. \`awk '{print $11}'\` works on the simulator's log format.
- \`sort | uniq -c | sort -rn\` ranks the offenders.

You can use any combination of the tools you've learned.`,
      exercise: {
        kind: "terminal",
        cwd: "/home/operator",
        host: "cyberpath",
        user: "operator",
        fs: {
          ...baseFs,
          "/var/log/auth.log": {
            type: "file",
            mode: 0o644,
            owner: "root",
            content: `May 03 09:14:21 cyberpath sshd[1234]: Accepted password for operator from 10.0.0.6 port 49250
May 03 09:14:24 cyberpath sshd[1234]: Failed password for root from 10.0.0.5 port 49232
May 03 09:14:25 cyberpath sshd[1234]: Failed password for root from 10.0.0.5 port 49232
May 03 09:14:26 cyberpath sshd[1234]: Failed password for admin from 10.0.0.5 port 49233
May 03 09:14:27 cyberpath sshd[1234]: Failed password for root from 10.0.0.5 port 49232
May 03 09:14:28 cyberpath sshd[1234]: Failed password for guest from 10.0.0.5 port 49234
May 03 09:14:29 cyberpath sshd[1234]: Failed password for operator from 10.0.0.5 port 49235
May 03 09:14:30 cyberpath sshd[1240]: Failed password for admin from 198.51.100.42 port 49236
May 03 09:14:31 cyberpath sshd[1240]: Accepted password for operator from 10.0.0.6 port 49251
`,
          },
        },
        goals: [
          "Identify the IP with the most 'Failed password' entries",
          "Write '<ip> <count>' to /home/operator/finding.txt",
        ],
        validators: [
          {
            kind: "fsFileContains",
            path: "/home/operator/finding.txt",
            pattern: "10\\.0\\.0\\.5\\s+6",
          },
        ],
        hints: [
          "Start with: grep 'Failed password' /var/log/auth.log",
          "Pull out the IP with awk '{print $11}'.",
          "Pipe to sort | uniq -c | sort -rn to rank.",
          "Then write the result manually: echo '10.0.0.5 6' > finding.txt",
        ],
        solution: [
          "grep 'Failed password' /var/log/auth.log | awk '{print $11}' | sort | uniq -c | sort -rn",
          "echo '10.0.0.5 6' > finding.txt",
        ],
      },
      resources: {
        labs: [
          {
            platform: "OverTheWire",
            title: "Bandit (highly recommended next)",
            url: "https://overthewire.org/wargames/bandit/",
            free: true,
          },
        ],
      },
    },
  ],
};
