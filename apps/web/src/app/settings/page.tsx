"use client";

import { useEffect, useState } from "react";
import { useStudyContext } from "@/components/StudyContext";

interface SettingsData {
  preferences: { theme: string; defaultExplanationMode: string };
  moodle: {
    configured: boolean;
    baseUrl: string | null;
    tokenConfigured: boolean;
    timezone: string;
    error: string | null;
  };
  ai: {
    configured: boolean;
    provider: string;
    model: string | null;
    baseUrl: string | null;
    hasApiKey: boolean;
    isLocal: boolean;
  };
  storage: { dbPath: string };
}

export default function SettingsPage() {
  const { theme, toggleTheme, notify } = useStudyContext();
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [testResult, setTestResult] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings").then((r) => r.json()).then(setSettings);
  }, []);

  const testMoodle = async () => {
    setTestResult("Testing Moodle connection...");
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "test_moodle" }),
    });
    const d = await res.json();
    if (d.ok) {
      setTestResult(
        `Connected: ${d.sitename} (Moodle ${d.release ?? "?"}) · User: ${d.fullname} · ${d.exposedFunctions} functions exposed`
      );
      notify("Moodle connection verified.", "success");
    } else {
      setTestResult(`Failed: ${d.error}`);
      notify("Moodle connection failed.", "error");
    }
  };

  const downloadBackup = async () => {
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "export_backup" }),
    });
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `moodle-study-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!settings) return <div className="text-xs text-[var(--text-muted)]">Loading settings...</div>;

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Settings & Privacy</h1>
        <p className="text-xs text-[var(--text-muted)]">
          Server-side credentials, local SQLite storage, and data transmission transparency
        </p>
      </div>

      {/* Moodle Connection */}
      <section className="surface rounded p-4 space-y-2 text-xs">
        <h2 className="text-sm font-semibold">Moodle LMS Connection (Server-Side Only)</h2>
        <div>
          Status:{" "}
          <span className="font-semibold">
            {settings.moodle.configured ? "Configured" : "Not Configured"}
          </span>
        </div>
        <div>Base URL: {settings.moodle.baseUrl ?? "—"}</div>
        <div>Token: {settings.moodle.tokenConfigured ? "Configured in .env (hidden)" : "Missing"}</div>
        <div>Timezone: {settings.moodle.timezone}</div>
        <button
          type="button"
          onClick={testMoodle}
          className="px-3 py-1.5 rounded bg-[var(--accent)] text-white font-medium mt-1"
        >
          Test Moodle Connection
        </button>
        {testResult && <div className="subtle-surface rounded p-2.5 mt-2">{testResult}</div>}
      </section>

      {/* AI Provider & Privacy */}
      <section className="surface rounded p-4 space-y-2 text-xs">
        <h2 className="text-sm font-semibold">AI Provider & Data Transmission</h2>
        <div>
          Provider: <span className="font-mono">{settings.ai.provider}</span> · Model:{" "}
          <span className="font-mono">{settings.ai.model ?? "none"}</span>
        </div>
        <p className="text-[var(--text-secondary)]">
          {settings.ai.configured
            ? settings.ai.isLocal
              ? "Local model endpoint configured: tutor prompts stay on your local machine."
              : "Remote AI API configured: only the active question and selected Moodle source excerpts are sent to the AI provider. Your Moodle token and full account are never transmitted."
            : "No AI provider configured (AI_PROVIDER=none). All Moodle browsing, document reading, notes, flashcards, math verification, and analytics run 100% locally."}
        </p>
      </section>

      {/* Local Storage & Backup */}
      <section className="surface rounded p-4 space-y-2 text-xs">
        <h2 className="text-sm font-semibold">Local SQLite Storage & Theme</h2>
        <div className="font-mono text-[11px] text-[var(--text-muted)]">
          DB Path: {settings.storage.dbPath}
        </div>
        <div className="flex gap-2 pt-1">
          <button type="button" onClick={downloadBackup} className="px-3 py-1.5 rounded surface">
            Export Local Backup (JSON)
          </button>
          <button type="button" onClick={toggleTheme} className="px-3 py-1.5 rounded surface">
            Switch to {theme === "light" ? "Dark" : "Light"} Theme
          </button>
        </div>
      </section>
    </div>
  );
}
