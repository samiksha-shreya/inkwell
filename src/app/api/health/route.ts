import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDatabase();
    await db.query("SELECT 1");
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: "unavailable" }, { status: 503 });
  }
}
