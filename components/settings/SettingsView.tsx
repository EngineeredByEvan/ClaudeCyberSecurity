"use client";

import { useRef, useState } from "react";
import { useProgress } from "@/lib/progress";
import { Download, Upload, AlertTriangle, KeyRound, Trash2 } from "lucide-react";

export function SettingsView() {
  const apiKey = useProgress((s) => s.apiKey);
  const tutorEnabled = useProgress((s) => s.tutorEnabled);
  const setApiKey = useProgress((s) => s.setApiKey);
  const setTutorEnabled = useProgress((s) => s.setTutorEnabled);
  const exportJSON = useProgress((s) => s.exportJSON);
  const importJSON = useProgress((s) => s.importJSON);
  const reset = useProgress((s) => s.reset);

  const [keyDraft, setKeyDraft] = useState(apiKey ?? "");
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const onExport = () => {
    const json = exportJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cyberpath-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImportFile = async (file: File) => {
    const text = await file.text();
    const ok = importJSON(text);
    setImportMsg(ok ? "Progress imported." : "Invalid file.");
  };

  return (
    <div className="mx-auto max-w-[800px] px-4 py-8 lg:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-ink-muted">
          Local-only configuration. Nothing leaves your browser unless you enable the AI Tutor.
        </p>
      </header>

      <section className="rounded-lg border border-border bg-bg-surface p-5 mb-5">
        <h2 className="text-sm uppercase tracking-ops text-cyber-green mb-3 flex items-center gap-2">
          <KeyRound className="h-3.5 w-3.5" /> AI Tutor
        </h2>
        <div className="space-y-3 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={tutorEnabled}
              onChange={(e) => setTutorEnabled(e.target.checked)}
              className="accent-cyber-green"
            />
            <span>Enable AI Tutor on lessons</span>
          </label>
          <div>
            <label className="block text-xs uppercase tracking-ops text-ink-muted mb-1">
              Anthropic API Key
            </label>
            <input
              type="password"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              onBlur={() => setApiKey(keyDraft.trim() || undefined)}
              placeholder="sk-ant-…"
              className="w-full rounded border border-border bg-bg-base px-3 py-1.5 text-sm font-mono text-ink"
            />
            <p className="text-xs text-ink-muted mt-1">
              Stored in localStorage. Used only when you ask the tutor a question. Requests are
              proxied through this app to the Anthropic API.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-bg-surface p-5 mb-5">
        <h2 className="text-sm uppercase tracking-ops text-cyber-green mb-3">Progress</h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onExport}
            className="flex items-center gap-2 rounded border border-cyber-blue/40 bg-cyber-blue/10 px-3 py-1.5 text-sm text-cyber-blue hover:bg-cyber-blue/20"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 rounded border border-border bg-bg-elevated px-3 py-1.5 text-sm text-ink hover:bg-bg-base"
          >
            <Upload className="h-3.5 w-3.5" /> Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportFile(f);
            }}
          />
          <button
            onClick={() => {
              if (confirm("Reset all progress? This cannot be undone.")) reset();
            }}
            className="flex items-center gap-2 rounded border border-cyber-red/40 bg-cyber-red/10 px-3 py-1.5 text-sm text-cyber-red hover:bg-cyber-red/20"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset progress
          </button>
        </div>
        {importMsg && <p className="mt-2 text-xs text-ink-muted">{importMsg}</p>}
      </section>

      <section className="rounded-lg border border-cyber-amber/30 bg-cyber-amber/5 p-5 text-sm text-ink-muted">
        <div className="flex items-center gap-2 text-cyber-amber mb-2 uppercase tracking-ops text-xs">
          <AlertTriangle className="h-3.5 w-3.5" /> Personal-use notice
        </div>
        <p>
          CyberPath is built for one user (you). No accounts, no telemetry, no analytics. All
          progress lives in <code className="text-cyber-blue">localStorage</code> on this
          browser.
        </p>
      </section>
    </div>
  );
}
