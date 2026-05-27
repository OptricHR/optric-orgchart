import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import type { Overrides } from "@/lib/types";

export const dynamic = "force-dynamic";

const OVERRIDES_PATH = path.join(process.cwd(), "data", "overrides.json");

export async function GET() {
  const raw = await fs.readFile(OVERRIDES_PATH, "utf8");
  return new NextResponse(raw, {
    headers: { "Content-Type": "application/json" },
  });
}

export async function PUT(req: NextRequest) {
  const body = await req.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: `Invalid JSON: ${err instanceof Error ? err.message : "parse error"}` },
      { status: 400 },
    );
  }

  if (!isOverrides(parsed)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Schema mismatch — expected { managerOverrides, titleOverrides, additions, exclusions }",
      },
      { status: 400 },
    );
  }

  await fs.writeFile(OVERRIDES_PATH, JSON.stringify(parsed, null, 2) + "\n", "utf8");
  return NextResponse.json({ ok: true });
}

function isOverrides(v: unknown): v is Overrides {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.managerOverrides === "object" &&
    o.managerOverrides !== null &&
    typeof o.titleOverrides === "object" &&
    o.titleOverrides !== null &&
    Array.isArray(o.additions) &&
    Array.isArray(o.exclusions)
  );
}
