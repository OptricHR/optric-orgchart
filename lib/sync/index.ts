import { promises as fs } from "node:fs";
import path from "node:path";
import type { Employee, Overrides } from "../types";
import { fetchRippling } from "./rippling";
import { fetchTellennium } from "./tellennium";
import { normalize } from "./normalize";
import { appendSyncLog, type SyncSource } from "../syncLog";

const EMPLOYEES_PATH = path.join(process.cwd(), "data", "employees.json");
const OVERRIDES_PATH = path.join(process.cwd(), "data", "overrides.json");

export interface SyncResult {
  syncedAt: string;
  count: number;
  byEntity: Record<string, number>;
}

export async function readOverrides(): Promise<Overrides> {
  const raw = await fs.readFile(OVERRIDES_PATH, "utf8");
  return JSON.parse(raw) as Overrides;
}

export async function readEmployees(): Promise<Employee[]> {
  try {
    const raw = await fs.readFile(EMPLOYEES_PATH, "utf8");
    return JSON.parse(raw) as Employee[];
  } catch {
    return [];
  }
}

export async function runSync(source: SyncSource = "manual"): Promise<SyncResult> {
  const startedAt = new Date();
  try {
    const [ys, firefly, netspark, tellennium, overrides] = await Promise.all([
      fetchRippling("YS"),
      fetchRippling("Firefly"),
      fetchRippling("NetSpark"),
      fetchTellennium(),
      readOverrides(),
    ]);

    const employees = normalize({ ys, firefly, netspark, tellennium, overrides });

    await fs.writeFile(EMPLOYEES_PATH, JSON.stringify(employees, null, 2) + "\n", "utf8");

    const byEntity: Record<string, number> = {};
    for (const e of employees) {
      byEntity[e.entity] = (byEntity[e.entity] ?? 0) + 1;
    }

    const finishedAt = new Date();
    await appendSyncLog({
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      durationMs: finishedAt.getTime() - startedAt.getTime(),
      source,
      status: "success",
      count: employees.length,
      byEntity,
    });

    return {
      syncedAt: finishedAt.toISOString(),
      count: employees.length,
      byEntity,
    };
  } catch (err) {
    const finishedAt = new Date();
    await appendSyncLog({
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      durationMs: finishedAt.getTime() - startedAt.getTime(),
      source,
      status: "error",
      error: err instanceof Error ? err.message : String(err),
    });
    throw err;
  }
}
