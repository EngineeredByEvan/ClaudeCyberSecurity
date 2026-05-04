import { VFS } from "./filesystem";
import { parseLine, splitFlags, ParseError } from "./parser";
import type { ExerciseValidator } from "@/lib/types";

export interface ShellState {
  cwd: string;
  user: string;
  host: string;
  env: Record<string, string>;
  history: string[];
  fs: VFS;
}

export interface ExecResult {
  stdout: string;
  stderr: string;
  code: number;
}

export class Shell {
  state: ShellState;
  /** transcript of all command lines executed */
  transcript: string[] = [];

  constructor(opts: {
    fs: Record<string, import("@/lib/types").FSEntry>;
    cwd?: string;
    user?: string;
    host?: string;
  }) {
    this.state = {
      cwd: opts.cwd ?? "/home/operator",
      user: opts.user ?? "operator",
      host: opts.host ?? "cyberpath",
      env: {
        HOME: "/home/operator",
        USER: opts.user ?? "operator",
        PATH: "/usr/local/bin:/usr/bin:/bin",
        SHELL: "/bin/bash",
      },
      history: [],
      fs: new VFS(opts.fs),
    };
    if (!this.state.fs.exists(this.state.cwd)) {
      this.state.fs.mkdir(this.state.cwd);
    }
  }

  prompt(): string {
    const home = this.state.env.HOME;
    const dispCwd =
      this.state.cwd === home
        ? "~"
        : this.state.cwd.startsWith(home + "/")
          ? "~" + this.state.cwd.slice(home.length)
          : this.state.cwd;
    return `${this.state.user}@${this.state.host}:${dispCwd}$ `;
  }

  exec(line: string): ExecResult {
    const trimmed = line.trim();
    if (trimmed === "") return { stdout: "", stderr: "", code: 0 };
    this.transcript.push(trimmed);
    this.state.history.push(trimmed);

    let parsed;
    try {
      parsed = parseLine(trimmed, this.state.env);
    } catch (e) {
      if (e instanceof ParseError) return { stdout: "", stderr: `bash: ${e.message}\n`, code: 2 };
      throw e;
    }

    let lastResult: ExecResult = { stdout: "", stderr: "", code: 0 };
    for (const seg of parsed.pipelines) {
      if (seg.sep === "&&" && lastResult.code !== 0) continue;
      lastResult = this.runPipeline(seg.pipeline);
    }
    return lastResult;
  }

  private runPipeline(pipeline: { commands: import("./parser").ParsedCommand[] }): ExecResult {
    let pipedInput = "";
    let last: ExecResult = { stdout: "", stderr: "", code: 0 };
    for (let i = 0; i < pipeline.commands.length; i++) {
      const cmd = pipeline.commands[i];
      const isLast = i === pipeline.commands.length - 1;

      // handle input redirection ( < file )
      const inputRedir = cmd.redirs.find((r) => r.kind === "<");
      let stdin = pipedInput;
      if (inputRedir) {
        const path = this.state.fs.resolve(this.state.cwd, inputRedir.target);
        const content = this.state.fs.read(path);
        if (content === undefined) {
          last = { stdout: "", stderr: `bash: ${inputRedir.target}: No such file or directory\n`, code: 1 };
          break;
        }
        stdin = content;
      }

      const result = this.runCommand(cmd.argv, stdin);

      // handle output redirections
      const outRedir = cmd.redirs.find((r) => r.kind === ">" || r.kind === ">>");
      if (outRedir) {
        const path = this.state.fs.resolve(this.state.cwd, outRedir.target);
        const existing = outRedir.kind === ">>" ? this.state.fs.read(path) ?? "" : "";
        this.state.fs.write(path, existing + result.stdout);
        result.stdout = "";
      }

      pipedInput = result.stdout;
      last = result;
      if (!isLast) continue;
    }
    return last;
  }

  private runCommand(argv: string[], stdin: string): ExecResult {
    const [name, ...rest] = argv;
    const handler = COMMANDS[name];
    if (!handler) {
      const suggestion = suggestCommand(name);
      const tip = suggestion ? ` Did you mean \`${suggestion}\`?` : "";
      return {
        stdout: "",
        stderr: `bash: ${name}: command not found.${tip}\n`,
        code: 127,
      };
    }
    try {
      return handler({ argv: rest, stdin, state: this.state });
    } catch (e: any) {
      return { stdout: "", stderr: `${name}: ${e.message ?? "error"}\n`, code: 1 };
    }
  }

  /** Validator runner — used by exercises. */
  validate(validators: ExerciseValidator[], lastOutput: string): { pass: boolean; failed?: ExerciseValidator } {
    for (const v of validators) {
      if (!this.runValidator(v, lastOutput)) return { pass: false, failed: v };
    }
    return { pass: true };
  }

  private runValidator(v: ExerciseValidator, lastOutput: string): boolean {
    switch (v.kind) {
      case "ranCommand": {
        const re = new RegExp(v.pattern, v.flags ?? "");
        return this.transcript.some((line) => re.test(line));
      }
      case "outputContains": {
        const re = new RegExp(v.pattern, v.flags ?? "");
        return re.test(lastOutput) || this.transcript.some(() => false);
      }
      case "fsHasFile":
        return this.state.fs.exists(v.path);
      case "fsFileContains": {
        const c = this.state.fs.read(v.path) ?? "";
        const re = new RegExp(v.pattern, v.flags ?? "");
        return re.test(c);
      }
      case "cwdIs":
        return this.state.cwd === v.path;
      case "fileMode": {
        const e = this.state.fs.get(v.path);
        return !!e && e.mode === v.mode;
      }
      case "all":
        return v.of.every((x) => this.runValidator(x, lastOutput));
      case "any":
        return v.of.some((x) => this.runValidator(x, lastOutput));
    }
  }
}

// ---- Command implementations ----

interface CmdCtx {
  argv: string[];
  stdin: string;
  state: ShellState;
}

type CmdHandler = (ctx: CmdCtx) => ExecResult;

const COMMANDS: Record<string, CmdHandler> = {};

function reg(names: string | string[], h: CmdHandler) {
  const arr = Array.isArray(names) ? names : [names];
  for (const n of arr) COMMANDS[n] = h;
}

reg("pwd", ({ state }) => ({ stdout: state.cwd + "\n", stderr: "", code: 0 }));

reg("whoami", ({ state }) => ({ stdout: state.user + "\n", stderr: "", code: 0 }));

reg("hostname", ({ state }) => ({ stdout: state.host + "\n", stderr: "", code: 0 }));

reg("echo", ({ argv }) => {
  const { flags, positional } = splitFlags(argv);
  const text = positional.join(" ");
  return { stdout: flags.has("n") ? text : text + "\n", stderr: "", code: 0 };
});

reg("clear", () => ({ stdout: "\x1b[2J\x1b[H", stderr: "", code: 0 }));

reg("cd", ({ argv, state }) => {
  const target = argv[0] ?? state.env.HOME;
  const resolved = state.fs.resolve(state.cwd, target);
  if (!state.fs.exists(resolved)) {
    return { stdout: "", stderr: `cd: ${target}: No such file or directory\n`, code: 1 };
  }
  if (!state.fs.isDir(resolved)) {
    return { stdout: "", stderr: `cd: ${target}: Not a directory\n`, code: 1 };
  }
  state.cwd = resolved;
  return { stdout: "", stderr: "", code: 0 };
});

reg("ls", ({ argv, state }) => {
  const { flags, positional } = splitFlags(argv);
  const targets = positional.length === 0 ? [state.cwd] : positional.map((p) => state.fs.resolve(state.cwd, p));
  const showAll = flags.has("a") || flags.has("A");
  const longFmt = flags.has("l");
  const out: string[] = [];
  for (const target of targets) {
    if (!state.fs.exists(target)) {
      return { stdout: "", stderr: `ls: cannot access '${argv[0]}': No such file or directory\n`, code: 2 };
    }
    if (state.fs.isFile(target)) {
      out.push(target);
      continue;
    }
    let names = state.fs.list(target);
    if (!showAll) names = names.filter((n) => !n.startsWith("."));
    if (showAll) names = [".", "..", ...names];
    if (longFmt) {
      let total = 0;
      const rows = names.map((n) => {
        const full = target === "/" ? "/" + n : `${target}/${n}`;
        const e = state.fs.get(full) ?? state.fs.get(target);
        const isDir = e?.type === "dir" || n === "." || n === "..";
        const mode = e?.mode ?? (isDir ? 0o755 : 0o644);
        const size = e?.type === "file" ? (e.content?.length ?? 0) : 4096;
        total += Math.ceil(size / 1024);
        const owner = e?.owner ?? "operator";
        const date = "Apr 12 09:42";
        const display = isDir ? `\x1b[1;34m${n}\x1b[0m` : n;
        return `${formatMode(mode, isDir)} 1 ${owner} ${owner} ${size.toString().padStart(6)} ${date} ${display}`;
      });
      out.push(`total ${total}`);
      out.push(...rows);
    } else {
      const colored = names.map((n) => {
        const full = target === "/" ? "/" + n : `${target}/${n}`;
        const e = state.fs.get(full);
        if (e?.type === "dir") return `\x1b[1;34m${n}\x1b[0m`;
        if (e?.mode && (e.mode & 0o111)) return `\x1b[1;32m${n}\x1b[0m`;
        return n;
      });
      out.push(colored.join("  "));
    }
  }
  return { stdout: out.join("\n") + (out.length ? "\n" : ""), stderr: "", code: 0 };
});

function formatMode(mode: number, isDir: boolean): string {
  const t = isDir ? "d" : "-";
  const triplet = (n: number) =>
    `${n & 4 ? "r" : "-"}${n & 2 ? "w" : "-"}${n & 1 ? "x" : "-"}`;
  return t + triplet((mode >> 6) & 7) + triplet((mode >> 3) & 7) + triplet(mode & 7);
}

reg("cat", ({ argv, state, stdin }) => {
  if (argv.length === 0) return { stdout: stdin, stderr: "", code: 0 };
  let out = "";
  for (const a of argv) {
    const path = state.fs.resolve(state.cwd, a);
    if (!state.fs.exists(path)) {
      return { stdout: "", stderr: `cat: ${a}: No such file or directory\n`, code: 1 };
    }
    if (state.fs.isDir(path)) {
      return { stdout: "", stderr: `cat: ${a}: Is a directory\n`, code: 1 };
    }
    out += state.fs.read(path) ?? "";
  }
  if (out && !out.endsWith("\n")) out += "\n";
  return { stdout: out, stderr: "", code: 0 };
});

reg("head", ({ argv, state, stdin }) => {
  const { flags, longFlags, positional } = splitFlags(argv);
  let n = 10;
  if (longFlags.has("lines")) n = parseInt(longFlags.get("lines") as string) || 10;
  // -n N
  for (let i = 0; i < positional.length; i++) {
    if (positional[i] === "-n" && positional[i + 1]) {
      n = parseInt(positional[i + 1]) || 10;
      positional.splice(i, 2);
      break;
    }
  }
  if (positional.length === 0) {
    return { stdout: stdin.split("\n").slice(0, n).join("\n") + "\n", stderr: "", code: 0 };
  }
  let out = "";
  for (const a of positional) {
    const path = state.fs.resolve(state.cwd, a);
    const c = state.fs.read(path);
    if (c === undefined) return { stdout: "", stderr: `head: ${a}: No such file or directory\n`, code: 1 };
    out += c.split("\n").slice(0, n).join("\n");
    if (!out.endsWith("\n")) out += "\n";
  }
  return { stdout: out, stderr: "", code: 0 };
});

reg("tail", ({ argv, state, stdin }) => {
  const { positional } = splitFlags(argv);
  let n = 10;
  for (let i = 0; i < positional.length; i++) {
    if (positional[i] === "-n" && positional[i + 1]) {
      n = parseInt(positional[i + 1]) || 10;
      positional.splice(i, 2);
      break;
    }
  }
  if (positional.length === 0) {
    const lines = stdin.split("\n");
    return { stdout: lines.slice(Math.max(0, lines.length - n)).join("\n") + "\n", stderr: "", code: 0 };
  }
  let out = "";
  for (const a of positional) {
    const path = state.fs.resolve(state.cwd, a);
    const c = state.fs.read(path);
    if (c === undefined) return { stdout: "", stderr: `tail: ${a}: No such file or directory\n`, code: 1 };
    const lines = c.split("\n");
    out += lines.slice(Math.max(0, lines.length - n)).join("\n");
    if (!out.endsWith("\n")) out += "\n";
  }
  return { stdout: out, stderr: "", code: 0 };
});

reg("wc", ({ argv, state, stdin }) => {
  const { flags, positional } = splitFlags(argv);
  const counter = (s: string) => {
    const lines = s.split("\n").length - (s.endsWith("\n") ? 1 : 0);
    const words = s.split(/\s+/).filter(Boolean).length;
    const chars = s.length;
    if (flags.has("l")) return `${lines}`;
    if (flags.has("w")) return `${words}`;
    if (flags.has("c")) return `${chars}`;
    return `${lines.toString().padStart(7)} ${words.toString().padStart(7)} ${chars.toString().padStart(7)}`;
  };
  if (positional.length === 0) {
    return { stdout: counter(stdin) + "\n", stderr: "", code: 0 };
  }
  let out = "";
  for (const a of positional) {
    const path = state.fs.resolve(state.cwd, a);
    const c = state.fs.read(path);
    if (c === undefined) return { stdout: "", stderr: `wc: ${a}: No such file or directory\n`, code: 1 };
    out += counter(c) + " " + a + "\n";
  }
  return { stdout: out, stderr: "", code: 0 };
});

reg("grep", ({ argv, state, stdin }) => {
  const { flags, positional } = splitFlags(argv);
  if (positional.length === 0) {
    return { stdout: "", stderr: "Usage: grep [OPTIONS] PATTERN [FILE...]\n", code: 2 };
  }
  const pattern = positional[0];
  const files = positional.slice(1);
  const flagsStr = flags.has("i") ? "i" : "";
  let re: RegExp;
  try {
    re = new RegExp(flags.has("E") ? pattern : pattern, flagsStr);
  } catch {
    return { stdout: "", stderr: `grep: invalid regex: ${pattern}\n`, code: 2 };
  }
  const filterLines = (text: string, name?: string): string[] => {
    return text
      .split("\n")
      .filter((line) => (flags.has("v") ? !re.test(line) : re.test(line)))
      .map((line) => (name && files.length > 1 ? `${name}:${line}` : line));
  };
  let out: string[] = [];
  if (files.length === 0) {
    out = filterLines(stdin);
  } else {
    for (const f of files) {
      const path = state.fs.resolve(state.cwd, f);
      const c = state.fs.read(path);
      if (c === undefined) {
        return { stdout: "", stderr: `grep: ${f}: No such file or directory\n`, code: 2 };
      }
      out.push(...filterLines(c, f));
    }
  }
  if (flags.has("c")) {
    return { stdout: out.length + "\n", stderr: "", code: out.length ? 0 : 1 };
  }
  return { stdout: out.join("\n") + (out.length ? "\n" : ""), stderr: "", code: out.length ? 0 : 1 };
});

reg("find", ({ argv, state }) => {
  // very limited: find <path> [-name PATTERN] [-type f|d]
  let root = state.cwd;
  let nameGlob: string | null = null;
  let typeFilter: "f" | "d" | null = null;
  const args = [...argv];
  if (args.length > 0 && !args[0].startsWith("-")) {
    root = state.fs.resolve(state.cwd, args.shift()!);
  }
  while (args.length > 0) {
    const a = args.shift()!;
    if (a === "-name" && args.length > 0) nameGlob = args.shift()!;
    else if (a === "-type" && args.length > 0) typeFilter = args.shift() as any;
  }
  if (!state.fs.exists(root)) {
    return { stdout: "", stderr: `find: '${root}': No such file or directory\n`, code: 1 };
  }
  const results: string[] = [];
  const pattern = nameGlob
    ? new RegExp("^" + nameGlob.replace(/\./g, "\\.").replace(/\*/g, ".*").replace(/\?/g, ".") + "$")
    : null;
  const walk = (path: string) => {
    const entry = state.fs.get(path);
    const isDir = entry?.type === "dir";
    const base = path.split("/").pop() || path;
    const typeOk = !typeFilter || (typeFilter === "f" ? !isDir : isDir);
    const nameOk = !pattern || pattern.test(base);
    if (typeOk && nameOk) results.push(path);
    if (isDir) {
      for (const child of state.fs.list(path)) {
        walk(path === "/" ? "/" + child : `${path}/${child}`);
      }
    }
  };
  walk(state.fs.normalize(root));
  return { stdout: results.join("\n") + (results.length ? "\n" : ""), stderr: "", code: 0 };
});

reg("mkdir", ({ argv, state }) => {
  const { flags, positional } = splitFlags(argv);
  if (positional.length === 0) return { stdout: "", stderr: "mkdir: missing operand\n", code: 1 };
  for (const a of positional) {
    const path = state.fs.resolve(state.cwd, a);
    if (state.fs.exists(path) && !flags.has("p")) {
      return { stdout: "", stderr: `mkdir: cannot create directory '${a}': File exists\n`, code: 1 };
    }
    state.fs.mkdir(path);
  }
  return { stdout: "", stderr: "", code: 0 };
});

reg("touch", ({ argv, state }) => {
  for (const a of argv) {
    const path = state.fs.resolve(state.cwd, a);
    if (!state.fs.exists(path)) state.fs.write(path, "");
  }
  return { stdout: "", stderr: "", code: 0 };
});

reg("rm", ({ argv, state }) => {
  const { flags, positional } = splitFlags(argv);
  if (positional.length === 0) return { stdout: "", stderr: "rm: missing operand\n", code: 1 };
  for (const a of positional) {
    const path = state.fs.resolve(state.cwd, a);
    if (!state.fs.exists(path)) {
      if (flags.has("f")) continue;
      return { stdout: "", stderr: `rm: cannot remove '${a}': No such file or directory\n`, code: 1 };
    }
    if (state.fs.isDir(path) && !(flags.has("r") || flags.has("R"))) {
      return { stdout: "", stderr: `rm: cannot remove '${a}': Is a directory\n`, code: 1 };
    }
    state.fs.rm(path, flags.has("r") || flags.has("R"));
  }
  return { stdout: "", stderr: "", code: 0 };
});

reg("cp", ({ argv, state }) => {
  const { flags, positional } = splitFlags(argv);
  if (positional.length < 2) return { stdout: "", stderr: "cp: missing destination\n", code: 1 };
  const dst = positional.pop()!;
  const dstPath = state.fs.resolve(state.cwd, dst);
  for (const src of positional) {
    const srcPath = state.fs.resolve(state.cwd, src);
    if (!state.fs.exists(srcPath)) {
      return { stdout: "", stderr: `cp: cannot stat '${src}': No such file or directory\n`, code: 1 };
    }
    if (state.fs.isDir(srcPath) && !(flags.has("r") || flags.has("R"))) {
      return { stdout: "", stderr: `cp: -r not specified; omitting directory '${src}'\n`, code: 1 };
    }
    state.fs.copy(srcPath, dstPath);
  }
  return { stdout: "", stderr: "", code: 0 };
});

reg("mv", ({ argv, state }) => {
  const { positional } = splitFlags(argv);
  if (positional.length < 2) return { stdout: "", stderr: "mv: missing destination\n", code: 1 };
  const dst = positional.pop()!;
  const dstPath = state.fs.resolve(state.cwd, dst);
  for (const src of positional) {
    const srcPath = state.fs.resolve(state.cwd, src);
    if (!state.fs.exists(srcPath)) {
      return { stdout: "", stderr: `mv: cannot stat '${src}': No such file or directory\n`, code: 1 };
    }
    state.fs.move(srcPath, dstPath);
  }
  return { stdout: "", stderr: "", code: 0 };
});

reg("chmod", ({ argv, state }) => {
  if (argv.length < 2) return { stdout: "", stderr: "chmod: missing operand\n", code: 1 };
  const modeArg = argv[0];
  const targets = argv.slice(1);
  let mode: number | null = null;
  if (/^[0-7]{3,4}$/.test(modeArg)) {
    mode = parseInt(modeArg, 8);
  } else {
    // basic symbolic: u+x, g-w, o=r etc. — apply to single target
    // Compute by reading current mode and modifying.
    const target = state.fs.resolve(state.cwd, targets[0]);
    const e = state.fs.get(target);
    if (!e) return { stdout: "", stderr: `chmod: cannot access '${targets[0]}': No such file or directory\n`, code: 1 };
    let m = e.mode ?? 0o644;
    const re = /^([ugoa]*)([+\-=])([rwx]+)$/;
    const match = re.exec(modeArg);
    if (!match) return { stdout: "", stderr: `chmod: invalid mode: '${modeArg}'\n`, code: 1 };
    const [, who, op, perms] = match;
    const whoSet = (who || "a").split("");
    let bits = 0;
    if (perms.includes("r")) bits |= 0o4;
    if (perms.includes("w")) bits |= 0o2;
    if (perms.includes("x")) bits |= 0o1;
    const apply = (shift: number) => {
      const cur = (m >> shift) & 0o7;
      let next = cur;
      if (op === "+") next = cur | bits;
      if (op === "-") next = cur & ~bits;
      if (op === "=") next = bits;
      m = (m & ~(0o7 << shift)) | (next << shift);
    };
    if (whoSet.includes("u") || whoSet.includes("a")) apply(6);
    if (whoSet.includes("g") || whoSet.includes("a")) apply(3);
    if (whoSet.includes("o") || whoSet.includes("a")) apply(0);
    mode = m;
  }
  for (const t of targets) {
    const p = state.fs.resolve(state.cwd, t);
    if (!state.fs.chmod(p, mode!)) {
      return { stdout: "", stderr: `chmod: cannot access '${t}': No such file or directory\n`, code: 1 };
    }
  }
  return { stdout: "", stderr: "", code: 0 };
});

reg("chown", ({ argv, state }) => {
  if (argv.length < 2) return { stdout: "", stderr: "chown: missing operand\n", code: 1 };
  const owner = argv[0].split(":")[0];
  for (const t of argv.slice(1)) {
    const p = state.fs.resolve(state.cwd, t);
    state.fs.chown(p, owner);
  }
  return { stdout: "", stderr: "", code: 0 };
});

reg("ps", () => {
  const out = [
    "  PID TTY          TIME CMD",
    " 1234 pts/0    00:00:00 bash",
    " 1245 pts/0    00:00:00 ps",
    " 1300 pts/0    00:00:01 sshd",
    " 1352 pts/0    00:00:00 systemd",
  ];
  return { stdout: out.join("\n") + "\n", stderr: "", code: 0 };
});

reg("top", () => ({
  stdout:
    "Tasks: 152 total,   1 running, 151 sleeping\nMem :  16384.0M total,  4096.0M used\n  PID USER      %CPU %MEM    TIME+ COMMAND\n 1234 operator   2.0  0.5   0:00.50 bash\n",
  stderr: "",
  code: 0,
}));

reg("env", ({ state }) => {
  const out = Object.entries(state.env).map(([k, v]) => `${k}=${v}`).join("\n");
  return { stdout: out + "\n", stderr: "", code: 0 };
});

reg("export", ({ argv, state }) => {
  for (const a of argv) {
    const eq = a.indexOf("=");
    if (eq !== -1) state.env[a.slice(0, eq)] = a.slice(eq + 1);
  }
  return { stdout: "", stderr: "", code: 0 };
});

reg("history", ({ state }) => {
  const out = state.history.map((h, i) => `${(i + 1).toString().padStart(5)}  ${h}`).join("\n");
  return { stdout: out + "\n", stderr: "", code: 0 };
});

reg("man", ({ argv }) => {
  const name = argv[0];
  const page = MAN_PAGES[name];
  if (!page) return { stdout: "", stderr: `No manual entry for ${name}\n`, code: 1 };
  return { stdout: page + "\n", stderr: "", code: 0 };
});

reg("uname", ({ argv }) => {
  const { flags } = splitFlags(argv);
  if (flags.has("a")) return { stdout: "Linux cyberpath 6.6.0-cyberpath #1 SMP x86_64 GNU/Linux\n", stderr: "", code: 0 };
  return { stdout: "Linux\n", stderr: "", code: 0 };
});

reg("date", () => ({ stdout: new Date().toUTCString() + "\n", stderr: "", code: 0 }));

reg("sort", ({ argv, state, stdin }) => {
  const { flags, positional } = splitFlags(argv);
  const text =
    positional.length > 0
      ? positional
          .map((p) => state.fs.read(state.fs.resolve(state.cwd, p)) ?? "")
          .join("\n")
      : stdin;
  let lines = text.split("\n");
  // drop trailing empty from \n terminated
  if (lines[lines.length - 1] === "") lines = lines.slice(0, -1);
  lines.sort((a, b) => {
    if (flags.has("n")) {
      const an = parseFloat(a);
      const bn = parseFloat(b);
      return an - bn;
    }
    return a.localeCompare(b);
  });
  if (flags.has("r")) lines.reverse();
  return { stdout: lines.join("\n") + "\n", stderr: "", code: 0 };
});

reg("uniq", ({ argv, stdin }) => {
  const { flags } = splitFlags(argv);
  const lines = stdin.split("\n").filter((_, i, a) => i < a.length - 1 || a[a.length - 1] !== "");
  const out: string[] = [];
  let prev: string | null = null;
  let count = 1;
  for (const l of lines) {
    if (l === prev) {
      count++;
      continue;
    }
    if (prev !== null) out.push(flags.has("c") ? `${count.toString().padStart(7)} ${prev}` : prev);
    prev = l;
    count = 1;
  }
  if (prev !== null) out.push(flags.has("c") ? `${count.toString().padStart(7)} ${prev}` : prev);
  return { stdout: out.join("\n") + "\n", stderr: "", code: 0 };
});

reg("cut", ({ argv, state, stdin }) => {
  const { positional } = splitFlags(argv);
  let delim = "\t";
  let fields: number[] = [];
  for (let i = 0; i < positional.length; i++) {
    const a = positional[i];
    if (a === "-d" && positional[i + 1]) {
      delim = positional[i + 1];
      positional.splice(i, 2);
      i--;
    } else if (a === "-f" && positional[i + 1]) {
      fields = positional[i + 1].split(",").flatMap((p) => {
        if (p.includes("-")) {
          const [s, e] = p.split("-").map(Number);
          return Array.from({ length: e - s + 1 }, (_, k) => s + k);
        }
        return [Number(p)];
      });
      positional.splice(i, 2);
      i--;
    }
  }
  const text =
    positional.length > 0
      ? state.fs.read(state.fs.resolve(state.cwd, positional[0])) ?? ""
      : stdin;
  const out = text.split("\n").map((line) => {
    if (line === "") return "";
    const parts = line.split(delim);
    return fields.map((f) => parts[f - 1] ?? "").join(delim);
  });
  return { stdout: out.join("\n"), stderr: "", code: 0 };
});

reg("sed", ({ argv, state, stdin }) => {
  // Support: sed 's/PATTERN/REPLACE/FLAGS' [file]
  if (argv.length === 0) return { stdout: "", stderr: "sed: missing script\n", code: 1 };
  const script = argv[0];
  const fileArg = argv[1];
  const text = fileArg ? state.fs.read(state.fs.resolve(state.cwd, fileArg)) ?? "" : stdin;
  const m = /^s\/((?:\\.|[^/])+)\/((?:\\.|[^/])*)\/([gi]*)$/.exec(script);
  if (!m) return { stdout: "", stderr: `sed: unsupported script: ${script}\n`, code: 1 };
  const [, pattern, replace, flags] = m;
  const re = new RegExp(pattern, flags.includes("g") ? "g" : "");
  const out = text
    .split("\n")
    .map((line) => line.replace(re, replace))
    .join("\n");
  return { stdout: out, stderr: "", code: 0 };
});

reg("awk", ({ argv, state, stdin }) => {
  // Support a tiny subset: awk '{print $N}' and awk -F DELIM
  let delim: RegExp | string = /\s+/;
  const args = [...argv];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "-F" && args[i + 1]) {
      delim = args[i + 1];
      args.splice(i, 2);
      i--;
    }
  }
  if (args.length === 0) return { stdout: "", stderr: "awk: missing program\n", code: 1 };
  const program = args[0];
  const fileArg = args[1];
  const text = fileArg ? state.fs.read(state.fs.resolve(state.cwd, fileArg)) ?? "" : stdin;
  const m = /^\{\s*print\s+(.*)\s*\}$/.exec(program);
  if (!m) return { stdout: "", stderr: "awk: only `{print ...}` is supported in this simulator\n", code: 1 };
  const expr = m[1].trim();
  const fieldRefs = expr
    .split(",")
    .map((s) => s.trim())
    .map((s) => /^\$(\d+|0)$/.exec(s));
  const out = text
    .split("\n")
    .filter((l) => l !== "")
    .map((line) => {
      const fields = line.split(delim as any);
      return fieldRefs
        .map((fr) => {
          if (!fr) return "";
          const n = parseInt(fr[1]);
          return n === 0 ? line : fields[n - 1] ?? "";
        })
        .join(" ");
    });
  return { stdout: out.join("\n") + "\n", stderr: "", code: 0 };
});

reg("which", ({ argv }) => {
  if (argv.length === 0) return { stdout: "", stderr: "", code: 1 };
  if (COMMANDS[argv[0]]) return { stdout: `/usr/bin/${argv[0]}\n`, stderr: "", code: 0 };
  return { stdout: "", stderr: "", code: 1 };
});

reg("file", ({ argv, state }) => {
  if (argv.length === 0) return { stdout: "", stderr: "Usage: file FILE\n", code: 1 };
  const path = state.fs.resolve(state.cwd, argv[0]);
  const e = state.fs.get(path);
  if (!e) return { stdout: "", stderr: `file: cannot open '${argv[0]}'\n`, code: 1 };
  if (e.type === "dir") return { stdout: `${argv[0]}: directory\n`, stderr: "", code: 0 };
  const c = e.content ?? "";
  const isText = /^[\x20-\x7e\s]*$/.test(c.slice(0, 200));
  return { stdout: `${argv[0]}: ${isText ? "ASCII text" : "data"}\n`, stderr: "", code: 0 };
});

reg(["ifconfig", "ip"], ({ argv }) => {
  const out = `eth0      Link encap:Ethernet  HWaddr 02:42:ac:11:00:02
          inet addr:10.10.0.42  Bcast:10.10.0.255  Mask:255.255.255.0
          inet6 addr: fe80::42:acff:fe11:2/64 Scope:Link
          UP BROADCAST RUNNING MULTICAST  MTU:1500  Metric:1

lo        Link encap:Local Loopback
          inet addr:127.0.0.1  Mask:255.0.0.0
          UP LOOPBACK RUNNING  MTU:65536  Metric:1
`;
  return { stdout: out, stderr: "", code: 0 };
});

reg("ping", ({ argv }) => {
  const target = argv.find((a) => !a.startsWith("-")) ?? "localhost";
  const lines = [
    `PING ${target} (10.10.0.1) 56(84) bytes of data.`,
    `64 bytes from ${target}: icmp_seq=1 ttl=64 time=0.451 ms`,
    `64 bytes from ${target}: icmp_seq=2 ttl=64 time=0.392 ms`,
    `64 bytes from ${target}: icmp_seq=3 ttl=64 time=0.405 ms`,
    "",
    `--- ${target} ping statistics ---`,
    "3 packets transmitted, 3 received, 0% packet loss, time 2003ms",
    "rtt min/avg/max/mdev = 0.392/0.416/0.451/0.025 ms",
  ];
  return { stdout: lines.join("\n") + "\n", stderr: "", code: 0 };
});

reg(["netstat", "ss"], () => {
  const out = `Active Internet connections (only servers)
Proto Recv-Q Send-Q Local Address           Foreign Address         State
tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN
tcp        0      0 127.0.0.1:631           0.0.0.0:*               LISTEN
tcp        0      0 0.0.0.0:80              0.0.0.0:*               LISTEN
tcp6       0      0 :::22                   :::*                    LISTEN
`;
  return { stdout: out, stderr: "", code: 0 };
});

reg("dig", ({ argv }) => {
  const target = argv.find((a) => !a.startsWith("@")) ?? "example.com";
  const out = `; <<>> DiG 9.18.0 <<>> ${target}
;; ANSWER SECTION:
${target}.\t300\tIN\tA\t93.184.216.34
;; Query time: 12 msec
`;
  return { stdout: out, stderr: "", code: 0 };
});

reg("nslookup", ({ argv }) => {
  const target = argv[0] ?? "example.com";
  return {
    stdout: `Server:\t\t1.1.1.1\nAddress:\t1.1.1.1#53\n\nNon-authoritative answer:\nName:\t${target}\nAddress: 93.184.216.34\n`,
    stderr: "",
    code: 0,
  };
});

reg("traceroute", ({ argv }) => {
  const target = argv[0] ?? "example.com";
  const out = `traceroute to ${target} (93.184.216.34), 30 hops max
 1  10.10.0.1   0.512 ms
 2  192.168.1.1 1.234 ms
 3  10.0.0.1    5.678 ms
 4  ${target}   12.451 ms
`;
  return { stdout: out, stderr: "", code: 0 };
});

reg("apt", ({ argv }) => {
  const sub = argv[0];
  if (sub === "update")
    return { stdout: "Hit:1 http://archive.ubuntu.com/ubuntu jammy InRelease\nReading package lists... Done\n", stderr: "", code: 0 };
  if (sub === "install") {
    const pkg = argv[1] ?? "<package>";
    return {
      stdout: `Reading package lists... Done\nBuilding dependency tree... Done\n${pkg} is already the newest version.\n`,
      stderr: "",
      code: 0,
    };
  }
  return { stdout: "", stderr: `apt: unknown subcommand: ${sub ?? "(none)"}\n`, code: 1 };
});

reg("md5sum", ({ argv, state }) => {
  if (argv.length === 0) return { stdout: "", stderr: "md5sum: missing operand\n", code: 1 };
  let out = "";
  for (const a of argv) {
    const path = state.fs.resolve(state.cwd, a);
    const c = state.fs.read(path);
    if (c === undefined) return { stdout: "", stderr: `md5sum: ${a}: No such file or directory\n`, code: 1 };
    out += `${md5sumStub(c)}  ${a}\n`;
  }
  return { stdout: out, stderr: "", code: 0 };
});

reg("sha256sum", ({ argv, state }) => {
  if (argv.length === 0) return { stdout: "", stderr: "sha256sum: missing operand\n", code: 1 };
  let out = "";
  for (const a of argv) {
    const path = state.fs.resolve(state.cwd, a);
    const c = state.fs.read(path);
    if (c === undefined) return { stdout: "", stderr: `sha256sum: ${a}: No such file or directory\n`, code: 1 };
    out += `${sha256sumStub(c)}  ${a}\n`;
  }
  return { stdout: out, stderr: "", code: 0 };
});

reg("help", () => ({
  stdout:
    "Built-in commands available:\n" +
    Object.keys(COMMANDS).sort().join("  ") +
    "\nUse `man <command>` for details (only some commands have man pages in this sim).\n",
  stderr: "",
  code: 0,
}));

// ---- Helpers ----

function suggestCommand(name: string): string | null {
  if (!name) return null;
  const candidates = Object.keys(COMMANDS);
  let best: string | null = null;
  let bestDist = Infinity;
  for (const c of candidates) {
    const d = lev(name, c);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return bestDist <= 2 ? best : null;
}

function lev(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]) + 1;
    }
  }
  return dp[a.length][b.length];
}

// Deterministic stand-ins (not real cryptographic hashes — for simulator only).
function md5sumStub(content: string): string {
  let h = 0xdeadbeef;
  for (let i = 0; i < content.length; i++) {
    h = Math.imul(h ^ content.charCodeAt(i), 0x01000193);
  }
  // expand to 32 hex chars
  return (
    (h >>> 0).toString(16).padStart(8, "0").repeat(4)
  ).slice(0, 32);
}

function sha256sumStub(content: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < content.length; i++) {
    h = Math.imul(h ^ content.charCodeAt(i), 0x01000193);
  }
  return ((h >>> 0).toString(16).padStart(8, "0").repeat(8)).slice(0, 64);
}

const MAN_PAGES: Record<string, string> = {
  ls: `LS(1)\nNAME\n  ls - list directory contents\nSYNOPSIS\n  ls [OPTION]... [FILE]...\nOPTIONS\n  -a   show hidden files\n  -l   long format\n  -h   human readable sizes (not supported in this sim)`,
  cd: `CD(1)\nNAME\n  cd - change the working directory\nSYNOPSIS\n  cd [DIR]`,
  cat: `CAT(1)\nNAME\n  cat - concatenate and print files\nSYNOPSIS\n  cat [FILE]...`,
  grep: `GREP(1)\nNAME\n  grep - print lines matching a pattern\nSYNOPSIS\n  grep [OPTIONS] PATTERN [FILE]...\nOPTIONS\n  -i   case insensitive\n  -v   invert match\n  -c   count matches\n  -E   extended regex`,
  chmod: `CHMOD(1)\nNAME\n  chmod - change file mode bits\nSYNOPSIS\n  chmod MODE FILE\n  chmod 755 file\n  chmod u+x file`,
  find: `FIND(1)\nNAME\n  find - search for files in a directory hierarchy\nSYNOPSIS\n  find [PATH] [-name PATTERN] [-type f|d]`,
  ps: "PS(1)\nReport a snapshot of the current processes.",
  pwd: "PWD(1)\nPrint the working directory.",
  echo: "ECHO(1)\nDisplay a line of text.",
};
