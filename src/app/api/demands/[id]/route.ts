import { NextResponse } from "next/server";
import {
  getDemandById,
  updateDemand,
  updateDemandStatus,
} from "@/lib/demands-store";
import { getDemandOwnerSession } from "@/lib/auth-guard";
import type { DemandStatus, DemandUpdateData } from "@/types/demand";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const demand = await getDemandById(id);
  if (!demand) {
    return NextResponse.json({ error: "需求不存在" }, { status: 404 });
  }
  return NextResponse.json({ demand });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const auth = await getDemandOwnerSession(id);
  if (auth instanceof NextResponse) return auth;

  const body = (await request.json()) as DemandUpdateData;

  if (!body.title?.trim() || !body.description?.trim()) {
    return NextResponse.json(
      { error: "项目标题和需求描述为必填项" },
      { status: 400 },
    );
  }

  const demand = await updateDemand(id, body);
  if (!demand) {
    return NextResponse.json({ error: "需求不存在" }, { status: 404 });
  }
  return NextResponse.json({ demand });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const auth = await getDemandOwnerSession(id);
  if (auth instanceof NextResponse) return auth;

  const body = (await request.json()) as { status?: DemandStatus };

  if (!body.status) {
    return NextResponse.json({ error: "缺少 status 字段" }, { status: 400 });
  }

  const demand = await updateDemandStatus(id, body.status);
  if (!demand) {
    return NextResponse.json({ error: "需求不存在" }, { status: 404 });
  }
  return NextResponse.json({ demand });
}
