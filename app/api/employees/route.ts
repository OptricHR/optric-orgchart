import { NextResponse } from "next/server";
import { readEmployees } from "@/lib/sync";

export const dynamic = "force-dynamic";

export async function GET() {
  const employees = await readEmployees();
  return NextResponse.json(employees);
}
