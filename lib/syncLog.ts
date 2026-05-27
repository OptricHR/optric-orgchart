import { promises as fs } from "node:fs";
import path from "node:path";

const LOG_PATH = path.join(process.cwd(), "data", "sync-log.json");
const MAX_ENTRIES = 10;

export type SyncSource = "manual" | "cron";

export interface SyncLogEntry {
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  source: SyncSource;
  status: "success" | "error";
  count?: number;
  byEntity?: Record<string, number>;
  error?: string;
}

export async function readSyncLog(): Promise<SyncLogEntry[]> {
  try {
    const raw = await fs.readFile(LOG_PATH, "utf8");
    return JSON.parse(raw) as SyncLogEntry[];
  } catch {
    return [];
  }
}

export async function appendSyncLog(entry: SyncLogEntry): Promise<void> {
  const existing = await readSyncLog();
  const next = [entry, ...existing].slice(0, MAX_ENTRIES);
  await fs.writeFile(LOG_PATH, JSON.stringify(next, null, 2) + "\n", "utf8");
}
