import { NextResponse } from "next/server";
import { z } from "zod";
import { signIn } from "@/server/auth/accounts";
import { getDatabase } from "@/server/db/client";
import { errorResponse } from "@/server/http/route";
import { endSession, startSession } from "@/server/auth/session";

const credentials = z.object({ email: z.string().trim().max(320), password: z.string().max(200) });

export async function POST(request: Request) {
  try {
    const { email, password } = credentials.parse(await request.json());
    const user = await signIn(await getDatabase(), email, password);
    await startSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE() {
  await endSession();
  return NextResponse.json({ ok: true });
}
