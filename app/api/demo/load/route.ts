import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getErrorStatus, toErrorPayload } from "@/lib/errors";
import { loadDemoDataForUser } from "@/lib/services/demo";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const user = await requireUser();
    const result = await loadDemoDataForUser(user.id);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json(toErrorPayload(error), { status: getErrorStatus(error) });
  }
}
