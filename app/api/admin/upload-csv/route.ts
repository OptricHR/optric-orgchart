import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024;
const UPLOAD_PATH = path.join(process.cwd(), "data", "tellennium-latest.csv");

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "Missing file field" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, error: `File exceeds ${MAX_BYTES} bytes` },
        { status: 413 },
      );
    }
    if (!file.name.toLowerCase().endsWith(".csv")) {
      return NextResponse.json({ ok: false, error: "Expected .csv file" }, { status: 400 });
    }

    const text = await file.text();
    await fs.writeFile(UPLOAD_PATH, text, "utf8");

    return NextResponse.json({
      ok: true,
      filename: file.name,
      bytes: file.size,
      savedTo: "data/tellennium-latest.csv",
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
