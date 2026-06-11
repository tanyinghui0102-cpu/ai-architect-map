import { NextResponse } from "next/server";
import { createDemand, getAllDemands } from "@/lib/demands-store";
import { requireDemanderRole } from "@/lib/auth-guard";
import type { DemandFormData } from "@/types/demand";

export async function GET() {
  const demands = await getAllDemands();
  return NextResponse.json({ demands });
}

export async function POST(request: Request) {
  const auth = await requireDemanderRole();
  if (auth instanceof NextResponse) return auth;

  const body = (await request.json()) as DemandFormData;

  if (!body.title?.trim() || !body.description?.trim()) {
    return NextResponse.json(
      { error: "项目标题和需求描述为必填项" },
      { status: 400 },
    );
  }

  const demand = await createDemand(body, auth.user.id);
  return NextResponse.json({ demand }, { status: 201 });
}
