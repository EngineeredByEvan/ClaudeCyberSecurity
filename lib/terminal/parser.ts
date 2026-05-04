/**
 * Tokenize and parse a single shell command line into a structure
 * usable by the simulated shell.
 *
 * Supported:
 *   - words with single and double quoted strings (basic escape)
 *   - pipes ( | )
 *   - redirections ( > >> < )
 *   - command separators ( ; , && )
 *   - environment variable expansion ($NAME, $HOME)
 *   - tilde expansion ( ~ -> /home/operator )
 *
 * Not supported (intentionally): subshells, backticks, command
 * substitution, complex globbing beyond `*`.
 */

export interface ParsedCommand {
  argv: string[];
  /** redirections relative to this command */
  redirs: Redirection[];
}

export interface Redirection {
  kind: ">" | ">>" | "<";
  target: string;
}

export interface ParsedPipeline {
  commands: ParsedCommand[];
}

export interface ParsedLine {
  /** sequence of pipelines separated by ; or && */
  pipelines: { pipeline: ParsedPipeline; sep: ";" | "&&" }[];
}

export class ParseError extends Error {}

export function parseLine(input: string, env: Record<string, string>): ParsedLine {
  const tokens = tokenize(input, env);
  if (tokens.length === 0) return { pipelines: [] };

  const out: ParsedLine = { pipelines: [] };
  let cmds: ParsedCommand[] = [];
  let cur: ParsedCommand = { argv: [], redirs: [] };

  let i = 0;
  let lastSep: ";" | "&&" = ";";
  while (i < tokens.length) {
    const t = tokens[i];
    if (t.type === "word") {
      cur.argv.push(t.value);
    } else if (t.type === "redir") {
      const next = tokens[i + 1];
      if (!next || next.type !== "word") throw new ParseError("syntax error near redirection");
      cur.redirs.push({ kind: t.value as Redirection["kind"], target: next.value });
      i++;
    } else if (t.type === "pipe") {
      if (cur.argv.length === 0) throw new ParseError("syntax error near `|`");
      cmds.push(cur);
      cur = { argv: [], redirs: [] };
    } else if (t.type === "sep") {
      if (cur.argv.length > 0) cmds.push(cur);
      if (cmds.length > 0) {
        out.pipelines.push({ pipeline: { commands: cmds }, sep: lastSep });
      }
      lastSep = t.value as ";" | "&&";
      cmds = [];
      cur = { argv: [], redirs: [] };
    }
    i++;
  }
  if (cur.argv.length > 0) cmds.push(cur);
  if (cmds.length > 0) {
    out.pipelines.push({ pipeline: { commands: cmds }, sep: lastSep });
  }
  return out;
}

interface Token {
  type: "word" | "pipe" | "redir" | "sep";
  value: string;
}

function tokenize(input: string, env: Record<string, string>): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = input.length;
  while (i < len) {
    const c = input[i];
    if (c === " " || c === "\t") {
      i++;
      continue;
    }
    if (c === "|") {
      tokens.push({ type: "pipe", value: "|" });
      i++;
      continue;
    }
    if (c === ";") {
      tokens.push({ type: "sep", value: ";" });
      i++;
      continue;
    }
    if (c === "&" && input[i + 1] === "&") {
      tokens.push({ type: "sep", value: "&&" });
      i += 2;
      continue;
    }
    if (c === ">" && input[i + 1] === ">") {
      tokens.push({ type: "redir", value: ">>" });
      i += 2;
      continue;
    }
    if (c === ">") {
      tokens.push({ type: "redir", value: ">" });
      i++;
      continue;
    }
    if (c === "<") {
      tokens.push({ type: "redir", value: "<" });
      i++;
      continue;
    }
    // word — collect until whitespace or special char, honoring quotes
    let buf = "";
    while (i < len) {
      const cc = input[i];
      if (cc === " " || cc === "\t" || cc === "|" || cc === ";" || cc === ">" || cc === "<") break;
      if (cc === "&" && input[i + 1] === "&") break;
      if (cc === '"') {
        i++;
        while (i < len && input[i] !== '"') {
          if (input[i] === "\\" && i + 1 < len) {
            buf += input[i + 1];
            i += 2;
            continue;
          }
          buf += input[i];
          i++;
        }
        if (i < len) i++; // closing "
        continue;
      }
      if (cc === "'") {
        i++;
        while (i < len && input[i] !== "'") {
          buf += input[i];
          i++;
        }
        if (i < len) i++;
        continue;
      }
      if (cc === "\\" && i + 1 < len) {
        buf += input[i + 1];
        i += 2;
        continue;
      }
      buf += cc;
      i++;
    }
    // expand variables and tilde
    buf = expandVars(buf, env);
    if (buf.startsWith("~")) {
      const home = env.HOME ?? "/home/operator";
      buf = home + buf.slice(1);
    }
    tokens.push({ type: "word", value: buf });
  }
  return tokens;
}

function expandVars(s: string, env: Record<string, string>): string {
  return s.replace(/\$([A-Za-z_][A-Za-z0-9_]*)|\$\{([^}]+)\}/g, (_, a, b) => {
    const name = a ?? b;
    return env[name] ?? "";
  });
}

/** Split argv into flags and positional args, supporting `-abc` clusters. */
export function splitFlags(argv: string[]): { flags: Set<string>; positional: string[]; longFlags: Map<string, string | true> } {
  const flags = new Set<string>();
  const longFlags = new Map<string, string | true>();
  const positional: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq !== -1) {
        longFlags.set(a.slice(2, eq), a.slice(eq + 1));
      } else {
        longFlags.set(a.slice(2), true);
      }
    } else if (a.startsWith("-") && a.length > 1 && !/^-\d/.test(a)) {
      for (const ch of a.slice(1)) flags.add(ch);
    } else {
      positional.push(a);
    }
  }
  return { flags, positional, longFlags };
}
