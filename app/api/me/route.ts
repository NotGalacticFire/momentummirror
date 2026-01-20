import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getErrorStatus, toErrorPayload } from "@/lib/errors";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email ?? null,
        name: user.name ?? null
      }
    });
  } catch (error) {
    return NextResponse.json(toErrorPayload(error), { status: getErrorStatus(error) });
  }
}
