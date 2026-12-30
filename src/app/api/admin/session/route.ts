import { NextResponse } from "next/server";
import { getAdminSessionStatus } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = await getAdminSessionStatus();
  return NextResponse.json(status, {
    headers: { "Cache-Control": "no-store" },
  });
}
