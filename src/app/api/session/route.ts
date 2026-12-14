import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError } from "@/lib/server/errors";
import { errorResponse } from "@/lib/server/route";
import { endSession, listUsers, startSession } from "@/lib/server/session";

const body = z.object({ userId: z.string() });

/** Demo sign-in: pick a seeded person. There is deliberately no password. */
export async function POST(request: Request) {
  try {
    const { userId } = body.parse(await request.json());
    const users = await listUsers();
    if (!users.some((user) => user.id === userId)) throw new ApiError(404, "That demo account doesn't exist.");
    await startSession(userId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE() {
  await endSession();
  return NextResponse.json({ ok: true });
}
