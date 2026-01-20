import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getErrorStatus, toErrorPayload } from "@/lib/errors";
import { getDashboardData } from "@/lib/services/dashboard";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    const data = await getDashboardData(user.id);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(toErrorPayload(error), { status: getErrorStatus(error) });
  }
}
