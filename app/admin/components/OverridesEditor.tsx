"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  initialJson: string;
}

export function OverridesEditor({ initialJson }: Props) {
  const router = useRouter();
  const [value, setValue] = useState(initialJson);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dirty = value !== initialJson;

  async function onSave() {
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      JSON.parse(value);
    } catch (e) {
      setError(`Invalid JSON: ${e instanceof Error ? e.message : "parse error"}`);
      setBusy(false);
      return;
    }
    try {
      const res = await fetch("/api/admin/overrides", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: value,
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error ?? "Save failed");
      setMessage("Saved. Run a sync to apply.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        spellCheck={false}
        className="h-64 w-full rounded-md border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
      />
      <div className="flex items-center gap-3">
        <button
          onClick={onSave}
          disabled={busy || !dirty}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save overrides"}
        </button>
        <button
          onClick={() => setValue(initialJson)}
          disabled={busy || !dirty}
          className="text-sm text-slate-500 hover:underline disabled:opacity-50"
        >
          Revert
        </button>
        {message && <span className="text-sm text-emerald-700">{message}</span>}
        {error && <span className="text-sm text-red-700">{error}</span>}
      </div>
    </div>
  );
}
