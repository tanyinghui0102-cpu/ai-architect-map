import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-guard";
import { getDemandsByOwnerId } from "@/lib/demands-store";

export async function GET() {
  const result = await getAuthenticatedUser();
  if (result instanceof NextResponse) return result;

  const demands = await getDemandsByOwnerId(result.user.id);
  return NextResponse.json({ demands });
}
