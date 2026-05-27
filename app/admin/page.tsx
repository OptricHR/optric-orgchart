import { promises as fs } from "node:fs";
import path from "node:path";
import Link from "next/link";
import { readSyncLog } from "@/lib/syncLog";
import { RunSyncButton } from "./components/RunSyncButton";
import { CsvUploader } from "./components/CsvUploader";
import { OverridesEditor } from "./components/OverridesEditor";

export const dynamic = "force-dynamic";

async function readOverridesJson() {
  const file = path.join(process.cwd(), "data", "overrides.json");
  return await fs.readFile(file, "utf8");
}

async function readTellenniumMeta() {
  const file = path.join(process.cwd(), "data", "tellennium-latest.csv");
  try {
    const stat = await fs.stat(file);
    return { exists: true, mtime: stat.mtime.toISOString(), bytes: stat.size };
  } catch {
    return { exists: false } as const;
  }
}

export default async function AdminPage() {
  const [log, overridesJson, tellenniumMeta] = await Promise.all([
    readSyncLog(),
    readOverridesJson(),
    readTellenniumMeta(),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Admin</h1>
          <p className="text-sm text-slate-500">
            Manual sync, Tellennium upload, and overrides editor.
          </p>
        </div>
        <Link href="/" className="text-sm text-sky-600 hover:underline">
          ← Back to chart
        </Link>
      </header>

      <section className="mb-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Sync
        </h2>
        <RunSyncButton />
        <div className="mt-5">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Last {log.length} runs
          </h3>
          {log.length === 0 ? (
            <p className="text-sm text-slate-500">No sync runs yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-2 pr-3 font-medium">Started</th>
                    <th className="py-2 pr-3 font-medium">Source</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 pr-3 font-medium">Duration</th>
                    <th className="py-2 pr-3 font-medium">Count</th>
                    <th className="py-2 pr-3 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {log.map((entry) => (
                    <tr key={entry.startedAt} className="border-b border-slate-100">
                      <td className="py-2 pr-3 text-slate-700">
                        {new Date(entry.startedAt).toLocaleString()}
                      </td>
                      <td className="py-2 pr-3 text-slate-600">{entry.source}</td>
                      <td className="py-2 pr-3">
                        <span
                          className={
                            entry.status === "success"
                              ? "rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-700"
                              : "rounded bg-red-100 px-1.5 py-0.5 text-red-700"
                          }
                        >
                          {entry.status}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-slate-600">
                        {entry.durationMs}ms
                      </td>
                      <td className="py-2 pr-3 text-slate-700">
                        {entry.count ?? "—"}
                      </td>
                      <td className="py-2 pr-3 text-slate-600">
                        {entry.error
                          ? entry.error
                          : entry.byEntity
                            ? Object.entries(entry.byEntity)
                                .map(([k, v]) => `${k}:${v}`)
                                .join(" · ")
                            : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section className="mb-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Tellennium CSV
        </h2>
        <p className="mb-3 text-xs text-slate-500">
          Upload the weekly Tellennium export. Saves to{" "}
          <code className="rounded bg-slate-100 px-1">data/tellennium-latest.csv</code>{" "}
          and is merged on the next sync. Tellennium is sunsetting January 1
          when it migrates into Rippling.
        </p>
        {tellenniumMeta.exists ? (
          <p className="mb-3 text-xs text-emerald-700">
            Current file: {tellenniumMeta.bytes} bytes, uploaded{" "}
            {new Date(tellenniumMeta.mtime).toLocaleString()}
          </p>
        ) : (
          <p className="mb-3 text-xs text-slate-500">
            No CSV uploaded yet — sync will fall back to an empty Tellennium dataset
            (or the mock when USE_MOCKS=1).
          </p>
        )}
        <CsvUploader />
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Overrides
        </h2>
        <p className="mb-3 text-xs text-slate-500">
          Edits to{" "}
          <code className="rounded bg-slate-100 px-1">data/overrides.json</code>.
          Schema: managerOverrides, titleOverrides, additions, exclusions.
        </p>
        <OverridesEditor initialJson={overridesJson} />
      </section>
    </div>
  );
}
