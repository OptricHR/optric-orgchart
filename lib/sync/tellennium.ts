import { promises as fs } from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import type { RawTellenniumEmployee } from "../types";

// TODO: confirm real Tellennium export column names with the user — mock
// CSV uses guessed headers (employee_id, full_name, job_title, ...).
// Real export may use different names; update RawTellenniumEmployee + the
// header map together when the sample CSV arrives.

export function parseTellenniumCsv(csv: string): RawTellenniumEmployee[] {
  const result = Papa.parse<RawTellenniumEmployee>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
    transform: (v) => (typeof v === "string" ? v.trim() : v),
  });

  if (result.errors.length > 0) {
    const first = result.errors[0];
    throw new Error(`Tellennium CSV parse error: ${first.message} (row ${first.row})`);
  }

  return result.data;
}

export async function fetchTellennium(): Promise<RawTellenniumEmployee[]> {
  if (process.env.USE_MOCKS === "1") {
    const mockPath = path.join(process.cwd(), "lib", "sync", "mocks", "tellennium.csv");
    const csv = await fs.readFile(mockPath, "utf8");
    return parseTellenniumCsv(csv);
  }

  // In production this will read from the latest uploaded CSV in /data
  // (admin upload flow lands in step 6).
  const uploadPath = path.join(process.cwd(), "data", "tellennium-latest.csv");
  try {
    const csv = await fs.readFile(uploadPath, "utf8");
    return parseTellenniumCsv(csv);
  } catch {
    return [];
  }
}
