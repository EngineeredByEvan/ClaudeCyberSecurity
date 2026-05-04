/**
 * Toy SPL-flavored query engine for the SOC Analyst path.
 *
 * Supported pipeline pieces:
 *   search FIELD=VALUE [AND ...]
 *   where FIELD>NUM
 *   stats count [by FIELD[,FIELD]]
 *   stats values(FIELD) by FIELD
 *   table FIELD[,FIELD,...]
 *   sort [-]FIELD
 *   head N | top N FIELD
 *   rename A as B
 *   eval B = A   (limited)
 *
 * Datasets are arrays of plain objects.
 */

export type Row = Record<string, string | number>;
export type Dataset = Row[];

const datasets: Record<string, Dataset> = {};

export function getDataset(name: string): Dataset {
  if (!datasets[name]) {
    if (name === "auth_logs") datasets[name] = buildAuthLogs();
    else if (name === "web_access") datasets[name] = buildWebAccess();
    else if (name === "edr_alerts") datasets[name] = buildEdrAlerts();
    else throw new Error(`unknown dataset: ${name}`);
  }
  return datasets[name];
}

export function runSPL(input: string, ds: Dataset): Row[] {
  const stages = input.split("|").map((s) => s.trim()).filter(Boolean);
  if (stages.length === 0) return ds.slice(0, 100);
  let rows: Row[] = ds.slice();
  for (const stage of stages) {
    rows = applyStage(stage, rows);
  }
  return rows;
}

function applyStage(stage: string, rows: Row[]): Row[] {
  const lc = stage.toLowerCase();
  if (lc.startsWith("search ")) return applySearch(stage.slice(7), rows);
  if (lc === "search" || /^search\s*$/.test(lc)) return rows;
  if (lc.startsWith("where ")) return applyWhere(stage.slice(6), rows);
  if (lc.startsWith("stats ")) return applyStats(stage.slice(6), rows);
  if (lc.startsWith("table ")) return applyTable(stage.slice(6), rows);
  if (lc.startsWith("sort ")) return applySort(stage.slice(5), rows);
  if (lc.startsWith("head ")) return rows.slice(0, parseInt(stage.slice(5).trim()) || 10);
  if (lc.startsWith("top ")) return applyTop(stage.slice(4), rows);
  if (lc.startsWith("rename ")) return applyRename(stage.slice(7), rows);
  if (lc.startsWith("dedup ")) return applyDedup(stage.slice(6), rows);
  // bare "search" terms (free text) — match key=val tokens
  return applySearch(stage, rows);
}

function applySearch(spec: string, rows: Row[]): Row[] {
  // tokenize key=value pairs and free terms
  const tokens = tokenizeKV(spec);
  return rows.filter((r) =>
    tokens.every((t) => {
      if (t.kind === "kv") {
        const v = r[t.key];
        if (v === undefined) return false;
        return matchValue(String(v), t.val);
      }
      // free text: match any field
      return Object.values(r).some((v) => String(v).toLowerCase().includes(t.text.toLowerCase()));
    }),
  );
}

function applyWhere(spec: string, rows: Row[]): Row[] {
  const m = /^(\w+)\s*(>=|<=|>|<|=|!=)\s*("([^"]*)"|(\S+))$/.exec(spec.trim());
  if (!m) return rows;
  const [, field, op, , quoted, bare] = m;
  const target = quoted ?? bare;
  return rows.filter((r) => {
    const v = r[field];
    if (v === undefined) return false;
    if (op === "=" || op === "==") return String(v) === target;
    if (op === "!=") return String(v) !== target;
    const a = Number(v);
    const b = Number(target);
    if (op === ">") return a > b;
    if (op === "<") return a < b;
    if (op === ">=") return a >= b;
    if (op === "<=") return a <= b;
    return false;
  });
}

function applyStats(spec: string, rows: Row[]): Row[] {
  const byMatch = /\bby\s+(.+)$/i.exec(spec);
  const byFields = byMatch ? byMatch[1].split(/[, ]+/).filter(Boolean) : [];
  const aggSpec = byMatch ? spec.slice(0, byMatch.index).trim() : spec.trim();
  // support "count" or "count as N" or "values(field)"
  const aggs: { name: string; field?: string; alias: string }[] = [];
  for (const part of aggSpec.split(/\s+/).filter(Boolean)) {
    if (part.toLowerCase() === "count") aggs.push({ name: "count", alias: "count" });
    else if (/^values\((\w+)\)$/i.test(part)) {
      const f = /^values\((\w+)\)$/i.exec(part)![1];
      aggs.push({ name: "values", field: f, alias: `values(${f})` });
    } else if (/^count\((\w+)\)$/i.test(part)) {
      aggs.push({ name: "count", alias: part });
    }
  }
  if (aggs.length === 0) aggs.push({ name: "count", alias: "count" });
  const groups = new Map<string, Row[]>();
  for (const r of rows) {
    const key = byFields.map((f) => String(r[f] ?? "")).join("\x00");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  const result: Row[] = [];
  for (const [key, group] of groups) {
    const row: Row = {};
    if (byFields.length > 0) {
      const parts = key.split("\x00");
      byFields.forEach((f, i) => (row[f] = parts[i]));
    }
    for (const a of aggs) {
      if (a.name === "count") row[a.alias] = group.length;
      if (a.name === "values" && a.field) {
        const set = new Set<string>();
        for (const g of group) set.add(String(g[a.field]));
        row[a.alias] = Array.from(set).join(",");
      }
    }
    result.push(row);
  }
  return result;
}

function applyTable(spec: string, rows: Row[]): Row[] {
  const fields = spec.split(/[, ]+/).filter(Boolean);
  return rows.map((r) => {
    const out: Row = {};
    for (const f of fields) out[f] = r[f] ?? "";
    return out;
  });
}

function applySort(spec: string, rows: Row[]): Row[] {
  const desc = spec.trim().startsWith("-");
  const field = spec.trim().replace(/^-/, "");
  return [...rows].sort((a, b) => {
    const av = a[field];
    const bv = b[field];
    const an = Number(av);
    const bn = Number(bv);
    let cmp = 0;
    if (!Number.isNaN(an) && !Number.isNaN(bn)) cmp = an - bn;
    else cmp = String(av).localeCompare(String(bv));
    return desc ? -cmp : cmp;
  });
}

function applyTop(spec: string, rows: Row[]): Row[] {
  const parts = spec.trim().split(/\s+/);
  const n = Number(parts[0]);
  const field = parts[1];
  if (!field) return rows.slice(0, n || 10);
  const counts = new Map<string, number>();
  for (const r of rows) {
    const v = String(r[field] ?? "");
    counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, n || 10)
    .map(([v, c]) => ({ [field]: v, count: c } as Row));
}

function applyRename(spec: string, rows: Row[]): Row[] {
  const m = /^(\w+)\s+as\s+(\w+)$/i.exec(spec.trim());
  if (!m) return rows;
  const [, src, dst] = m;
  return rows.map((r) => {
    const out = { ...r };
    if (src in out) {
      out[dst] = out[src];
      delete out[src];
    }
    return out;
  });
}

function applyDedup(spec: string, rows: Row[]): Row[] {
  const fields = spec.split(/[, ]+/).filter(Boolean);
  const seen = new Set<string>();
  const out: Row[] = [];
  for (const r of rows) {
    const key = fields.map((f) => String(r[f] ?? "")).join("\x00");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
  }
  return out;
}

function tokenizeKV(s: string): ({ kind: "kv"; key: string; val: string } | { kind: "text"; text: string })[] {
  const tokens: ({ kind: "kv"; key: string; val: string } | { kind: "text"; text: string })[] = [];
  let i = 0;
  while (i < s.length) {
    while (i < s.length && /\s/.test(s[i])) i++;
    if (i >= s.length) break;
    // collect until whitespace, honor quotes
    let buf = "";
    if (s[i] === '"') {
      i++;
      while (i < s.length && s[i] !== '"') {
        buf += s[i];
        i++;
      }
      i++;
      tokens.push({ kind: "text", text: buf });
      continue;
    }
    while (i < s.length && !/\s/.test(s[i])) {
      buf += s[i];
      i++;
    }
    const eq = buf.indexOf("=");
    if (eq > 0 && eq < buf.length - 1) {
      const key = buf.slice(0, eq);
      let val = buf.slice(eq + 1);
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      if (key.toUpperCase() === "AND") continue;
      tokens.push({ kind: "kv", key, val });
    } else if (buf.toUpperCase() !== "AND") {
      tokens.push({ kind: "text", text: buf });
    }
  }
  return tokens;
}

function matchValue(actual: string, pattern: string): boolean {
  if (pattern.includes("*")) {
    const re = new RegExp("^" + pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$", "i");
    return re.test(actual);
  }
  return actual.toLowerCase() === pattern.toLowerCase();
}

// ---- Synthetic datasets ----

function buildAuthLogs(): Dataset {
  const users = ["operator", "admin", "guest", "root", "scott", "alice", "carol"];
  const ips = ["10.10.0.5", "10.10.0.6", "10.10.0.42", "192.168.1.55", "203.0.113.7", "198.51.100.42"];
  const rows: Dataset = [];
  let t = Date.now() - 60 * 60 * 1000;
  for (let i = 0; i < 220; i++) {
    t += 5_000 + Math.floor(Math.random() * 60_000);
    const ip = pick(ips);
    const user = pick(users);
    const hostile = ip === "203.0.113.7" || ip === "198.51.100.42";
    const action = hostile ? (Math.random() < 0.92 ? "failure" : "success") : Math.random() < 0.15 ? "failure" : "success";
    rows.push({
      _time: new Date(t).toISOString(),
      host: "auth-01",
      source: "/var/log/auth.log",
      sourcetype: "linux_secure",
      user,
      src_ip: ip,
      action,
      app: "sshd",
    });
  }
  return rows;
}

function buildWebAccess(): Dataset {
  const ips = ["10.10.0.5", "10.10.0.42", "203.0.113.99", "198.51.100.7", "172.16.0.5"];
  const paths = ["/", "/login", "/api/users", "/admin", "/api/orders", "/checkout", "/static/app.js"];
  const ua = "Mozilla/5.0";
  const rows: Dataset = [];
  let t = Date.now() - 60 * 60 * 1000;
  for (let i = 0; i < 280; i++) {
    t += 1_000 + Math.floor(Math.random() * 30_000);
    const ip = pick(ips);
    const path = pick(paths);
    let status = 200;
    if (path === "/admin" && ip === "203.0.113.99") status = pick([401, 401, 403, 200]) as number;
    else status = pick([200, 200, 200, 304, 404, 500]) as number;
    rows.push({
      _time: new Date(t).toISOString(),
      sourcetype: "access_combined",
      src_ip: ip,
      method: pick(["GET", "GET", "POST"]) as string,
      uri: path,
      status,
      bytes: Math.floor(Math.random() * 4000),
      ua,
    });
  }
  return rows;
}

function buildEdrAlerts(): Dataset {
  const hosts = ["WS-001", "WS-002", "WS-003", "SRV-DC", "SRV-WEB"];
  const procs = [
    "powershell.exe",
    "cmd.exe",
    "rundll32.exe",
    "wmic.exe",
    "net.exe",
    "mshta.exe",
    "regsvr32.exe",
    "winword.exe",
  ];
  const rows: Dataset = [];
  let t = Date.now() - 24 * 60 * 60 * 1000;
  for (let i = 0; i < 90; i++) {
    t += 20_000 + Math.floor(Math.random() * 600_000);
    const host = pick(hosts);
    const process = pick(procs);
    const cmdline =
      process === "powershell.exe"
        ? pick([
            "powershell.exe -nop -w hidden -enc SQBFAFgA",
            "powershell.exe -ExecutionPolicy Bypass -File backup.ps1",
            "powershell.exe Get-Process",
          ])
        : process === "rundll32.exe"
          ? "rundll32.exe javascript:\\..\\mshtml,RunHTMLApplication"
          : "C:\\Windows\\System32\\" + process;
    const severity = cmdline.includes("hidden -enc") || cmdline.includes("javascript:")
      ? "high"
      : pick(["low", "medium", "low"]) as string;
    rows.push({
      _time: new Date(t).toISOString(),
      sourcetype: "edr:alert",
      host,
      user: pick(["operator", "alice", "bob", "SYSTEM"]) as string,
      process,
      parent: pick(["explorer.exe", "winword.exe", "cmd.exe"]) as string,
      cmdline,
      severity,
      technique: pick(["T1059.001", "T1218", "T1218.011", "T1059.003"]) as string,
    });
  }
  return rows;
}

function pick<T>(a: T[]): T {
  return a[Math.floor(Math.random() * a.length)];
}
