import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const file = path.join(process.cwd(), "data", "employees.json");
  try {
    const stat = await fs.stat(file);
    return NextResponse.json({ syncedAt: stat.mtime.toISOString() });
  } catch {
    return NextResponse.json({ syncedAt: null });
  }
}
