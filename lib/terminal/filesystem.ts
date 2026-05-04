import type { FSEntry } from "@/lib/types";

/** In-memory virtual filesystem */
export class VFS {
  private entries: Map<string, FSEntry>;

  constructor(seed: Record<string, FSEntry>) {
    this.entries = new Map();
    // Always have root
    this.entries.set("/", { type: "dir", mode: 0o755, owner: "root" });
    for (const [path, entry] of Object.entries(seed)) {
      this.ensureParents(path);
      this.entries.set(this.normalize(path), { ...entry });
    }
  }

  /** Resolve a relative or absolute path against cwd to absolute */
  resolve(cwd: string, path: string): string {
    if (!path) return cwd;
    if (path.startsWith("~")) path = "/home/operator" + path.slice(1);
    let segs: string[];
    if (path.startsWith("/")) {
      segs = path.split("/").filter(Boolean);
    } else {
      segs = (cwd + "/" + path).split("/").filter(Boolean);
    }
    const result: string[] = [];
    for (const s of segs) {
      if (s === "." || s === "") continue;
      if (s === "..") {
        result.pop();
        continue;
      }
      result.push(s);
    }
    return "/" + result.join("/");
  }

  normalize(path: string): string {
    if (path === "/") return "/";
    return path.replace(/\/+$/, "");
  }

  exists(path: string): boolean {
    return this.entries.has(this.normalize(path));
  }

  get(path: string): FSEntry | undefined {
    return this.entries.get(this.normalize(path));
  }

  isDir(path: string): boolean {
    const e = this.get(path);
    return !!e && e.type === "dir";
  }

  isFile(path: string): boolean {
    const e = this.get(path);
    return !!e && e.type === "file";
  }

  /** List children directly under path (does not include "." or "..") */
  list(path: string): string[] {
    const norm = this.normalize(path);
    const prefix = norm === "/" ? "/" : norm + "/";
    const children = new Set<string>();
    for (const key of this.entries.keys()) {
      if (key === norm) continue;
      if (!key.startsWith(prefix)) continue;
      const rest = key.slice(prefix.length);
      const first = rest.split("/")[0];
      if (first) children.add(first);
    }
    return Array.from(children).sort();
  }

  read(path: string): string | undefined {
    const e = this.get(path);
    return e?.type === "file" ? e.content ?? "" : undefined;
  }

  write(path: string, content: string, mode?: number) {
    this.ensureParents(path);
    const norm = this.normalize(path);
    const existing = this.entries.get(norm);
    this.entries.set(norm, {
      type: "file",
      content,
      mode: mode ?? existing?.mode ?? 0o644,
      owner: existing?.owner ?? "operator",
    });
  }

  mkdir(path: string, mode = 0o755) {
    const norm = this.normalize(path);
    if (this.entries.has(norm)) return;
    this.ensureParents(path);
    this.entries.set(norm, { type: "dir", mode, owner: "operator" });
  }

  rm(path: string, recursive = false): boolean {
    const norm = this.normalize(path);
    const e = this.entries.get(norm);
    if (!e) return false;
    if (e.type === "dir") {
      if (!recursive) return false;
      const prefix = norm === "/" ? "/" : norm + "/";
      for (const key of Array.from(this.entries.keys())) {
        if (key === norm || key.startsWith(prefix)) this.entries.delete(key);
      }
      return true;
    }
    this.entries.delete(norm);
    return true;
  }

  move(src: string, dst: string): boolean {
    const sn = this.normalize(src);
    const e = this.entries.get(sn);
    if (!e) return false;
    let dn = this.normalize(dst);
    // If destination is an existing directory, move into it
    const de = this.entries.get(dn);
    if (de?.type === "dir") {
      const base = sn.split("/").pop()!;
      dn = (dn === "/" ? "" : dn) + "/" + base;
    }
    this.ensureParents(dn);
    if (e.type === "dir") {
      const prefix = sn === "/" ? "/" : sn + "/";
      const newPrefix = dn === "/" ? "/" : dn + "/";
      for (const key of Array.from(this.entries.keys())) {
        if (key === sn) {
          this.entries.set(dn, e);
          this.entries.delete(sn);
        } else if (key.startsWith(prefix)) {
          const newKey = newPrefix + key.slice(prefix.length);
          this.entries.set(newKey, this.entries.get(key)!);
          this.entries.delete(key);
        }
      }
    } else {
      this.entries.set(dn, e);
      this.entries.delete(sn);
    }
    return true;
  }

  copy(src: string, dst: string): boolean {
    const sn = this.normalize(src);
    const e = this.entries.get(sn);
    if (!e) return false;
    let dn = this.normalize(dst);
    const de = this.entries.get(dn);
    if (de?.type === "dir") {
      const base = sn.split("/").pop()!;
      dn = (dn === "/" ? "" : dn) + "/" + base;
    }
    this.ensureParents(dn);
    if (e.type === "dir") {
      const prefix = sn === "/" ? "/" : sn + "/";
      const newPrefix = dn === "/" ? "/" : dn + "/";
      this.entries.set(dn, { ...e });
      for (const key of Array.from(this.entries.keys())) {
        if (key.startsWith(prefix)) {
          const newKey = newPrefix + key.slice(prefix.length);
          this.entries.set(newKey, { ...this.entries.get(key)! });
        }
      }
    } else {
      this.entries.set(dn, { ...e });
    }
    return true;
  }

  chmod(path: string, mode: number): boolean {
    const e = this.get(path);
    if (!e) return false;
    e.mode = mode;
    return true;
  }

  chown(path: string, owner: string): boolean {
    const e = this.get(path);
    if (!e) return false;
    e.owner = owner;
    return true;
  }

  /** Snapshot for serialization / inspection */
  snapshot(): Record<string, FSEntry> {
    const obj: Record<string, FSEntry> = {};
    for (const [k, v] of this.entries) obj[k] = v;
    return obj;
  }

  private ensureParents(path: string) {
    const parts = this.normalize(path).split("/").filter(Boolean);
    parts.pop(); // drop file/dir name
    let cur = "";
    for (const part of parts) {
      cur += "/" + part;
      if (!this.entries.has(cur)) {
        this.entries.set(cur, { type: "dir", mode: 0o755, owner: "operator" });
      }
    }
  }
}
